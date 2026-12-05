import { promises as fs } from "fs";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { getWritableJsonStorePath } from "@/lib/local-store-file";
import { OrderRecord, PaymentAuditLog, PaymentStatus, PrescriptionReviewStatus } from "@/types/medicine";
import { computeOrderSla } from "@/lib/delivery-config";

async function getOrdersFilePath(): Promise<string> {
  return getWritableJsonStorePath("orders.json", "medghar-orders.json", "[]");
}

interface SupabaseOrderRow {
  order_id: string;
  created_at: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  locality: string;
  pincode: string;
  address_line: string;
  landmark: string | null;
  location: OrderRecord["location"] | null;
  delivery_slot: string;
  delivery_instructions?: string | null;
  payment_method: OrderRecord["paymentMethod"];
  payment_status?: OrderRecord["paymentStatus"];
  merchant_upi_id?: string | null;
  upi_transaction_ref?: string | null;
  upi_qr_data_url?: string | null;
  payment_verified_at?: string | null;
  payment_verified_by?: string | null;
  cash_collected_at?: string | null;
  cash_collected_by?: string | null;
  payment_audit_logs?: PaymentAuditLog[];
  prescription_note: string | null;
  prescriptions?: OrderRecord["prescriptions"];
  prescription_status?: PrescriptionReviewStatus;
  prescription_rejection_reason?: string | null;
  prescription_reviewed_at?: string | null;
  prescription_reviewed_by?: string | null;
  items: OrderRecord["items"];
  custom_medicines: OrderRecord["customMedicines"];
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
  status: OrderRecord["status"];
  confirmed_at?: string | null;
  sla_deadline?: string | null;
  is_delayed?: boolean;
  delivered_at?: string | null;
  cancelled_at?: string | null;
  cancellation_reason?: string | null;
  internal_notes?: string | null;
  notifications: OrderRecord["notifications"] & {
    attachedPrescriptions?: OrderRecord["prescriptions"];
    extraFields?: Record<string, unknown>;
  };
}

function mapOrderToRow(order: OrderRecord): SupabaseOrderRow {
  return {
    order_id: order.orderId,
    created_at: order.createdAt,
    customer_name: order.customerName,
    customer_phone: order.customerPhone,
    customer_email: order.customerEmail ?? null,
    locality: order.locality,
    pincode: order.pincode,
    address_line: order.addressLine,
    landmark: order.landmark ?? null,
    location: order.location ?? null,
    delivery_slot: order.deliverySlot || "Delivery within 12 Hours (Siliguri Operational Area)",
    delivery_instructions: order.deliveryInstructions ?? null,
    payment_method: order.paymentMethod,
    payment_status: order.paymentStatus,
    merchant_upi_id: order.merchantUpiId ?? null,
    upi_transaction_ref: order.upiTransactionRef ?? null,
    upi_qr_data_url: order.upiQrDataUrl ?? null,
    payment_verified_at: order.paymentVerifiedAt ?? null,
    payment_verified_by: order.paymentVerifiedBy ?? null,
    cash_collected_at: order.cashCollectedAt ?? null,
    cash_collected_by: order.cashCollectedBy ?? null,
    payment_audit_logs: order.paymentAuditLogs || [],
    prescription_note: order.prescriptionNote ?? null,
    prescriptions: order.prescriptions || [],
    prescription_status: order.prescriptionStatus || "No Rx Required",
    prescription_rejection_reason: order.prescriptionRejectionReason ?? null,
    prescription_reviewed_at: order.prescriptionReviewedAt ?? null,
    prescription_reviewed_by: order.prescriptionReviewedBy ?? null,
    items: order.items || [],
    custom_medicines: order.customMedicines || [],
    subtotal: order.subtotal,
    delivery_fee: order.deliveryFee,
    total_amount: order.totalAmount,
    status: order.status,
    confirmed_at: order.confirmedAt ?? null,
    sla_deadline: order.slaDeadline ?? null,
    is_delayed: Boolean(order.isDelayed),
    delivered_at: order.deliveredAt ?? null,
    cancelled_at: order.cancelledAt ?? null,
    cancellation_reason: order.cancellationReason ?? null,
    internal_notes: order.internalNotes ?? null,
    notifications: order.notifications,
  };
}

