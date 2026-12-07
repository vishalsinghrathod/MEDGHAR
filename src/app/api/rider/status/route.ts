import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { findRiderByPhone } from "@/lib/rider-store";
import { getOrderById, updateOrderFields } from "@/lib/order-store";
import { OrderRecord, OrderStatus } from "@/types/medicine";

const NON_DISPATCHABLE_STATUSES: OrderStatus[] = [
  "Cancelled",
  "Rejected",
  "Prescription Pending",
  "Prescription Under Review",
];

export async function PATCH(req: Request) {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("medghar_rider_session")?.value;
    if (!sessionCookie) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let session: { phone?: string } | null = null;
    try {
      session = JSON.parse(sessionCookie) as { phone?: string };
    } catch {
      return NextResponse.json({ error: "Invalid rider session" }, { status: 401 });
    }

    if (!session?.phone) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { orderId, status, cashCollected, riderInfo } = await req.json();
    if (!orderId || !status) {
      return NextResponse.json({ error: "Missing orderId or status" }, { status: 400 });
    }

    const riderRecord = await findRiderByPhone(session.phone);
    const rider = riderRecord || (riderInfo?.phone ? { id: riderInfo.id || `rider-${session.phone}`, name: riderInfo.name || "Delivery Rider", phone: riderInfo.phone } : null);
    if (!rider) {
      return NextResponse.json({ error: "Rider not found" }, { status: 401 });
    }

    const allowedStatuses: OrderStatus[] = ["Preparing Order", "Out for Delivery", "Delivered"];
    if (!allowedStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid status transition" }, { status: 400 });
    }

    const existing = await getOrderById(orderId);
    if (!existing) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (NON_DISPATCHABLE_STATUSES.includes(existing.status)) {
      return NextResponse.json(
        { error: `Order #${orderId} is ${existing.status} and cannot be moved to ${status}.` },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const updates: Partial<OrderRecord> = {
      status,
      assignedRiderId: rider.id,
      assignedRiderName: rider.name,
      assignedRiderPhone: rider.phone,
      assignedAt: existing.assignedAt || now,
      ...(status === "Delivered" ? { deliveredAt: now } : {}),
      ...(cashCollected
        ? {
            paymentStatus: "Verified / Paid",
            cashCollectedBy: rider.name,
            cashCollectedAt: now,
            paymentVerifiedAt: now,
            paymentVerifiedBy: `Rider ${rider.name}`,
            paymentAuditLogs: [
              ...(existing.paymentAuditLogs || []),
              {
                timestamp: now,
                action: `Cash ₹${existing.totalAmount} collected on delivery`,
                actor: `Rider ${rider.name}`,
                notes: `Phone: ${rider.phone}`,
              },
            ],
          }
        : {}),
      internalNotes: `Updated by Rider ${rider.name} (${rider.phone})`,
    };

    const updated = await updateOrderFields(orderId, updates);
    if (!updated) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, order: updated });
  } catch {
    return NextResponse.json({ error: "Status update failed" }, { status: 500 });
  }
}
