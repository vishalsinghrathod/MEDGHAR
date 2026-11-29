import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getOrderById, updateOrderNotifications } from "@/lib/order-store";
import { sendEmailNotification, sendWhatsAppNotification } from "@/lib/notifications";

export async function POST(
  _request: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { orderId } = await context.params;
    const order = await getOrderById(orderId);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const [whatsapp, email] = await Promise.all([
      sendWhatsAppNotification(order),
      sendEmailNotification(order),
    ]);

    const updated = await updateOrderNotifications(orderId, { whatsapp, email });
    return NextResponse.json({ order: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to re-dispatch notifications." },
      { status: 500 }
    );
  }
}