function mapRowToOrder(row: SupabaseOrderRow): OrderRecord {
  const rawNotifications = row.notifications || ({} as SupabaseOrderRow["notifications"]);
  const { attachedPrescriptions, extraFields, ...cleanNotifications } = rawNotifications;
  const prescriptions = Array.isArray(row.prescriptions)
    ? row.prescriptions
    : Array.isArray(attachedPrescriptions)
    ? attachedPrescriptions
    : [];

  const rawPaymentMethod = row.payment_method as string;
  const normalizedPaymentMethod =
    rawPaymentMethod === "UPI on Delivery" || rawPaymentMethod === "UPI Dynamic QR Code"
      ? "UPI Dynamic QR Code"
      : "Cash on Delivery";

  let defaultPaymentStatus: PaymentStatus =
    normalizedPaymentMethod === "UPI Dynamic QR Code"
      ? "Pending UPI Verification"
      : "Pending Cash Collection";

  if (row.payment_status) {
    defaultPaymentStatus = row.payment_status;
  }

  const anyRow = row as unknown as Record<string, unknown>;
  const resolvedSubtotal = Number(row.subtotal ?? anyRow.subtotal ?? 0) || 0;
  const resolvedDeliveryFee = Number(row.delivery_fee ?? anyRow.deliveryFee ?? 0) || 0;
  const resolvedTotalAmount =
    Number(row.total_amount ?? anyRow.totalAmount ?? 0) || resolvedSubtotal + resolvedDeliveryFee;

  const baseOrder: OrderRecord = {
    orderId: row.order_id || (typeof anyRow.orderId === "string" ? anyRow.orderId : ""),
    createdAt: row.created_at || (typeof anyRow.createdAt === "string" ? anyRow.createdAt : ""),
    customerName: row.customer_name || (typeof anyRow.customerName === "string" ? anyRow.customerName : "Customer"),
    customerPhone: row.customer_phone || (typeof anyRow.customerPhone === "string" ? anyRow.customerPhone : ""),
    customerEmail: row.customer_email ?? (typeof anyRow.customerEmail === "string" ? anyRow.customerEmail : undefined),
    locality: row.locality || (typeof anyRow.locality === "string" ? anyRow.locality : "Siliguri"),
    pincode: row.pincode || (typeof anyRow.pincode === "string" ? anyRow.pincode : ""),
    addressLine: row.address_line || (typeof anyRow.addressLine === "string" ? anyRow.addressLine : ""),
    landmark: row.landmark ?? undefined,
    location: row.location ?? undefined,
    deliverySlot: row.delivery_slot || "Delivery within 12 Hours (Siliguri Operational Area)",
    deliveryInstructions: row.delivery_instructions ?? undefined,
    paymentMethod: normalizedPaymentMethod,
    paymentStatus: defaultPaymentStatus,
    merchantUpiId: row.merchant_upi_id ?? undefined,
    upiTransactionRef: row.upi_transaction_ref ?? undefined,
    upiQrDataUrl: row.upi_qr_data_url ?? undefined,
    paymentVerifiedAt: row.payment_verified_at ?? undefined,
    paymentVerifiedBy: row.payment_verified_by ?? undefined,
    cashCollectedAt: row.cash_collected_at ?? undefined,
    cashCollectedBy: row.cash_collected_by ?? undefined,
    paymentAuditLogs: Array.isArray(row.payment_audit_logs) ? row.payment_audit_logs : [],
    prescriptionNote: row.prescription_note ?? undefined,
    prescriptions,
    prescriptionStatus: row.prescription_status || (prescriptions.length > 0 ? "Pending Review" : "No Rx Required"),
    prescriptionRejectionReason: row.prescription_rejection_reason ?? undefined,
    prescriptionReviewedAt: row.prescription_reviewed_at ?? undefined,
    prescriptionReviewedBy: row.prescription_reviewed_by ?? undefined,
    items: Array.isArray(row.items) ? row.items : [],
    customMedicines: Array.isArray(row.custom_medicines) ? row.custom_medicines : [],
    subtotal: resolvedSubtotal,
    deliveryFee: resolvedDeliveryFee,
    totalAmount: resolvedTotalAmount,
    status: row.status,
    confirmedAt: row.confirmed_at ?? undefined,
    slaDeadline: row.sla_deadline ?? undefined,
    isDelayed: Boolean(row.is_delayed),
    deliveredAt: row.delivered_at ?? undefined,
    cancelledAt: row.cancelled_at ?? undefined,
    cancellationReason: row.cancellation_reason ?? undefined,
    internalNotes: row.internal_notes ?? undefined,
    notifications: cleanNotifications,
  };

  // Dynamically evaluate 12-hour SLA deadline & delay flag if confirmed
  if (baseOrder.confirmedAt && !baseOrder.slaDeadline) {
    const sla = computeOrderSla(baseOrder);
    if (sla.slaActive && sla.slaDeadline) {
      baseOrder.slaDeadline = sla.slaDeadline;
      baseOrder.isDelayed = sla.isDelayed;
    }
  }

  return baseOrder;
}

