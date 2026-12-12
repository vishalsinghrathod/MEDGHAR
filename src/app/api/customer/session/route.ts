import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get("medghar_customer_session")?.value;
    if (!raw) {
      return NextResponse.json({ authenticated: false, customer: null });
    }
    const customer = JSON.parse(raw) as { id: string; name: string; phone: string };
    return NextResponse.json({ authenticated: true, customer });
  } catch {
    return NextResponse.json({ authenticated: false, customer: null });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ success: true });
  res.cookies.set("medghar_customer_session", "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
