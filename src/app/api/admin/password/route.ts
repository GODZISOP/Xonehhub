import { NextResponse } from "next/server";
import { isAdminAuthenticated, updateAdminPassword } from "@/lib/adminAuth";

export async function POST(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    newPassword?: unknown;
  } | null;

  const newPassword =
    typeof body?.newPassword === "string" ? body.newPassword : "";

  const result = await updateAdminPassword(newPassword);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error || "Failed to update password." },
      { status: 400 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      savedToDatabase: result.savedToDatabase,
      savedToEnv: result.savedToEnv,
    },
    { status: 200 }
  );
}
