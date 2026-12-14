import { NextResponse } from "next/server";
import { findCustomerByPhone, generateCustomerOtp } from "@/lib/customer-store";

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

    const [otp, existing] = await Promise.all([
      generateCustomerOtp(cleanPhone),
      findCustomerByPhone(cleanPhone),
    ]);

    return NextResponse.json({
      success: true,
      demoOtp: otp,
      isRegistered: Boolean(existing),
      existingName: existing?.name || null,
      message: "Free verification OTP generated.",
    });
  } catch {
    return NextResponse.json({ error: "Failed to generate OTP." }, { status: 500 });
  }
}
