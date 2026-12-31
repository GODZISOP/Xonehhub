import { NextResponse } from "next/server";
import { getSupabaseAdminClient, getSupabaseAnonClient } from "@/lib/supabase";

/**
 * Lightweight Supabase keep-alive endpoint.
 * Invoked automatically by Vercel Cron every 3 days (see vercel.json)
 * so the Supabase Free-tier database never pauses due to 7-day inactivity.
 */
export async function GET() {
  const client = getSupabaseAdminClient() || getSupabaseAnonClient();
  if (!client) {
    return NextResponse.json(
      { ok: false, error: "Supabase not configured." },
      { status: 500 }
    );
  }

  const startedAt = Date.now();
  const { error } = await client.from("whop_payments").select("id").limit(1);

  return NextResponse.json(
    {
      ok: !error,
      pingMs: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
      ...(error ? { note: error.message } : {}),
    },
    {
      status: 200,
      headers: { "Cache-Control": "no-store, max-age=0" },
    }
  );
}
