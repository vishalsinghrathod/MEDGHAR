import { NextResponse } from "next/server";
import { findShopByPhone, saveShop } from "@/lib/shop-store";

export async function POST(req: Request) {
  try {
    const { phone, passcode } = await req.json();
    const cleanPhone = (phone || "").replace(/[^\d]/g, "").slice(-10);

    if (cleanPhone.length !== 10) {
      return NextResponse.json({ error: "Please enter a valid 10-digit mobile number." }, { status: 400 });
    }
    if (!passcode?.trim()) {
      return NextResponse.json({ error: "Passcode is required." }, { status: 400 });
    }

    const shop = await findShopByPhone(cleanPhone);
    if (!shop) {
      return NextResponse.json(
        { error: "No shop registered with this phone number. Please register first." },
        { status: 404 }
      );
    }

    if (shop.passcode !== passcode.trim()) {
      return NextResponse.json({ error: "Incorrect passcode." }, { status: 401 });
    }

    shop.lastActiveAt = new Date().toISOString();
    await saveShop(shop);

    const res = NextResponse.json({
      success: true,
      shop: {
        id: shop.id,
        shopName: shop.shopName,
        ownerName: shop.ownerName,
        phone: shop.phone,
        address: shop.address,
        licenseNumber: shop.licenseNumber,
      },
    });

    res.cookies.set(
      "medghar_shop_session",
      JSON.stringify({ id: shop.id, phone: shop.phone, shopName: shop.shopName }),
      {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      }
    );

    return res;
  } catch (err) {
    console.error("Shop login error:", err);
    return NextResponse.json({ error: "Login failed. Please try again." }, { status: 500 });
  }
}
