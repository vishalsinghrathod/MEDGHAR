import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST() {
  const cookieStore = await cookies();
  cookieStore.delete("medghar_rider_session");
  return NextResponse.json({ success: true, message: "Logged out" });
}
