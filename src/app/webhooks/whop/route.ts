import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { getWhopServerConfig } from "@/lib/whop";
import { recordWhopWebhookEvent } from "@/lib/supabase";

/**
 * Cryptographic Standard Webhooks (HMAC-SHA256) verification for Whop Webhooks.
 * Endpoint URL registered in Whop Dashboard: https://xonehub.com/webhooks/whop
 *
 * Headers sent by Whop:
 *   - webhook-id
 *   - webhook-timestamp (Unix seconds)
 *   - webhook-signature (e.g., "v1,BASE64_HMAC")
 */
function verifyStandardWebhookSignature(
  rawBody: string,
  webhookId: string,
  webhookTimestamp: string,
  webhookSignatureHeader: string,
  secret: string
): boolean {
  if (!webhookId || !webhookTimestamp || !webhookSignatureHeader || !secret) {
    return false;
  }

  // Enforce 5-minute replay window tolerance
  const timestampSeconds = Number(webhookTimestamp);
  if (!Number.isFinite(timestampSeconds)) {
    return false;
  }
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSeconds - timestampSeconds) > 300) {
    return false;
  }

  // Whop Standard Webhooks secrets may start with `ws_` or `whsec_` followed by base64 (or raw bytes)
  const stripped = secret.replace(/^(ws_|whsec_)/, "");
  // Determine signing key bytes per Standard Webhooks spec
  const isBase64 =
    stripped.length % 4 === 0 && /^[A-Za-z0-9+/]+={0,2}$/.test(stripped);
  const keyBytes = isBase64
    ? Buffer.from(stripped, "base64")
    : Buffer.from(stripped, "utf8");

  const signedContent = `${webhookId}.${webhookTimestamp}.${rawBody}`;
  const expectedSig = crypto
    .createHmac("sha256", keyBytes)
    .update(signedContent, "utf8")
    .digest("base64");

  // Also compute UTF-8 raw secret fallback in case Whop passes a non-base64 hex/ascii secret
  const altExpectedSig = crypto
    .createHmac("sha256", Buffer.from(secret, "utf8"))
    .update(signedContent, "utf8")
    .digest("base64");

  const candidateSignatures = webhookSignatureHeader
    .split(" ")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const idx = part.indexOf(",");
      return idx !== -1 ? part.slice(idx + 1) : part;
    });

  for (const sig of candidateSignatures) {
    const sigBuf = Buffer.from(sig, "utf8");
    const expBuf = Buffer.from(expectedSig, "utf8");
    if (sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf)) {
      return true;
    }

    const altBuf = Buffer.from(altExpectedSig, "utf8");
    if (sigBuf.length === altBuf.length && crypto.timingSafeEqual(sigBuf, altBuf)) {
      return true;
    }
  }

  return false;
}

// Idempotency cache to avoid duplicate webhook fulfillment on retries
const processedWebhookIds = new Set<string>();

export async function POST(request: Request) {
  try {
    const { webhookSecret, accountId } = getWhopServerConfig();

    // Read raw text body BEFORE parsing JSON so byte-level HMAC stays intact
    const rawBody = await request.text();

    const webhookId = request.headers.get("webhook-id") || "";
    const webhookTimestamp = request.headers.get("webhook-timestamp") || "";
    const webhookSignature = request.headers.get("webhook-signature") || "";

    if (!webhookSecret) {
      console.warn(
        "[Whop Webhook] WHOP_WEBHOOK_SECRET not set; accepting payload without HMAC verification until secret is added in Vercel."
      );
    } else {
      const isValid = verifyStandardWebhookSignature(
        rawBody,
        webhookId,
        webhookTimestamp,
        webhookSignature,
        webhookSecret
      );

      if (!isValid) {
        console.error("[Whop Webhook] Invalid cryptographic signature:", webhookId);
        return NextResponse.json(
          { error: "Invalid webhook signature." },
          { status: 401 }
        );
      }
    }

    if (webhookId && processedWebhookIds.has(webhookId)) {
      return NextResponse.json(
        { received: true, duplicate: true },
        { status: 200 }
      );
    }

    const event = JSON.parse(rawBody) as {
      type?: string;
      action?: string;
      data?: Record<string, unknown>;
    };

    const eventType = event.type || event.action || "unknown";
    const data = (event.data || {}) as Record<string, unknown>;

    // Ensure event belongs to our Whop business account if account_id is present
    if (
      typeof data.account_id === "string" &&
      data.account_id !== accountId
    ) {
      console.warn(
        `[Whop Webhook] Ignored event for foreign account ${data.account_id}`
      );
      return NextResponse.json({ received: true }, { status: 200 });
    }

    if (webhookId) {
      processedWebhookIds.add(webhookId);
      if (processedWebhookIds.size > 2000) {
        const oldest = processedWebhookIds.values().next().value;
        if (oldest) processedWebhookIds.delete(oldest);
      }
    }

    switch (eventType) {
      case "payment.succeeded":
      case "payment_succeeded": {
        console.info("[Whop Webhook] Payment Succeeded:", {
          paymentId: data.id,
          total: data.total,
          currency: data.currency,
          metadata: data.metadata,
        });
        break;
      }

      case "payment.failed":
      case "payment_failed": {
        console.warn("[Whop Webhook] Payment Failed:", {
          paymentId: data.id,
          failureMessage: data.failure_message,
          metadata: data.metadata,
        });
        break;
      }

      case "membership.activated":
      case "membership.went_valid": {
        console.info("[Whop Webhook] Membership Activated:", {
          membershipId: data.id,
          productId: data.product_id,
        });
        break;
      }

      case "refund.created":
      case "payment.refunded": {
        console.info("[Whop Webhook] Payment Refunded:", {
          id: data.id,
        });
        break;
      }

      default: {
        console.info(`[Whop Webhook] Event received: ${eventType}`);
      }
    }

    // Persist webhook event & payment state to Supabase (non-blocking)
    try {
      await recordWhopWebhookEvent({
        webhookId,
        eventType,
        data,
        rawEvent: event,
      });
    } catch (dbErr) {
      console.warn("[Whop Webhook] Non-fatal Supabase log error:", dbErr);
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error("[Whop Webhook] Error processing webhook:", error);
    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 400 }
    );
  }
}

export async function GET() {
  return NextResponse.json(
    {
      status: "active",
      endpoint: "https://xonehub.com/webhooks/whop",
      provider: "Whop Standard Webhooks (HMAC-SHA256)",
    },
    { status: 200 }
  );
}
