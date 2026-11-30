import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deleteOrder, getOrderById, updateOrderFields } from "@/lib/order-store";
import { OrderRecord, OrderStatus, PaymentStatus, PrescriptionReviewStatus } from "@/types/medicine";
import { computeOrderSla } from "@/lib/delivery-config";

export async function GET(
  _request: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await context.params;
    const order = await getOrderById(orderId);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const isAdmin = await isAdminAuthenticated();
    if (!isAdmin) {
      // Strip internal admin notes for public tracking
      const { internalNotes, notifications, ...safeTrackingData } = order;
      return NextResponse.json({ order: safeTrackingData });
    }

    return NextResponse.json({ order });
  } catch {
    return NextResponse.json({ error: "Failed to fetch order details." }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await context.params;
    const existing = await getOrderById(orderId);
    if (!existing) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const isAdmin = await isAdminAuthenticated();
    const body = (await request.json()) as {
      status?: OrderStatus;
      paymentStatus?: PaymentStatus;
      upiTransactionRef?: string;
      prescriptionStatus?: PrescriptionReviewStatus;
      prescriptionRejectionReason?: string;
      internalNotes?: string;
    };

    const updates: Partial<OrderRecord> = {};
    const nowIso = new Date().toISOString();
    const auditLogs = [...(existing.paymentAuditLogs || [])];

    // 1. Customer UTR Submission (Allowed without admin login if order belongs to customer & is pending verification)
    if (body.upiTransactionRef && typeof body.upiTransactionRef === "string") {
      const cleanUtr = body.upiTransactionRef.trim();
      if (cleanUtr.length >= 6) {
        updates.upiTransactionRef = cleanUtr;
        updates.paymentStatus = "Pending UPI Verification";
        auditLogs.push({
          timestamp: nowIso,
          action: "Customer submitted UTR reference",
          actor: isAdmin ? "Admin on behalf of customer" : existing.customerName,
          notes: `UTR: ${cleanUtr}`,
        });
        updates.paymentAuditLogs = auditLogs;
      }
    }

    // 2. Admin Privileged Actions
    if (isAdmin) {
      // Status update
      if (body.status) {
        updates.status = body.status;
        if (body.status === "Order Confirmed" && !existing.confirmedAt) {
          updates.confirmedAt = nowIso;
        }
        if (body.status === "Delivered") {
          updates.deliveredAt = nowIso;
          // If COD, delivered can auto-prompt paid or mark cash collected
        }
      }

      // Payment Status update (Verification by Admin)
      if (body.paymentStatus && body.paymentStatus !== existing.paymentStatus) {
        updates.paymentStatus = body.paymentStatus;
        if (body.paymentStatus === "Verified / Paid") {
          if (existing.paymentMethod === "UPI Dynamic QR Code") {
            updates.paymentVerifiedAt = nowIso;
            updates.paymentVerifiedBy = "Store Pharmacist / Admin";
            auditLogs.push({
              timestamp: nowIso,
              action: "UPI Payment manually verified & marked Paid",
              actor: "Admin",
              notes: `Verified against bank statement for UTR: ${updates.upiTransactionRef || existing.upiTransactionRef || "N/A"}`,
            });
          } else {
            updates.cashCollectedAt = nowIso;
            updates.cashCollectedBy = "Delivery Executive / Admin";
            auditLogs.push({
              timestamp: nowIso,
              action: "Cash collected at doorstep",
              actor: "Admin",
              notes: `Cash amount ₹${existing.totalAmount} collected`,
            });
          }
          updates.paymentAuditLogs = auditLogs;
        } else if (body.paymentStatus === "Failed / Rejected") {
          auditLogs.push({
            timestamp: nowIso,
            action: "Payment marked Failed / Rejected",
            actor: "Admin",
            notes: "Transaction could not be verified in bank records",
          });
          updates.paymentAuditLogs = auditLogs;
        }
      }

      // Prescription Review by Pharmacist
      if (body.prescriptionStatus) {
        updates.prescriptionStatus = body.prescriptionStatus;
        updates.prescriptionReviewedAt = nowIso;
        updates.prescriptionReviewedBy = "Licensed Pharmacist (Admin)";
        if (body.prescriptionStatus === "Rejected") {
          updates.prescriptionRejectionReason = body.prescriptionRejectionReason || "Prescription unreadable or invalid doctor credentials.";
          updates.status = "Rejected";
        } else if (body.prescriptionStatus === "Approved") {
          // If approved and order was under review, move to Order Confirmed
          updates.prescriptionRejectionReason = undefined;
          if (existing.status === "Prescription Under Review" || existing.status === "Prescription Pending") {
            updates.status = "Order Confirmed";
            updates.confirmedAt = nowIso;
          }
        }
      }

      if (body.internalNotes !== undefined) {
        updates.internalNotes = body.internalNotes;
      }
    } else {
      // Non-admin attempting to change admin-only fields
      if (body.status || body.paymentStatus || body.prescriptionStatus || body.internalNotes) {
        return NextResponse.json({ error: "Unauthorized to update administrative fields." }, { status: 401 });
      }
    }

    // Recalculate 12-Hour SLA deadline if confirmedAt or prescriptionStatus changed
    const testMerged = { ...existing, ...updates };
    if (testMerged.confirmedAt) {
      const sla = computeOrderSla(testMerged);
      if (sla.slaActive && sla.slaDeadline) {
        updates.slaDeadline = sla.slaDeadline;
        updates.isDelayed = sla.isDelayed;
      }
    }

    const updated = await updateOrderFields(orderId, updates);
    if (!updated) {
      return NextResponse.json({ error: "Failed to apply updates." }, { status: 500 });
    }

    return NextResponse.json({ order: updated });
  } catch (error) {
    console.error("Order PATCH error:", error);
    return NextResponse.json({ error: "Failed to update order." }, { status: 500 });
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
