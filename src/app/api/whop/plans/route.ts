
import { NextResponse } from "next/server";
import { listSafeWhopPlans } from "@/lib/whop";

export async function GET(request: Request) {
  // Touch request URL so Next.js 16 cacheComponents treats this route dynamically
  void request.url;
  try {
    const plans = await listSafeWhopPlans();
    return NextResponse.json(
      { ok: true, plans },
      {
        status: 200,
        headers: {
          "Cache-Control": "private, no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unable to load active Whop payment plans.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
