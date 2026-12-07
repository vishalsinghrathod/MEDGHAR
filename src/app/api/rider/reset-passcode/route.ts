import { NextResponse } from "next/server";
import { findRiderByPhone, saveRider } from "@/lib/rider-store";

export async function POST(req: Request) {
  try {
    const { phone, newPasscode } = await req.json();
    const cleanPhone = (phone || "").replace(/[^\d]/g, "").slice(-10);

    if (cleanPhone.length !== 10) {
      return NextResponse.json(
        { error: "Please enter your registered 10-digit mobile number." },
        { status: 400 }
      );
    }

    const cleanPasscode = (newPasscode || "").trim();
    if (cleanPasscode.length < 4) {
      return NextResponse.json(
        { error: "New passcode must be at least 4 characters." },
        { status: 400 }
      );
    }

    const rider = await findRiderByPhone(cleanPhone);
    if (!rider) {
      return NextResponse.json(
        { error: "No rider account found with this phone number. Please register first." },
        { status: 404 }
      );
    }

    rider.passcode = cleanPasscode;
    rider.lastActiveAt = new Date().toISOString();
    await saveRider(rider);

    return NextResponse.json({
      success: true,
      message: "Passcode updated successfully! You can now log in with your new passcode.",
    });
  } catch (err) {
    console.error("Rider reset-passcode error:", err);
    return NextResponse.json(
      { error: "Failed to reset passcode. Please try again." },
      { status: 500 }
    );
  }
}
