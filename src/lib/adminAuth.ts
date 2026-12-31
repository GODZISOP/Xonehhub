import "server-only";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import { getSupabaseAdminClient } from "@/lib/supabase";

export const ADMIN_COOKIE_NAME = "xonehub_admin_session";
const PASSWORD_KEY = "admin_password_hash";

function getSigningSecret(): string {
  return (
    process.env.ADMIN_DASHBOARD_PASSWORD?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.WHOP_API_KEY?.trim() ||
    "xonehub-fallback-secret"
  );
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPasswordHash(candidate: string, stored: string): boolean {
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const actualBuf = crypto.scryptSync(candidate, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, "hex");
  return (
    actualBuf.length === expectedBuf.length &&
    crypto.timingSafeEqual(actualBuf, expectedBuf)
  );
}

export function isAdminPasswordConfigured(): boolean {
  return Boolean(
    process.env.ADMIN_DASHBOARD_PASSWORD?.trim() || getSupabaseAdminClient()
  );
}

export async function verifyAdminPassword(candidate: string): Promise<boolean> {
  const clean = candidate.trim();
  if (!clean) return false;

  // 1. Check Supabase admin_settings override first (works in both local & Vercel)
  try {
    const admin = getSupabaseAdminClient();
    if (admin) {
      const { data, error } = await admin
        .from("admin_settings")
        .select("value")
        .eq("key", PASSWORD_KEY)
        .maybeSingle();

      if (!error && data?.value) {
        return verifyPasswordHash(clean, data.value);
      }
    }
  } catch {
    // Fall back to env var if admin_settings table isn't created yet
  }

  // 2. Fallback to ADMIN_DASHBOARD_PASSWORD env var
  const configured = process.env.ADMIN_DASHBOARD_PASSWORD?.trim();
  if (!configured) return false;
  const a = Buffer.from(clean, "utf8");
  const b = Buffer.from(configured, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function updateAdminPassword(newPassword: string): Promise<{
  ok: boolean;
  savedToDatabase: boolean;
  savedToEnv: boolean;
  error?: string;
}> {
  const clean = newPassword.trim();
  if (clean.length < 6) {
    return {
      ok: false,
      savedToDatabase: false,
      savedToEnv: false,
      error: "New password must be at least 6 characters.",
    };
  }

  let savedToDatabase = false;
  let savedToEnv = false;

  const hashed = hashPassword(clean);
  const admin = getSupabaseAdminClient();
  if (admin) {
    const { error } = await admin.from("admin_settings").upsert(
      {
        key: PASSWORD_KEY,
        value: hashed,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    );
    if (!error) {
      savedToDatabase = true;
    }
  }

  // Also update .env.local when running locally (non-Vercel)
  if (process.env.VERCEL !== "1") {
    try {
      const envPath = path.join(process.cwd(), ".env.local");
      if (fs.existsSync(envPath)) {
        let content = fs.readFileSync(envPath, "utf8");
        if (/^ADMIN_DASHBOARD_PASSWORD=.*/m.test(content)) {
          content = content.replace(
            /^ADMIN_DASHBOARD_PASSWORD=.*/m,
            `ADMIN_DASHBOARD_PASSWORD=${clean}`
          );
        } else {
          content += `\r\nADMIN_DASHBOARD_PASSWORD=${clean}\r\n`;
        }
        fs.writeFileSync(envPath, content, "utf8");
        process.env.ADMIN_DASHBOARD_PASSWORD = clean;
        savedToEnv = true;
      }
    } catch {
      // Ignore local file write errors
    }
  }

  if (!savedToDatabase && !savedToEnv) {
    return {
      ok: false,
      savedToDatabase: false,
      savedToEnv: false,
      error:
        "Could not persist new password. Run the latest SQL migration (admin_settings table) in Supabase.",
    };
  }

  return { ok: true, savedToDatabase, savedToEnv };
}

export function createAdminSessionToken(): string {
  const secret = getSigningSecret();
  const expiresAt = Date.now() + 1000 * 60 * 60 * 24 * 7;
  const payload = String(expiresAt);
  const sig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const secret = getSigningSecret();
  if (!secret) return false;

  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [payload, sig] = parts;
  const expiresAt = Number(payload);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) {
    return false;
  }

  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}
