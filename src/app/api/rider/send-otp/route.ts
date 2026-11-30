import { NextResponse } from "next/server";
import { generateRiderOtp as storeOtp, findRiderByPhone } from "@/lib/rider-store";

export async function POST(req: Request) {
  try {
    const { phone } = await req.json();
    const cleanPhone = (phone || "").replace(/[^\d]/g, "").slice(-10);
    if (cleanPhone.length !== 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    const otp = storeOtp(cleanPhone);
    const existingRider = await findRiderByPhone(cleanPhone);

    return NextResponse.json({
      success: true,
      phone: cleanPhone,
      message: "OTP generated for rider verification.",
      // In development / demo environment, provide the OTP for smooth instant onboarding
      demoOtp: otp,
      isRegistered: Boolean(existingRider),
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate OTP. Please try again." },
      { status: 500 }
    );
  }
}
