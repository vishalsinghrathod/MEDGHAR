import { NextResponse } from "next/server";
import { getOrderById, updateOrderFields } from "@/lib/order-store";
import { PaymentMethod, QuotationItem } from "@/types/medicine";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await req.json().catch(() => ({}));
    const resolvedId = (await context.params).orderId || orderId;
    const body = await req.clone().json().catch(() => ({}));
    const rawItems = Array.isArray(body.items) ? (body.items as QuotationItem[]) : [];

    if (!resolvedId || rawItems.length === 0) {
      return NextResponse.json(
        { error: "Quotation must include at least one medicine item." },
        { status: 400 }
      );
    }

    const existing = await getOrderById(resolvedId);
    if (!existing) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const sanitizedItems: QuotationItem[] = rawItems.map((it) => {
      const qty = Math.max(1, Number(it.quantity) || 1);
      const unitPrice = Math.max(0, Number(it.unitPrice) || 0);
      const inStock = it.inStock !== false;
      return {
        name: String(it.name || "Medicine").trim(),
        brand: it.brand ? String(it.brand).trim() : undefined,
        strength: it.strength ? String(it.strength).trim() : undefined,
        quantity: qty,
        unitPrice,
        inStock,
        total: inStock ? qty * unitPrice : 0,
      };
    });

    const subtotal = sanitizedItems.reduce((sum, it) => sum + it.total, 0);
    const resolvedDeliveryFee =
      subtotal >= 499 ? 0 : Math.max(0, Number(body.deliveryFee ?? 29) || 0);
    const totalAmount = subtotal + resolvedDeliveryFee;

    const updated = await updateOrderFields(resolvedId, {
      status: "Quotation Ready",
      prescriptionStatus: "Approved",
      subtotal,
      deliveryFee: resolvedDeliveryFee,
      totalAmount,
      items: sanitizedItems
        .filter((it) => it.inStock)
        .map((it, idx) => ({
          id: `rx-item-${idx + 1}`,
          name: it.strength ? `${it.name} (${it.strength})` : it.name,
          brand: it.brand || "Verified Rx",
          packSize: `${it.quantity} unit(s)`,
          price: it.unitPrice,
          quantity: it.quantity,
          rxRequired: true,
        })),
      quotation: {
        items: sanitizedItems,
        subtotal,
        deliveryFee: resolvedDeliveryFee,
        totalAmount,
        generatedAt: new Date().toISOString(),
        notes: body.notes ? String(body.notes).trim() : undefined,
      },
    });

    if (!updated) {
      return NextResponse.json({ error: "Failed to save quotation." }, { status: 500 });
    }

    return NextResponse.json({ success: true, order: updated });
  } catch {
    return NextResponse.json({ error: "Failed to generate quotation." }, { status: 500 });
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await context.params;
    const { action, paymentMethod } = (await req.json()) as {
      action: "accept" | "reject";
      paymentMethod?: PaymentMethod;
    };

    const existing = await getOrderById(orderId);
    if (!existing) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (action === "reject") {
      const updated = await updateOrderFields(orderId, {
        status: "Rejected",
        internalNotes: "Customer rejected prescription quotation.",
      });
      return NextResponse.json({ success: true, order: updated });
    }

    const now = new Date();
    const slaDeadline = new Date(now.getTime() + 60 * 60 * 1000).toISOString();
    const chosenMethod: PaymentMethod =
      paymentMethod === "UPI Dynamic QR Code" ? "UPI Dynamic QR Code" : "Cash on Delivery";

    const updated = await updateOrderFields(orderId, {
      status: "Order Confirmed",
      paymentMethod: chosenMethod,
      paymentStatus:
        chosenMethod === "UPI Dynamic QR Code"
          ? "Pending UPI Verification"
          : "Pending Cash Collection",
      slaDeadline,
      internalNotes: `Customer approved quotation (${chosenMethod}). 1-Hour SLA started.`,
    });

    return NextResponse.json({ success: true, order: updated });
  } catch {
    return NextResponse.json({ error: "Failed to process quotation response." }, { status: 500 });
  }
}
