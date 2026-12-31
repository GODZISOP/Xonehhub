import "server-only";

/**
 * Strictly server-only Whop configuration & API helper.
 * Importing this file in any Client Component will fail at build time
 * via `server-only`, guaranteeing zero secret leakage to the browser bundle.
 */

const WHOP_API_BASE = "https://api.whop.com/api/v1";

export function getWhopServerConfig() {
  const apiKey = process.env.WHOP_API_KEY?.trim();
  const accountId = process.env.WHOP_ACCOUNT_ID?.trim();
  const webhookSecret = process.env.WHOP_WEBHOOK_SECRET?.trim() || "";
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://xonehub.com"
  ).replace(/\/$/, "");

  if (!apiKey || !accountId) {
    throw new Error(
      "Missing WHOP_API_KEY or WHOP_ACCOUNT_ID in server environment variables."
    );
  }

  return {
    apiKey,
    accountId,
    webhookSecret,
    siteUrl,
  };
}

export interface SafeWhopPlan {
  id: string;
  productTitle: string;
  productId: string;
  title: string;
  description: string | null;
  amount: number;
  formattedPrice: string;
  currency: string;
  billingType: string;
}

interface WhopApiPlanItem {
  id: string;
  visibility?: string;
  billing_type?: string;
  release_method?: string;
  currency?: string;
  title?: string | null;
  description?: string | null;
  initial_price?: number;
  formatted_price?: string;
  product?: {
    id: string;
    title: string;
  } | null;
}

interface WhopApiCheckoutConfigResponse {
  id: string;
  purchase_url: string;
  redirect_url: string | null;
  variant?: {
    id: string;
    initial_price?: number;
    currency?: string;
  };
}

export interface WhopApiPaymentRecord {
  id: string;
  status?: string;
  substatus?: string;
  currency?: string;
  payment_method_type?: string | null;
  payment_instrument?: {
    payment_method_type?: string | null;
    display_name?: string | null;
    card?: { brand?: string | null; last4?: string | null } | null;
  } | null;
  total?:
    | number
    | {
        amount?: string | number;
        currency?: string;
      };
  user?: {
    id?: string;
    username?: string;
    name?: string | null;
    email?: string | null;
  } | null;
  member?: {
    id?: string;
    name?: string | null;
    email?: string | null;
  } | null;
  plan?: { id?: string } | null;
  metadata?: Record<string, unknown> | null;
  created_at?: string;
}

/**
 * Fetches historical & recent payments from Whop for the configured business account.
 */
export async function listWhopPayments(first = 50): Promise<WhopApiPaymentRecord[]> {
  const { apiKey, accountId } = getWhopServerConfig();

  const url = `${WHOP_API_BASE}/payments?account_id=${encodeURIComponent(
    accountId
  )}&first=${first}`;

  const res = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "Unknown Whop error");
    throw new Error(`Unable to fetch Whop payments (${res.status}): ${errText}`);
  }

  const json = (await res.json()) as { data?: WhopApiPaymentRecord[] };
  return Array.isArray(json.data) ? json.data : [];
}

/**
 * Fetches live plans from Whop for the configured business account
 * and strips all internal fields so only safe display metadata is returned.
 */
export async function listSafeWhopPlans(): Promise<SafeWhopPlan[]> {
  const { apiKey, accountId } = getWhopServerConfig();

  const url = `${WHOP_API_BASE}/plans?account_id=${encodeURIComponent(
    accountId
  )}&first=50`;

  const res = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "Unknown Whop error");
    console.error("[Whop] Failed to fetch plans:", res.status, errText);
    throw new Error("Unable to load payment plans from Whop.");
  }

  const json = (await res.json()) as { data?: WhopApiPlanItem[] };
  const items = Array.isArray(json.data) ? json.data : [];

  return items
    .filter((item) => item.release_method === "buy_now" && (item.initial_price ?? 0) > 0)
    .map((item) => {
      const productTitle = item.product?.title || "X ONE HUB Service";
      const displayTitle =
        item.title?.trim() ||
        (item.description?.trim() && item.description.trim() !== "www.xonehub.com"
          ? `${productTitle} — ${item.description.trim()}`
          : productTitle);

      const amount = Number(item.initial_price ?? 0);

      return {
        id: item.id,
        productId: item.product?.id || "",
        productTitle,
        title: displayTitle,
        description: item.description || null,
        amount,
        formattedPrice:
          item.formatted_price ||
          new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: (item.currency || "usd").toUpperCase(),
          }).format(amount),
        currency: (item.currency || "usd").toUpperCase(),
        billingType: item.billing_type || "one_time",
      };
    });
}

