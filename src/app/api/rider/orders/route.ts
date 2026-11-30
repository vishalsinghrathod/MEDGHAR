import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { findRiderByPhone } from "@/lib/rider-store";
import { listOrders } from "@/lib/order-store";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("medghar_rider_session")?.value;
    if (!sessionCookie) {
      return NextResponse.json({ authenticated: false, error: "Not logged in" }, { status: 401 });
    }

    const session = JSON.parse(sessionCookie);
    const rider = await findRiderByPhone(session.phone);
    if (!rider) {
      return NextResponse.json({ authenticated: false, error: "Rider not found" }, { status: 401 });
    }

    // Load Siliguri orders suitable for delivery
    const allOrders = await listOrders();

    return NextResponse.json({
      authenticated: true,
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
      orders: allOrders,
    });
  } catch (error) {
    return NextResponse.json({ authenticated: false, error: "Session invalid" }, { status: 500 });
  }
}
