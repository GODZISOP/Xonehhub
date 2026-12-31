import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
  syncWhopPaymentsToSupabase,
} from "@/lib/supabase";
import { listWhopPayments } from "@/lib/whop";

let lastAutoSyncMs = 0;

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const config = isSupabaseConfigured();
  const admin = getSupabaseAdminClient();

  if (!admin) {
    return NextResponse.json(
      {
        ok: true,
        configured: false,
        config,
        payments: [],
        leads: [],
        webhookEvents: [],
        warning:
          "SUPABASE_SERVICE_ROLE_KEY is missing in environment variables. Add it in .env.local / Vercel to read secured payments and leads.",
      },
      { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  // Trigger background Whop sync non-blocking (throttled every 60s) so dashboard responds immediately
  if (Date.now() - lastAutoSyncMs > 60_000) {
    lastAutoSyncMs = Date.now();
    void (async () => {
      try {
        const whopPayments = await listWhopPayments(50);
        if (whopPayments.length > 0) {
          await syncWhopPaymentsToSupabase(whopPayments);
        }
      } catch (syncErr) {
        console.warn("[Admin Auto-Sync] Non-fatal Whop sync error:", syncErr);
      }
    })();
  }

  const [paymentsRes, leadsRes, eventsRes] = await Promise.all([
    admin
      .from("whop_payments")
      .select("*")
      .eq("metadata->>source", "xonehub.com")
      .order("created_at", { ascending: false })
      .limit(200),
    admin
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200),
    admin
      .from("whop_webhook_events")
      .select("id, webhook_id, event_type, whop_payment_id, processed_at")
      .order("processed_at", { ascending: false })
      .limit(100),
  ]);

  const tableError =
    paymentsRes.error?.message ||
    leadsRes.error?.message ||
    eventsRes.error?.message ||
    null;

  return NextResponse.json(
    {
      ok: true,
      configured: true,
      config,
      tableError,
      payments: paymentsRes.data || [],
      leads: leadsRes.data || [],
      webhookEvents: eventsRes.data || [],
    },
    { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

export async function PATCH(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const admin = getSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { ok: false, error: "SUPABASE_SERVICE_ROLE_KEY is not configured." },
      { status: 500 }
    );
  }

  const body = (await request.json().catch(() => null)) as {
    id?: unknown;
    status?: unknown;
  } | null;

  const id = typeof body?.id === "string" ? body.id : "";
  const status = typeof body?.status === "string" ? body.status : "";
  const allowed = ["new", "contacted", "converted", "archived"];

  if (!id || !allowed.includes(status)) {
    return NextResponse.json(
      { ok: false, error: "Invalid lead update request." },
      { status: 400 }
    );
  }

  const { error } = await admin.from("leads").update({ status }).eq("id", id);
  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}
