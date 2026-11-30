import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { findRiderByPhone } from "@/lib/rider-store";
import { updateOrderFields } from "@/lib/order-store";
import { OrderRecord, OrderStatus } from "@/types/medicine";

export async function PATCH(req: Request) {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("medghar_rider_session")?.value;
    if (!sessionCookie) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const session = JSON.parse(sessionCookie);
    const rider = await findRiderByPhone(session.phone);
    if (!rider) {
      return NextResponse.json({ error: "Rider not found" }, { status: 401 });
    }

    const { orderId, status, cashCollected } = await req.json();
    if (!orderId || !status) {
      return NextResponse.json({ error: "Missing orderId or status" }, { status: 400 });
    }

    const allowedStatuses: OrderStatus[] = ["Out for Delivery", "Delivered"];
    if (!allowedStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid status transition" }, { status: 400 });
    }

    const updates: Partial<OrderRecord> = {
      status,
      ...(cashCollected ? { paymentStatus: "Verified / Paid", cashCollectedBy: rider.name } : {}),
      internalNotes: `Updated by Rider ${rider.name} (${rider.phone})`,
    };

    const updated = await updateOrderFields(orderId, updates);

    return NextResponse.json({ success: true, order: updated });
  } catch (error) {
    return NextResponse.json({ error: "Status update failed" }, { status: 500 });
  }
}
