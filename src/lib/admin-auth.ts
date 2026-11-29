import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "medghar_admin_session";
const DEFAULT_ADMIN_PASSCODE = "0240";

function getAdminPasscode(): string {
  return process.env.ADMIN_PASSCODE?.trim() || DEFAULT_ADMIN_PASSCODE;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signSession(secret: string): string {
  return crypto.createHmac("sha256", secret).update("medghar-admin-session-v1").digest("hex");
}

export async function getAdminAuthState(): Promise<{
  authenticated: boolean;
}> {
  const passcode = getAdminPasscode();
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value || "";
  const expectedToken = signSession(passcode);

  return {
    authenticated: Boolean(token && safeEqual(token, expectedToken)),
  };
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const state = await getAdminAuthState();
  return state.authenticated;
}

export async function verifyAdminPasscode(
  passcode: string
): Promise<{ ok: true; sessionToken: string } | { ok: false; error: string }> {
  const clean = passcode.trim();
  const expected = getAdminPasscode();

  if (!clean || !safeEqual(clean, expected)) {
    return { ok: false, error: "Incorrect admin passcode." };
  }

  return { ok: true, sessionToken: signSession(expected) };
}
