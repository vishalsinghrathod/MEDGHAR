import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  getAdminAuthState,
  verifyOrSetupAdminPasscode,
} from "@/lib/admin-auth";

export async function GET() {
  const state = await getAdminAuthState();
  return NextResponse.json(state);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { passcode?: string };
    const result = await verifyOrSetupAdminPasscode(body.passcode || "");
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 401 });
    }

    const state = await getAdminAuthState();
    const res = NextResponse.json({
      needsSetup: false,
      authenticated: true,
      envManaged: state.envManaged,
    });
    res.cookies.set(ADMIN_COOKIE_NAME, result.sessionToken, {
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
  res.cookies.delete(ADMIN_COOKIE_NAME);
  return res;
}