export interface CreateCheckoutSessionInput {
  planId?: string;
  customAmount?: number;
  serviceTitle: string;
  clientName?: string;
  clientEmail?: string;
  clientPhone?: string;
  notes?: string;
  originUrl?: string;
}

export interface CreatedCheckoutSession {
  sessionId: string;
  planId: string;
  purchaseUrl: string;
  returnUrl: string;
  mode: "embedded_session" | "dynamic_amount";
}

/**
 * Creates a secure server-side Whop Checkout Configuration (`ch_...`).
 * - First attempts dynamic inline pricing if `customAmount` is requested (works automatically once `plan:create` scope is enabled on the API key).
 * - Otherwise creates a verified `checkout_configuration` for an existing `plan_...` ID with full client & service metadata attached.
 */
export async function createWhopCheckoutSession(
  input: CreateCheckoutSessionInput
): Promise<CreatedCheckoutSession> {
  const { apiKey, accountId, siteUrl } = getWhopServerConfig();
  // Whop strictly requires redirect_url / returnUrl to start with https://
  const baseOrigin =
    input.originUrl && input.originUrl.startsWith("https://")
      ? input.originUrl.replace(/\/$/, "")
      : siteUrl;
  const returnUrl = `${baseOrigin}/pay/success?service=${encodeURIComponent(
    input.serviceTitle
  )}`;

  const cleanMetadata: Record<string, string> = {
    source: "xonehub.com",
    service_title: input.serviceTitle.slice(0, 120),
  };

  if (input.clientName) {
    cleanMetadata.client_name = input.clientName.slice(0, 100);
  }
  if (input.clientEmail) {
    cleanMetadata.client_email = input.clientEmail.slice(0, 120);
  }

  if (input.clientPhone) {
    cleanMetadata.client_phone = input.clientPhone.slice(0, 40);
  }
  if (input.notes) {
    cleanMetadata.project_notes = input.notes.slice(0, 250);
  }

  // 1. If a custom amount was provided without a fixed planId, create a hidden one-time plan first, then create a checkout_configuration
  if (!input.planId && input.customAmount && input.customAmount >= 1) {
    const planRes = await fetch(`${WHOP_API_BASE}/plans`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        account_id: accountId,
        product_id: "prod_yVuNtIFkI7NMO",
        billing_type: "one_time",
        initial_price: Number(input.customAmount.toFixed(2)),
        currency: "usd",
        visibility: "hidden",
        title: input.serviceTitle.slice(0, 100),
      }),
      cache: "no-store",
    });

    if (!planRes.ok) {
      const errJson = await planRes.json().catch(() => null);
      throw new Error(
        errJson?.error?.message ||
          "Unable to create dynamic Whop plan for this amount."
      );
    }

    const createdPlan = (await planRes.json()) as {
      id: string;
      purchase_url?: string;
    };

    const ccRes = await fetch(`${WHOP_API_BASE}/checkout_configurations`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        account_id: accountId,
        variant_id: createdPlan.id,
        redirect_url: returnUrl,
        metadata: cleanMetadata,
      }),
      cache: "no-store",
    });

    if (ccRes.ok) {
      const ccData = (await ccRes.json()) as WhopApiCheckoutConfigResponse;
      return {
        sessionId: ccData.id,
        planId: createdPlan.id,
        purchaseUrl: ccData.purchase_url,
        returnUrl,
        mode: "dynamic_amount",
      };
    }

    return {
      sessionId: createdPlan.id,
      planId: createdPlan.id,
      purchaseUrl:
        createdPlan.purchase_url ||
        `https://whop.com/checkout/${createdPlan.id}`,
      returnUrl,
      mode: "dynamic_amount",
    };
  }

  // 2. Existing Plan ID checkout session creation (strictly validated against account's own plans)
  if (!input.planId || !/^plan_[A-Za-z0-9]+$/.test(input.planId)) {
    throw new Error("Invalid Whop plan identifier.");
  }

  const res = await fetch(`${WHOP_API_BASE}/checkout_configurations`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      account_id: accountId,
      variant_id: input.planId,
      redirect_url: returnUrl,
      metadata: cleanMetadata,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const errJson = await res.json().catch(() => null);
    console.error("[Whop] Checkout session error:", res.status, errJson);
    throw new Error(
      errJson?.error?.message || "Failed to initialize secure Whop checkout session."
    );
  }

  const data = (await res.json()) as WhopApiCheckoutConfigResponse;

  return {
    sessionId: data.id,
    planId: data.variant?.id || input.planId,
    purchaseUrl: data.purchase_url,
    returnUrl,
    mode: "embedded_session",
  };
}
