import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { findShopByPhone } from "@/lib/shop-store";
import { listOrders } from "@/lib/order-store";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("medghar_shop_session")?.value;
    if (!sessionCookie) {
      return NextResponse.json({ authenticated: false, error: "Not logged in" }, { status: 401 });
    }

    let session: { id?: string; phone: string; shopName?: string };
    try {
      session = JSON.parse(sessionCookie);
    } catch {
      return NextResponse.json({ authenticated: false, error: "Invalid session" }, { status: 401 });
    }

    if (!session?.phone) {
      return NextResponse.json({ authenticated: false, error: "Invalid session" }, { status: 401 });
    }

    const shop = await findShopByPhone(session.phone);
    const orders = await listOrders();

    return NextResponse.json({
      authenticated: true,
      shop: shop
        ? {
            id: shop.id,
            shopName: shop.shopName,
            ownerName: shop.ownerName,
            phone: shop.phone,
            address: shop.address,
            licenseNumber: shop.licenseNumber,
          }
        : {
            id: session.id || `shop-${session.phone}`,
            shopName: session.shopName || "Medical Shop",
            ownerName: "Partner",
            phone: session.phone,
          },
      orders,
    });
  } catch {
    return NextResponse.json({ authenticated: false, error: "Failed to load shop orders" }, { status: 500 });
  }
}
