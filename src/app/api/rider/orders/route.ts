import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { findRiderByPhone, saveRider } from "@/lib/rider-store";
import { listOrders } from "@/lib/order-store";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("medghar_rider_session")?.value;
    if (!sessionCookie) {
      return NextResponse.json({ authenticated: false, error: "Not logged in" }, { status: 401 });
    }

    let session: { id?: string; phone: string; name?: string };
    try {
      session = JSON.parse(sessionCookie);
    } catch {
      return NextResponse.json({ authenticated: false, error: "Invalid session cookie" }, { status: 401 });
    }

    if (!session?.phone) {
      return NextResponse.json({ authenticated: false, error: "Malformed session" }, { status: 401 });
    }

    let rider = await findRiderByPhone(session.phone);

    // If session is valid but DB was in a cold boot, auto-rehydrate rider
    if (!rider && session.name) {
      rider = await saveRider({
        id: session.id || `rider-${Date.now()}`,
        name: session.name,
        phone: session.phone,
        passcode: "",
        status: "active",
        registeredAt: new Date().toISOString(),
        lastActiveAt: new Date().toISOString(),
      });
    }

    if (!rider) {
      return NextResponse.json({ authenticated: false, error: "Rider profile not found" }, { status: 401 });
    }

    // Load active delivery orders for Siliguri area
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
    console.error("Rider orders route exception:", error);
    return NextResponse.json({ authenticated: false, error: "Session validation error" }, { status: 500 });
  }
}
