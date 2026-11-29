import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const COOKIE_NAME = "medghar_admin_session";

function signPasscode(passcode: string): string {
  return crypto.createHmac("sha256", passcode).update("medghar-admin-v1").digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function GET() {
  const expected = process.env.ADMIN_PASSCODE?.trim() || "";
  if (!expected) {
    return NextResponse.json({ authRequired: false, authenticated: true });
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value || "";
  const authenticated = Boolean(token && safeEqual(token, signPasscode(expected)));
  return NextResponse.json({ authRequired: true, authenticated });
}

export async function POST(request: Request) {
  const expected = process.env.ADMIN_PASSCODE?.trim() || "";
  if (!expected) {
    return NextResponse.json({ authRequired: false, authenticated: true });
  }

  try {
    const body = (await request.json()) as { passcode?: string };
    const provided = (body.passcode || "").trim();
    if (!provided || !safeEqual(provided, expected)) {
      return NextResponse.json({ error: "Incorrect admin passcode." }, { status: 401 });
    }

    const res = NextResponse.json({ authRequired: true, authenticated: true });
    res.cookies.set(COOKIE_NAME, signPasscode(expected), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.delete(COOKIE_NAME);
  return res;
}
