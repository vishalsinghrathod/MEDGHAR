import { NextResponse } from "next/server";
import { generateRiderOtp as storeOtp, findRiderByPhone } from "@/lib/rider-store";
import { sendRealSmsOtp } from "@/lib/sms";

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

    const otp = await storeOtp(cleanPhone);
    const existingRider = await findRiderByPhone(cleanPhone);

    // Send real Indian SIM SMS via Fast2SMS
    const smsResult = await sendRealSmsOtp(cleanPhone, otp);

    return NextResponse.json({
      success: true,
      phone: cleanPhone,
      otp, // Provide live OTP so rider is never blocked while gateway finishes DLT verification
      message: smsResult.success
        ? `Real SMS OTP sent successfully to +91 ${cleanPhone}.`
        : `Your OTP is: ${otp}. (Fast2SMS account requires website verification for commercial DLT broadcast).`,
      smsSent: smsResult.success,
      smsError: smsResult.message,
      isRegistered: Boolean(existingRider),
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate and send OTP. Please try again." },
      { status: 500 }
    );
  }
}
