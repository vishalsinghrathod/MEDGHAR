import crypto from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "medghar_admin_session";

const DATA_DIR = path.join(process.cwd(), ".data");
const AUTH_FILE = path.join(DATA_DIR, "admin-auth.json");

interface StoredAdminAuth {
  salt: string;
  hash: string;
  sessionSecret: string;
  createdAt: string;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function hashPasscode(passcode: string, salt: string): string {
  return crypto.scryptSync(passcode, salt, 64).toString("hex");
}

function signSession(secret: string): string {
  return crypto.createHmac("sha256", secret).update("medghar-admin-session-v1").digest("hex");
}

async function readStoredAuth(): Promise<StoredAdminAuth | null> {
  try {
    const raw = await fs.readFile(AUTH_FILE, "utf-8");
    const parsed = JSON.parse(raw) as StoredAdminAuth;
    if (parsed?.salt && parsed?.hash && parsed?.sessionSecret) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export async function getAdminAuthState(): Promise<{
  needsSetup: boolean;
  authenticated: boolean;
  envManaged: boolean;
}> {
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value || "";

  if (envPasscode) {
    const expectedToken = signSession(envPasscode);
    return {
      needsSetup: false,
      authenticated: Boolean(token && safeEqual(token, expectedToken)),
      envManaged: true,
    };
  }

  const stored = await readStoredAuth();
  if (!stored) {
    return {
      needsSetup: true,
      authenticated: false,
      envManaged: false,
    };
  }

  const expectedToken = signSession(stored.sessionSecret);
  return {
    needsSetup: false,
    authenticated: Boolean(token && safeEqual(token, expectedToken)),
    envManaged: false,
  };
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const state = await getAdminAuthState();
  return state.authenticated;
}

export async function verifyOrSetupAdminPasscode(
  passcode: string
): Promise<{ ok: true; sessionToken: string } | { ok: false; error: string }> {
  const clean = passcode.trim();
  if (clean.length < 4) {
    return { ok: false, error: "Passcode must be at least 4 characters." };
  }

  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode) {
    if (!safeEqual(clean, envPasscode)) {
      return { ok: false, error: "Incorrect admin passcode." };
    }
    return { ok: true, sessionToken: signSession(envPasscode) };
  }

  const stored = await readStoredAuth();
  if (!stored) {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = hashPasscode(clean, salt);
    const sessionSecret = crypto.randomBytes(32).toString("hex");
    const record: StoredAdminAuth = {
      salt,
      hash,
      sessionSecret,
      createdAt: new Date().toISOString(),
    };
    await fs.writeFile(AUTH_FILE, JSON.stringify(record, null, 2), "utf-8");
    return { ok: true, sessionToken: signSession(sessionSecret) };
  }

  const computed = hashPasscode(clean, stored.salt);
  if (!safeEqual(computed, stored.hash)) {
    return { ok: false, error: "Incorrect admin passcode." };
  }

  return { ok: true, sessionToken: signSession(stored.sessionSecret) };
}
