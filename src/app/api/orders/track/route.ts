import { NextResponse } from "next/server";
import { getOrderById, listOrders } from "@/lib/order-store";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") || "").trim();

  if (!query) {
    return NextResponse.json({ error: "Please enter a phone number or Order ID." }, { status: 400 });
  }

  const cleanQuery = query.replace(/^#/, "").trim();
  const cleanDigits = cleanQuery.replace(/[^\d]/g, "");
  if (cleanDigits.length >= 10 && !cleanQuery.toUpperCase().startsWith("MG-")) {
    const last10 = cleanDigits.slice(-10);
    const allOrders = await listOrders();
    const matched = allOrders.filter(
      (o) => (o.customerPhone || "").replace(/[^\d]/g, "").slice(-10) === last10
    );
    return NextResponse.json({ orders: matched });
  }

  const upperId = cleanQuery.toUpperCase();
  let order = await getOrderById(upperId);
  if (!order) {
    const allOrders = await listOrders();
    order =
      allOrders.find((o) => (o.orderId || "").toUpperCase() === upperId) || null;
  }
  return NextResponse.json({ orders: order ? [order] : [] });
}