const VALID_YMD_RE = /^\d{4}-\d{2}-\d{2}$/;

function getIstDateYmd(isoOrDate: string | Date): string {
  const date = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  if (isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

async function listLocalOrders(): Promise<OrderRecord[]> {
  try {
    const filePath = await getOrdersFilePath();
    const raw = await fs.readFile(filePath, "utf-8");
    const parsed = JSON.parse(raw) as OrderRecord[];
    return Array.isArray(parsed) ? parsed.map((o) => mapRowToOrder(o as unknown as SupabaseOrderRow)) : [];
  } catch {
    return [];
  }
}

export async function listOrders(options?: {
  dateYmd?: string | null;
  limit?: number;
}): Promise<OrderRecord[]> {
  const cleanDate =
    options?.dateYmd && VALID_YMD_RE.test(options.dateYmd) ? options.dateYmd : null;
  const maxRows = options?.limit ?? 500;

  const supabase = getSupabaseAdminClient();
  if (supabase) {
    let query = supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (cleanDate) {
      query = query
        .gte("created_at", `${cleanDate}T00:00:00+05:30`)
        .lte("created_at", `${cleanDate}T23:59:59.999+05:30`)
        .limit(1000);
    } else {
      query = query.limit(maxRows);
    }

    const { data, error } = await query;

    if (error) {
      console.warn("Supabase listOrders fallback:", error.message);
      const local = await listLocalOrders();
      return cleanDate
        ? local.filter((o) => getIstDateYmd(o.createdAt) === cleanDate)
        : local;
    }
    return ((data || []) as SupabaseOrderRow[]).map(mapRowToOrder);
  }

  const local = await listLocalOrders();
  return cleanDate
    ? local.filter((o) => getIstDateYmd(o.createdAt) === cleanDate)
    : local;
}

export async function countTotalOrders(): Promise<number> {
  const supabase = getSupabaseAdminClient();
  if (supabase) {
    const { count, error } = await supabase
      .from("orders")
      .select("order_id", { count: "exact", head: true });

    if (!error && typeof count === "number") {
      return count;
    }
  }

  const local = await listLocalOrders();
  return local.length;
}

export async function getOrderById(orderId: string): Promise<OrderRecord | null> {
  const supabase = getSupabaseAdminClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("order_id", orderId)
      .maybeSingle();

    if (!error && data) {
      return mapRowToOrder(data as SupabaseOrderRow);
    }
  }

  const existing = await listLocalOrders();
  return existing.find((order) => order.orderId === orderId) || null;
}

export async function saveOrder(order: OrderRecord): Promise<void> {
  const supabase = getSupabaseAdminClient();
  if (supabase) {
    const row = mapOrderToRow(order);
    const { error } = await supabase.from("orders").insert(row);
    if (error) {
      // If schema migration is not yet run on Supabase, strip extra columns safely
      console.warn("Supabase initial insert error, retrying with sanitized payload:", error.message);
      const safeRow = {
        order_id: row.order_id,
        created_at: row.created_at,
        customer_name: row.customer_name,
        customer_phone: row.customer_phone,
        customer_email: row.customer_email,
        locality: row.locality,
        pincode: row.pincode,
        address_line: row.address_line,
        landmark: row.landmark,
        location: row.location,
        delivery_slot: row.delivery_slot,
        payment_method: row.payment_method,
        prescription_note: row.prescription_note,
        items: row.items,
        custom_medicines: row.custom_medicines,
        subtotal: row.subtotal,
        delivery_fee: row.delivery_fee,
        total_amount: row.total_amount,
        status: row.status,
        notifications: {
          ...row.notifications,
          extraFields: {
            paymentStatus: order.paymentStatus,
            merchantUpiId: order.merchantUpiId,
            upiTransactionRef: order.upiTransactionRef,
            upiQrDataUrl: order.upiQrDataUrl,
            prescriptions: order.prescriptions,
            prescriptionStatus: order.prescriptionStatus,
            deliveryInstructions: order.deliveryInstructions,
          },
        },
      };

      const fallback = await supabase.from("orders").insert(safeRow);
      if (fallback.error) {
        console.error("Supabase fallback failed, saving locally:", fallback.error.message);
      } else {
        return;
      }
    } else {
      return;
    }
  }

  const filePath = await getOrdersFilePath();
  const existing = await listLocalOrders();
  const updated = [order, ...existing.filter((o) => o.orderId !== order.orderId)].slice(0, 500);
  await fs.writeFile(filePath, JSON.stringify(updated, null, 2), "utf-8");
}

export async function updateOrderFields(
  orderId: string,
  updates: Partial<OrderRecord>
): Promise<OrderRecord | null> {
  const existing = await getOrderById(orderId);
  if (!existing) return null;

  const merged: OrderRecord = {
    ...existing,
    ...updates,
    orderId: existing.orderId, // immutable
    createdAt: existing.createdAt, // immutable
  };

  // Recalculate 12-hour SLA if confirmed status changed
  if (merged.status === "Order Confirmed" && !merged.confirmedAt) {
    merged.confirmedAt = new Date().toISOString();
  }
  if (merged.confirmedAt) {
    const sla = computeOrderSla(merged);
    if (sla.slaActive && sla.slaDeadline) {
      merged.slaDeadline = sla.slaDeadline;
      merged.isDelayed = sla.isDelayed;
    }
  }

  const supabase = getSupabaseAdminClient();
  if (supabase) {
    const row = mapOrderToRow(merged);
    const { data, error } = await supabase
      .from("orders")
      .update(row)
      .eq("order_id", orderId)
      .select("*")
      .maybeSingle();

    if (!error && data) {
      return mapRowToOrder(data as SupabaseOrderRow);
    }
  }

  const filePath = await getOrdersFilePath();
  const localList = await listLocalOrders();
  const next = localList.map((o) => (o.orderId === orderId ? merged : o));
  await fs.writeFile(filePath, JSON.stringify(next, null, 2), "utf-8");
  return merged;
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderRecord["status"]
): Promise<OrderRecord | null> {
  const updates: Partial<OrderRecord> = { status };
  if (status === "Order Confirmed") {
    updates.confirmedAt = new Date().toISOString();
  }
  if (status === "Delivered") {
    updates.deliveredAt = new Date().toISOString();
  }
  return updateOrderFields(orderId, updates);
}

export async function updateOrderNotifications(
  orderId: string,
  notifications: OrderRecord["notifications"]
): Promise<OrderRecord | null> {
  return updateOrderFields(orderId, { notifications });
}

export async function deleteOrder(orderId: string): Promise<boolean> {
  const supabase = getSupabaseAdminClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("orders")
      .delete()
      .eq("order_id", orderId)
      .select("order_id");

    if (!error && Array.isArray(data) && data.length > 0) {
      return true;
    }
  }

  const filePath = await getOrdersFilePath();
  const existing = await listLocalOrders();
  const next = existing.filter((order) => order.orderId !== orderId);
  if (next.length === existing.length) {
    return false;
  }
  await fs.writeFile(filePath, JSON.stringify(next, null, 2), "utf-8");
  return true;
}
