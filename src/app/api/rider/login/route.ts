import { NextResponse } from "next/server";
import { findRiderByPhone } from "@/lib/rider-store";

export async function POST(req: Request) {
  try {
    const { phone, passcode } = await req.json();
    const cleanPhone = (phone || "").replace(/[^\d]/g, "").slice(-10);

    if (cleanPhone.length !== 10) {
      return NextResponse.json({ error: "Invalid mobile number." }, { status: 400 });
    }

    const rider = await findRiderByPhone(cleanPhone);
    if (!rider) {
      return NextResponse.json(
        { error: "No rider registered with this phone number. Please sign up first." },
        { status: 404 }
      );
    }

    if (rider.passcode !== (passcode || "").trim()) {
      return NextResponse.json({ error: "Incorrect rider passcode." }, { status: 401 });
    }

    const res = NextResponse.json({
      success: true,
      rider: {
        id: rider.id,
        name: rider.name,
        phone: rider.phone,
        status: rider.status,
        vehicleNumber: rider.vehicleNumber,
        aadharNumber: rider.aadharNumber ? `••••${rider.aadharNumber.slice(-4)}` : undefined,
        panNumber: rider.panNumber ? `••••${rider.panNumber.slice(-4)}` : undefined,
        hasAadharDoc: Boolean(rider.aadharDocUrl),
        hasPanDoc: Boolean(rider.panDocUrl),
        registeredAt: rider.registeredAt,
      },
    });

    res.cookies.set("medghar_rider_session", JSON.stringify({ id: rider.id, phone: rider.phone }), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days
      sameSite: "lax",
    });

    return res;
  } catch (error) {
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
