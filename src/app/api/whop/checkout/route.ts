import { NextResponse } from "next/server";
import { createWhopCheckoutSession } from "@/lib/whop";
import { recordInitiatedCheckout } from "@/lib/supabase";

// Simple in-memory rate limit guard per IP (max 20 checkout generations per minute)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 20) {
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
        { ok: false, error: "Too many checkout requests. Please wait a moment." },
        { status: 429 }
      );
    }

    const body = (await request.json().catch(() => null)) as {
      planId?: unknown;
      customAmount?: unknown;
      serviceTitle?: unknown;
      clientName?: unknown;
      clientEmail?: unknown;
      clientPhone?: unknown;
      notes?: unknown;
    } | null;

    if (!body) {
      return NextResponse.json(
        { ok: false, error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const clientName =
      typeof body.clientName === "string" ? body.clientName.trim() : "";
    const clientEmail =
      typeof body.clientEmail === "string" ? body.clientEmail.trim() : "";
    const serviceTitle =
      typeof body.serviceTitle === "string" && body.serviceTitle.trim()
        ? body.serviceTitle.trim()
        : "X ONE HUB Global Business Service";
    const clientPhone =
      typeof body.clientPhone === "string" ? body.clientPhone.trim() : "";
    const notes = typeof body.notes === "string" ? body.notes.trim() : "";
    const planId =
      typeof body.planId === "string" && body.planId.trim()
        ? body.planId.trim()
        : undefined;
    const customAmount =
      typeof body.customAmount === "number" && Number.isFinite(body.customAmount)
        ? body.customAmount
        : typeof body.customAmount === "string" && body.customAmount.trim()
        ? Number(body.customAmount)
        : undefined;

    if (!clientName || clientName.length < 2) {
      return NextResponse.json(
        { ok: false, error: "Please enter your full legal or business name." },
        { status: 400 }
      );
    }

    if (!clientEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!clientPhone || clientPhone.length < 6) {
      return NextResponse.json(
        { ok: false, error: "Please enter your WhatsApp or phone number." },
        { status: 400 }
      );
    }

    if (!planId && (!customAmount || customAmount < 1 || customAmount > 100000)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please select an active service tier or enter a valid USD amount.",
        },
        { status: 400 }
      );
    }

    const reqUrl = new URL(request.url);
    const originUrl =
      request.headers.get("origin") || `${reqUrl.protocol}//${reqUrl.host}`;

    const session = await createWhopCheckoutSession({
      planId,
      customAmount,
      serviceTitle,
      clientName,
      clientEmail,
      clientPhone,
      notes,
      originUrl,
    });

    // Save checkout initiation in Supabase (non-blocking)
    try {
      await recordInitiatedCheckout({
        whopCheckoutId: session.sessionId,
        whopPlanId: session.planId,
        amountUsd: customAmount,
        serviceTitle,
        clientName,
        clientEmail,
        clientPhone,
        notes,
      });
    } catch (dbErr) {
      console.warn("[Whop Checkout] Non-fatal Supabase log error:", dbErr);
    }

    return NextResponse.json(
      {
        ok: true,
        session,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to initialize Whop checkout.";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}
