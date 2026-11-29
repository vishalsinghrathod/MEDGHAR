import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deleteOrder, updateOrderStatus } from "@/lib/order-store";
import { OrderRecord } from "@/types/medicine";

const ALLOWED_STATUSES: OrderRecord["status"][] = [
  "Confirmed — Preparing 1-Day Dispatch",
  "Out for Local Delivery",
  "Delivered",
];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { orderId } = await context.params;
    const body = (await request.json()) as { status?: OrderRecord["status"] };

    if (!body.status || !ALLOWED_STATUSES.includes(body.status)) {
      return NextResponse.json({ error: "Invalid order status." }, { status: 400 });
    }

    const updated = await updateOrderStatus(orderId, body.status);
    if (!updated) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({ order: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update order status." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { orderId } = await context.params;
    const deleted = await deleteOrder(orderId);
    if (!deleted) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    return NextResponse.json({ deleted: true, orderId });
  } catch {
    return NextResponse.json({ error: "Failed to delete order." }, { status: 500 });
  }
}
