import { NextResponse } from "next/server";
import { findRiderByPhone, saveRider, verifyRiderOtp } from "@/lib/rider-store";
import { RiderProfile } from "@/types/medicine";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      phone,
      otp,
      name,
      passcode,
      vehicleNumber,
      aadharNumber,
      aadharDocUrl,
      panNumber,
      panDocUrl,
    } = body;

    const cleanPhone = (phone || "").replace(/[^\d]/g, "").slice(-10);
    if (cleanPhone.length !== 10) {
      return NextResponse.json({ error: "Invalid phone number." }, { status: 400 });
    }

    const isOtpValid = await verifyRiderOtp(cleanPhone, otp);
    if (!isOtpValid) {
      return NextResponse.json({ error: "Invalid or expired OTP. Please check again." }, { status: 400 });
    }

    let rider = await findRiderByPhone(cleanPhone);

    if (!rider) {
      if (!name || !name.trim()) {
        return NextResponse.json({ error: "Rider full name is required." }, { status: 400 });
      }
      if (!passcode || passcode.trim().length < 4) {
        return NextResponse.json(
          { error: "Passcode must be at least 4 digits for daily login." },
          { status: 400 }
        );
      }

      const cleanAadhar = (aadharNumber || "").replace(/\D/g, "");
      if (!/^[2-9]\d{11}$/.test(cleanAadhar)) {
        return NextResponse.json(
          { error: "Please enter a valid 12-digit Aadhar number." },
          { status: 400 }
        );
      }

      const cleanPan = (panNumber || "").trim().toUpperCase();
      if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(cleanPan)) {
        return NextResponse.json(
          { error: "Please enter a valid 10-character PAN number (e.g. ABCDE1234F)." },
          { status: 400 }
        );
      }

      rider = {
        id: `rider-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
        name: name.trim(),
        phone: cleanPhone,
        passcode: passcode.trim(),
        status: "active",
        vehicleNumber: vehicleNumber?.trim() || undefined,
        aadharNumber: aadharNumber?.trim() || undefined,
        aadharDocUrl: aadharDocUrl || undefined,
        panNumber: panNumber?.trim() || undefined,
        panDocUrl: panDocUrl || undefined,
        registeredAt: new Date().toISOString(),
        lastActiveAt: new Date().toISOString(),
      };
    } else {
      // Existing rider updating KYC or logging in
      rider.lastActiveAt = new Date().toISOString();
      if (name) rider.name = name.trim();
      if (passcode) rider.passcode = passcode.trim();
      if (vehicleNumber) rider.vehicleNumber = vehicleNumber.trim();
      if (aadharNumber) rider.aadharNumber = aadharNumber.trim();
      if (aadharDocUrl) rider.aadharDocUrl = aadharDocUrl;
      if (panNumber) rider.panNumber = panNumber.trim();
      if (panDocUrl) rider.panDocUrl = panDocUrl;
    }

    const savedRider = await saveRider(rider);

    const res = NextResponse.json({
      success: true,
      rider: {
        id: savedRider.id,
        name: savedRider.name,
        phone: savedRider.phone,
        status: savedRider.status,
        vehicleNumber: savedRider.vehicleNumber,
        aadharNumber: savedRider.aadharNumber ? `••••${savedRider.aadharNumber.slice(-4)}` : undefined,
        panNumber: savedRider.panNumber ? `••••${savedRider.panNumber.slice(-4)}` : undefined,
        hasAadharDoc: Boolean(savedRider.aadharDocUrl),
        hasPanDoc: Boolean(savedRider.panDocUrl),
        registeredAt: savedRider.registeredAt,
      },
    });

    // Set secure rider session cookie (persists across tabs/browsers for 30 days)
    res.cookies.set(
      "medghar_rider_session",
      JSON.stringify({ id: savedRider.id, phone: savedRider.phone, name: savedRider.name }),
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
    const errorMsg = error instanceof Error ? error.message : "Registration failed.";
    console.error("Rider registration exception:", error);
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
