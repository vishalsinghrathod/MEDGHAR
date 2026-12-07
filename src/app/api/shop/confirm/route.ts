import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getOrderById, updateOrderFields } from "@/lib/order-store";

export async function PATCH(req: Request) {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("medghar_shop_session")?.value;
    if (!sessionCookie) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let session: { id?: string; phone?: string; shopName?: string } | null = null;
    try {
      session = JSON.parse(sessionCookie);
    } catch {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    const { orderId, action } = await req.json();
    if (!orderId) {
      return NextResponse.json({ error: "Missing orderId" }, { status: 400 });
    }

    const existing = await getOrderById(orderId);
    if (!existing) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (existing.status === "Cancelled" || existing.status === "Rejected") {
      return NextResponse.json(
        { error: `Order #${orderId} is already ${existing.status}.` },
        { status: 400 }
      );
    }

    const shopLabel = session?.shopName || "Partner Medical Shop";
    const isCancel = action === "cancel";
    const updated = await updateOrderFields(orderId, {
      status: isCancel ? "Cancelled" : "Packed",
      internalNotes: isCancel
        ? `Cancelled by Shop (Medicine Unavailable): ${shopLabel} (${session?.phone || ""})`
        : `Confirmed & Packed by Shop: ${shopLabel} (${session?.phone || ""})`,
    });

    if (!updated) {
      return NextResponse.json({ error: "Failed to confirm order" }, { status: 500 });
    }

    return NextResponse.json({ success: true, order: updated });
  } catch {
    return NextResponse.json({ error: "Failed to confirm order" }, { status: 500 });
  }
}
