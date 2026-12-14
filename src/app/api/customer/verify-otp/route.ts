import { NextResponse } from "next/server";
import { findCustomerByPhone, saveCustomer, verifyCustomerOtp } from "@/lib/customer-store";

export async function POST(req: Request) {
  try {
    const { name, phone, otp } = await req.json();
    const cleanPhone = (phone || "").replace(/[^\d]/g, "").slice(-10);

    if (cleanPhone.length !== 10) {
      return NextResponse.json({ error: "Invalid mobile number." }, { status: 400 });
    }

    const existing = await findCustomerByPhone(cleanPhone);
    const resolvedName = (name || "").trim() || existing?.name || "";
    if (!resolvedName) {
      return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
    }

    const valid = await verifyCustomerOtp(cleanPhone, otp);
    if (!valid) {
      return NextResponse.json({ error: "Invalid or expired OTP. Please try again." }, { status: 400 });
    }

    const customer = await saveCustomer(resolvedName, cleanPhone);

    const res = NextResponse.json({
      success: true,
      customer: { id: customer.id, name: customer.name, phone: customer.phone },
    });

    res.cookies.set(
      "medghar_customer_session",
      JSON.stringify({ id: customer.id, name: customer.name, phone: customer.phone }),
      {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      }
    );

    return res;
  } catch {
    return NextResponse.json({ error: "Verification failed." }, { status: 500 });
  }
}
