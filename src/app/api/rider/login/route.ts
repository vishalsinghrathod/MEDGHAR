import { NextResponse } from "next/server";
import { findRiderByPhone, saveRider } from "@/lib/rider-store";
import { RiderProfile } from "@/types/medicine";

export async function POST(req: Request) {
  try {
    const { phone, passcode, cachedRider } = await req.json();
    const cleanPhone = (phone || "").replace(/[^\d]/g, "").slice(-10);

    if (cleanPhone.length !== 10) {
      return NextResponse.json({ error: "Please enter a valid 10-digit mobile number." }, { status: 400 });
    }

    const cleanPasscode = (passcode || "").trim();
    if (!cleanPasscode) {
      return NextResponse.json({ error: "Passcode is required." }, { status: 400 });
    }

    let rider = await findRiderByPhone(cleanPhone);

    // Dynamic recovery: If cold start / database re-sync, restore from client-cached verified profile
    if (!rider && cachedRider && typeof cachedRider === "object") {
      const cachedPhone = (cachedRider.phone || "").replace(/[^\d]/g, "").slice(-10);
      if (cachedPhone === cleanPhone && cachedRider.passcode === cleanPasscode) {
        rider = await saveRider({
          id: cachedRider.id || `rider-${Date.now()}`,
          name: cachedRider.name || "Delivery Rider",
          phone: cleanPhone,
          passcode: cleanPasscode,
          status: cachedRider.status || "active",
          vehicleNumber: cachedRider.vehicleNumber,
          aadharNumber: cachedRider.aadharNumber,
          aadharDocUrl: cachedRider.aadharDocUrl,
          panNumber: cachedRider.panNumber,
          panDocUrl: cachedRider.panDocUrl,
          registeredAt: cachedRider.registeredAt || new Date().toISOString(),
          lastActiveAt: new Date().toISOString(),
        });
      }
    }

    if (!rider) {
      return NextResponse.json(
        { error: "No rider registered with this phone number. Please click 'New Rider Registration'." },
        { status: 404 }
      );
    }

    if (rider.passcode !== cleanPasscode) {
      return NextResponse.json(
        { error: "Incorrect rider passcode. Please re-enter your 4-digit code." },
        { status: 401 }
      );
    }

    // Refresh last active timestamp
    rider.lastActiveAt = new Date().toISOString();
    await saveRider(rider);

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

    res.cookies.set(
      "medghar_rider_session",
      JSON.stringify({ id: rider.id, phone: rider.phone, name: rider.name }),
      {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 30, // 30 days
        sameSite: "lax",
      }
    );

    return res;
  } catch (error) {
    console.error("Rider login route error:", error);
    return NextResponse.json({ error: "Login failed. Please try again." }, { status: 500 });
  }
}
