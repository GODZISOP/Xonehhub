import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { listWhopPayments } from "@/lib/whop";
import { syncWhopPaymentsToSupabase } from "@/lib/supabase";

export async function POST() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const whopPayments = await listWhopPayments(50);
    const result = await syncWhopPaymentsToSupabase(whopPayments);
    if (result.error) {
      return NextResponse.json({ ok: false, error: result.error }, { status: 500 });
    }

    return NextResponse.json(
      { ok: true, fetched: whopPayments.length, synced: result.synced },
      { status: 200 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to sync Whop payments.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
