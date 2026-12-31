import "server-only";
import { createClient, SupabaseClient } from "@supabase/supabase-js";

function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return { url, anonKey, serviceRoleKey };
}

export function isSupabaseConfigured(): {
  urlConfigured: boolean;
  anonConfigured: boolean;
  serviceRoleConfigured: boolean;
} {
  const { url, anonKey, serviceRoleKey } = getSupabaseEnv();
  return {
    urlConfigured: Boolean(url),
    anonConfigured: Boolean(anonKey),
    serviceRoleConfigured: Boolean(serviceRoleKey),
  };
}

/**
 * Server-only admin client (bypasses RLS for reading/updating payments & leads).
 */
export function getSupabaseAdminClient(): SupabaseClient | null {
  const { url, serviceRoleKey } = getSupabaseEnv();
  if (!url || !serviceRoleKey) {
    return null;
  }
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Public anon client (used only for RLS-allowed public lead inserts when service role is absent).
 */
export function getSupabaseAnonClient(): SupabaseClient | null {
  const { url, anonKey } = getSupabaseEnv();
  if (!url || !anonKey) {
    return null;
  }
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export interface LeadInsertInput {
  source: "contact_page" | "cta_section" | "quote_modal";
  name: string;
  email: string;
  phone?: string;
  company?: string;
  service?: string;
  services?: string[];
  budget?: string;
  message?: string;
}

export async function insertLeadRecord(input: LeadInsertInput): Promise<{
  saved: boolean;
  error?: string;
}> {
  const client = getSupabaseAdminClient() || getSupabaseAnonClient();
  if (!client) {
    return { saved: false, error: "Supabase environment variables not configured." };
  }

  const { error } = await client.from("leads").insert({
    source: input.source,
    name: input.name,
    email: input.email,
    phone: input.phone || null,
    company: input.company || null,
    service: input.service || null,
    services: input.services || [],
    budget: input.budget || null,
    message: input.message || null,
    status: "new",
  });

  if (error) {
    console.error("[Supabase] Lead insert error:", error.message);
    return { saved: false, error: error.message };
  }

  return { saved: true };
}

export interface InitiatedCheckoutInput {
  whopCheckoutId: string;
  whopPlanId: string;
  amountUsd?: number;
  serviceTitle: string;
  clientName?: string;
  clientEmail?: string;
  clientPhone?: string;
  notes?: string;
}

export async function recordInitiatedCheckout(
  input: InitiatedCheckoutInput
): Promise<void> {
  const admin = getSupabaseAdminClient();
  if (!admin) {
    console.warn(
      "[Supabase] SUPABASE_SERVICE_ROLE_KEY not set; skipping whop_payments checkout log."
    );
    return;
  }

  const { error } = await admin.from("whop_payments").upsert(
    {
      whop_checkout_id: input.whopCheckoutId,
      whop_plan_id: input.whopPlanId,
      event_type: "checkout.initiated",
      status: "initiated",
      amount_usd:
        typeof input.amountUsd === "number" && Number.isFinite(input.amountUsd)
          ? Number(input.amountUsd.toFixed(2))
          : null,
      currency: "USD",
      service_title: input.serviceTitle,
      client_name: input.clientName || null,
      client_email: input.clientEmail || null,
      client_phone: input.clientPhone || null,
      notes: input.notes || null,
      metadata: {
        source: "xonehub.com",
        service_title: input.serviceTitle,
        client_name: input.clientName || "",
        client_email: input.clientEmail || "",
        client_phone: input.clientPhone || "",
      },
      updated_at: new Date().toISOString(),
    },
    { onConflict: "whop_checkout_id" }
  );

  if (error) {
    console.error("[Supabase] Checkout log error:", error.message);
  }
}

export async function recordWhopWebhookEvent(params: {
  webhookId: string;
  eventType: string;
  data: Record<string, unknown>;
  rawEvent: unknown;
}): Promise<void> {
  const admin = getSupabaseAdminClient();
  if (!admin) {
    console.warn(
      "[Supabase] SUPABASE_SERVICE_ROLE_KEY not set; skipping webhook DB persistence."
    );
    return;
  }

  const { webhookId, eventType, data, rawEvent } = params;
  const whopPaymentId =
    typeof data.id === "string" && data.id.trim() ? data.id.trim() : null;

  if (webhookId) {
    const { error: eventErr } = await admin.from("whop_webhook_events").upsert(
      {
        webhook_id: webhookId,
        event_type: eventType,
        whop_payment_id: whopPaymentId,
        payload: rawEvent,
      },
      { onConflict: "webhook_id" }
    );
    if (eventErr) {
      console.error("[Supabase] Webhook event log error:", eventErr.message);
    }
  }

  const metadata = (
    data.metadata && typeof data.metadata === "object" ? data.metadata : {}
  ) as Record<string, unknown>;
  const userObj = (
    data.user && typeof data.user === "object" ? data.user : {}
  ) as Record<string, unknown>;
  const memberObj = (
    data.member && typeof data.member === "object" ? data.member : {}
  ) as Record<string, unknown>;

  let status = "pending";
  if (eventType === "payment.succeeded" || eventType === "payment_succeeded") {
    status = "succeeded";
  } else if (eventType === "payment.failed" || eventType === "payment_failed") {
    status = "failed";
  } else if (eventType === "refund.created" || eventType === "payment.refunded") {
    status = "refunded";
  } else if (
    eventType === "membership.activated" ||
    eventType === "membership.went_valid"
  ) {
    status = "active";
  }

  const rawTotalValue =
    typeof data.total === "number"
      ? data.total
      : data.total && typeof data.total === "object" && "amount" in data.total
        ? Number((data.total as { amount?: string | number }).amount)
        : typeof data.final_amount === "number"
          ? data.final_amount
          : typeof data.subtotal === "number"
            ? data.subtotal
            : null;

  const amountUsd =
    typeof rawTotalValue === "number" && Number.isFinite(rawTotalValue)
      ? Number(rawTotalValue.toFixed(2))
      : null;

  const currency =
    typeof data.currency === "string" && data.currency.trim()
      ? data.currency.trim().toUpperCase()
      : "USD";

  const clientName =
    (typeof metadata.client_name === "string" && metadata.client_name.trim()) ||
    (typeof userObj.name === "string" && userObj.name.trim()) ||
    (typeof memberObj.name === "string" && memberObj.name.trim()) ||
    null;

  const clientEmail =
    (typeof metadata.client_email === "string" && metadata.client_email.trim()) ||
    (typeof userObj.email === "string" && userObj.email.trim()) ||
    (typeof memberObj.email === "string" && memberObj.email.trim()) ||
    (typeof data.email === "string" && data.email.trim()) ||
    null;

  const clientPhone =
    (typeof metadata.client_phone === "string" && metadata.client_phone.trim()) ||
    null;

  const serviceTitle =
    (typeof metadata.service_title === "string" && metadata.service_title.trim()) ||
    "X ONE HUB Global Business Service";

  const checkoutId =
    typeof data.checkout_configuration_id === "string" &&
    data.checkout_configuration_id.trim()
      ? data.checkout_configuration_id.trim()
      : null;

  const planId =
    typeof data.plan_id === "string" && data.plan_id.trim()
      ? data.plan_id.trim()
      : null;

  const paymentMethodLabel = extractPaymentMethodLabel(data);
  const enrichedMetadata = paymentMethodLabel
    ? { ...metadata, payment_method: paymentMethodLabel }
    : metadata;

  const paymentRow = {
    whop_payment_id: whopPaymentId,
    whop_checkout_id: checkoutId,
    whop_plan_id: planId,
    event_type: eventType,
    status,
    amount_usd: amountUsd,
    currency,
    service_title: serviceTitle,
    client_name: clientName,
    client_email: clientEmail,
    client_phone: clientPhone,
    notes:
      typeof metadata.project_notes === "string"
        ? metadata.project_notes.trim() || null
        : null,
    metadata: enrichedMetadata,
    raw_event: rawEvent,
    updated_at: new Date().toISOString(),
  };

  if (whopPaymentId) {
    const { error } = await admin
      .from("whop_payments")
      .upsert(paymentRow, { onConflict: "whop_payment_id" });
    if (error) {
      console.error("[Supabase] Payment upsert error:", error.message);
    }
  } else {
    const { error } = await admin.from("whop_payments").insert(paymentRow);
    if (error) {
      console.error("[Supabase] Payment insert error:", error.message);
    }
  }
}

function extractPaymentMethodLabel(p: Record<string, unknown>): string | null {
  const instrument =
    p.payment_instrument && typeof p.payment_instrument === "object"
      ? (p.payment_instrument as Record<string, unknown>)
      : null;
  const rawType =
    (instrument && typeof instrument.payment_method_type === "string"
      ? instrument.payment_method_type
      : null) ||
    (typeof p.payment_method_type === "string" ? p.payment_method_type : null);
  const displayName =
    instrument && typeof instrument.display_name === "string"
      ? instrument.display_name.trim()
      : "";

  const lowerType = (rawType || "").toLowerCase();
  if (lowerType.includes("apple")) {
    return displayName ? `Apple Pay (${displayName})` : "Apple Pay";
  }
  if (lowerType.includes("google")) {
    return displayName ? `Google Pay (${displayName})` : "Google Pay";
  }
  if (lowerType.includes("crypto")) {
    return displayName ? `Crypto (${displayName})` : "Crypto";
  }
  if (displayName) {
    return displayName;
  }
  if (rawType) {
    return rawType.replace(/_/g, " ");
  }
  return null;
}

export async function syncWhopPaymentsToSupabase(
  whopPayments: Array<{
    id: string;
    status?: string;
    substatus?: string;
    currency?: string;
    payment_method_type?: string | null;
    payment_instrument?: Record<string, unknown> | null;
    total?: number | { amount?: string | number; currency?: string };
    user?: {
      username?: string;
      name?: string | null;
      email?: string | null;
    } | null;
    member?: { name?: string | null; email?: string | null } | null;
    plan?: { id?: string } | null;
    metadata?: Record<string, unknown> | null;
    created_at?: string;
  }>
): Promise<{ synced: number; error?: string }> {
  const admin = getSupabaseAdminClient();
  if (!admin) {
    return { synced: 0, error: "SUPABASE_SERVICE_ROLE_KEY is not configured." };
  }

  let synced = 0;
  for (const p of whopPayments) {
    const meta = (p.metadata || {}) as Record<string, unknown>;
    if (meta.source !== "xonehub.com") {
      continue;
    }
    const rawAmount =
      typeof p.total === "number"
        ? p.total
        : p.total && typeof p.total === "object"
          ? Number(p.total.amount)
          : null;

    const amountUsd =
      typeof rawAmount === "number" && Number.isFinite(rawAmount)
        ? Number(rawAmount.toFixed(2))
        : null;

    let normalizedStatus = "pending";
    if (p.substatus === "succeeded" || p.status === "paid") {
      normalizedStatus = "succeeded";
    } else if (p.substatus === "failed") {
      normalizedStatus = "failed";
    } else if (p.status === "refunded" || p.substatus === "refunded") {
      normalizedStatus = "refunded";
    }

    const clientName =
      (typeof meta.client_name === "string" && meta.client_name.trim()) ||
      (p.user?.name && p.user.name.trim()) ||
      (p.member?.name && p.member.name.trim()) ||
      (p.user?.username && `@${p.user.username}`) ||
      null;

    const clientEmail =
      (typeof meta.client_email === "string" && meta.client_email.trim()) ||
      (p.user?.email && p.user.email.trim()) ||
      (p.member?.email && p.member.email.trim()) ||
      null;

    const clientPhone =
      (typeof meta.client_phone === "string" && meta.client_phone.trim()) || null;

    const serviceTitle =
      (typeof meta.service_title === "string" && meta.service_title.trim()) ||
      "X ONE HUB Service";

    const paymentMethodLabel = extractPaymentMethodLabel(
      p as unknown as Record<string, unknown>
    );
    const enrichedMeta = paymentMethodLabel
      ? { ...meta, payment_method: paymentMethodLabel }
      : meta;

    const row = {
      whop_payment_id: p.id,
      whop_plan_id: p.plan?.id || null,
      event_type: `whop.sync.${normalizedStatus}`,
      status: normalizedStatus,
      amount_usd: amountUsd,
      currency: (p.currency || "usd").toUpperCase(),
      service_title: serviceTitle,
      client_name: clientName,
      client_email: clientEmail,
      client_phone: clientPhone,
      notes:
        typeof meta.project_notes === "string"
          ? meta.project_notes.trim() || null
          : null,
      metadata: enrichedMeta,
      raw_event: p,
      created_at: p.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { error } = await admin
      .from("whop_payments")
      .upsert(row, { onConflict: "whop_payment_id" });

    if (!error) {
      synced += 1;
    } else {
      console.error("[Supabase] Sync upsert error:", error.message);
    }
  }

  return { synced };
}
