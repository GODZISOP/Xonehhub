import { NextResponse } from "next/server";
import { insertLeadRecord } from "@/lib/supabase";

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 15) {
    return false;
  }
  entry.count += 1;
  return true;
}

export async function POST(request: Request) {
  try {
    const forwardedFor = request.headers.get("x-forwarded-for") || "local";
    const clientIp = forwardedFor.split(",")[0].trim();

    if (!checkRateLimit(clientIp)) {
      return NextResponse.json(
        { ok: false, error: "Too many submissions. Please wait a minute." },
        { status: 429 }
      );
    }

    const body = (await request.json().catch(() => null)) as {
      source?: unknown;
      name?: unknown;
      email?: unknown;
      phone?: unknown;
      company?: unknown;
      service?: unknown;
      services?: unknown;
      budget?: unknown;
      message?: unknown;
    } | null;

    if (!body) {
      return NextResponse.json(
        { ok: false, error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";

    if (!name || name.length < 2) {
      return NextResponse.json(
        { ok: false, error: "Please enter your full name." },
        { status: 400 }
      );
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const allowedSources = ["contact_page", "cta_section", "quote_modal"] as const;
    const rawSource = typeof body.source === "string" ? body.source : "contact_page";
    const source = (allowedSources as readonly string[]).includes(rawSource)
      ? (rawSource as (typeof allowedSources)[number])
      : "contact_page";

    const services = Array.isArray(body.services)
      ? body.services.filter((s): s is string => typeof s === "string").slice(0, 20)
      : [];

    const result = await insertLeadRecord({
      source,
      name: name.slice(0, 120),
      email: email.slice(0, 150),
      phone: typeof body.phone === "string" ? body.phone.trim().slice(0, 50) : undefined,
      company:
        typeof body.company === "string" ? body.company.trim().slice(0, 150) : undefined,
      service:
        typeof body.service === "string" ? body.service.trim().slice(0, 150) : undefined,
      services,
      budget:
        typeof body.budget === "string" ? body.budget.trim().slice(0, 80) : undefined,
      message:
        typeof body.message === "string" ? body.message.trim().slice(0, 2000) : undefined,
    });

    if (!result.saved) {
      return NextResponse.json(
        {
          ok: false,
          error: result.error || "Unable to save inquiry right now.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("[API /leads] Error:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to process inquiry." },
      { status: 500 }
    );
  }
}
