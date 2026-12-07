import { NextResponse } from "next/server";
import { findShopByPhone, saveShop, ShopProfile } from "@/lib/shop-store";

export async function POST(req: Request) {
  try {
    const { shopName, ownerName, phone, passcode, address, licenseNumber } = await req.json();
    const cleanPhone = (phone || "").replace(/[^\d]/g, "").slice(-10);

    if (cleanPhone.length !== 10) {
      return NextResponse.json({ error: "Please enter a valid 10-digit mobile number." }, { status: 400 });
    }
    if (!shopName?.trim() || !ownerName?.trim()) {
      return NextResponse.json({ error: "Shop name and owner name are required." }, { status: 400 });
    }
    if (!passcode || passcode.trim().length < 4) {
      return NextResponse.json({ error: "Passcode must be at least 4 characters." }, { status: 400 });
    }

    const existing = await findShopByPhone(cleanPhone);
    if (existing) {
      return NextResponse.json(
        { error: "Shop already registered with this phone number. Please log in." },
        { status: 409 }
      );
    }

    const newShop: ShopProfile = {
      id: `shop-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      shopName: shopName.trim(),
      ownerName: ownerName.trim(),
      phone: cleanPhone,
      passcode: passcode.trim(),
      address: address?.trim() || undefined,
      licenseNumber: licenseNumber?.trim() || undefined,
      status: "active",
      registeredAt: new Date().toISOString(),
      lastActiveAt: new Date().toISOString(),
    };

    const saved = await saveShop(newShop);

    const res = NextResponse.json({
      success: true,
      shop: {
        id: saved.id,
        shopName: saved.shopName,
        ownerName: saved.ownerName,
        phone: saved.phone,
        address: saved.address,
        licenseNumber: saved.licenseNumber,
      },
    });

    res.cookies.set(
      "medghar_shop_session",
      JSON.stringify({ id: saved.id, phone: saved.phone, shopName: saved.shopName }),
      {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      }
    );

    return res;
  } catch (err) {
    console.error("Shop register error:", err);
    return NextResponse.json({ error: "Registration failed. Please try again." }, { status: 500 });
  }
}
