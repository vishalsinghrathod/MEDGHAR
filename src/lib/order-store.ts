import { promises as fs } from "fs";
import path from "path";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { OrderRecord } from "@/types/medicine";

const DATA_DIR = path.join(process.cwd(), ".data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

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
  delivery_slot: OrderRecord["deliverySlot"];
  payment_method: OrderRecord["paymentMethod"];
  prescription_note: string | null;
  prescriptions?: OrderRecord["prescriptions"];
  items: OrderRecord["items"];
  custom_medicines: OrderRecord["customMedicines"];
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
  status: OrderRecord["status"];
  notifications: OrderRecord["notifications"] & {
    attachedPrescriptions?: OrderRecord["prescriptions"];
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
    delivery_slot: order.deliverySlot,
    payment_method: order.paymentMethod,
    prescription_note: order.prescriptionNote ?? null,
    prescriptions: order.prescriptions || [],
    items: order.items || [],
    custom_medicines: order.customMedicines || [],
    subtotal: order.subtotal,
    delivery_fee: order.deliveryFee,
    total_amount: order.totalAmount,
    status: order.status,
    notifications: order.notifications,
  };
}

function mapRowToOrder(row: SupabaseOrderRow): OrderRecord {
  const rawNotifications = row.notifications || ({} as SupabaseOrderRow["notifications"]);
  const { attachedPrescriptions, ...cleanNotifications } = rawNotifications;
  const prescriptions = Array.isArray(row.prescriptions)
    ? row.prescriptions
    : Array.isArray(attachedPrescriptions)
    ? attachedPrescriptions
    : [];

  return {
    orderId: row.order_id,
    createdAt: row.created_at,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerEmail: row.customer_email ?? undefined,
    locality: row.locality,
    pincode: row.pincode,
    addressLine: row.address_line,
    landmark: row.landmark ?? undefined,
    location: row.location ?? undefined,
    deliverySlot: row.delivery_slot,
    paymentMethod: row.payment_method,
    prescriptionNote: row.prescription_note ?? undefined,
    prescriptions,
    items: Array.isArray(row.items) ? row.items : [],
    customMedicines: Array.isArray(row.custom_medicines) ? row.custom_medicines : [],
    subtotal: Number(row.subtotal) || 0,
    deliveryFee: Number(row.delivery_fee) || 0,
    totalAmount: Number(row.total_amount) || 0,
    status: row.status,
    notifications: cleanNotifications,
  };
}

async function ensureStoreFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(ORDERS_FILE);
  } catch {
    await fs.writeFile(ORDERS_FILE, "[]", "utf-8");
  }
}

async function listLocalOrders(): Promise<OrderRecord[]> {
  try {
    await ensureStoreFile();
    const raw = await fs.readFile(ORDERS_FILE, "utf-8");
    const parsed = JSON.parse(raw) as OrderRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function listOrders(): Promise<OrderRecord[]> {
  const supabase = getSupabaseAdminClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);

    if (error) {
      throw new Error(`Supabase listOrders failed: ${error.message}`);
    }
    return ((data || []) as SupabaseOrderRow[]).map(mapRowToOrder);
  }

  return listLocalOrders();
}

export async function getOrderById(orderId: string): Promise<OrderRecord | null> {
  const supabase = getSupabaseAdminClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("order_id", orderId)
      .maybeSingle();

    if (error) {
      throw new Error(`Supabase getOrderById failed: ${error.message}`);
    }
    return data ? mapRowToOrder(data as SupabaseOrderRow) : null;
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
      // Backwards compatibility if an older Supabase `orders` table lacks the `prescriptions` column
      if (/prescriptions/i.test(error.message)) {
        const legacyRow: Omit<SupabaseOrderRow, "prescriptions"> = {
          ...row,
          notifications:
            order.prescriptions && order.prescriptions.length > 0
              ? { ...row.notifications, attachedPrescriptions: order.prescriptions }
              : row.notifications,
        };
        delete (legacyRow as Partial<SupabaseOrderRow>).prescriptions;
        const retry = await supabase.from("orders").insert(legacyRow);
        if (!retry.error) return;
        throw new Error(`Supabase saveOrder failed: ${retry.error.message}`);
      }
      throw new Error(`Supabase saveOrder failed: ${error.message}`);
    }
    return;
  }

  await ensureStoreFile();
  const existing = await listLocalOrders();
  const updated = [order, ...existing].slice(0, 500);
  await fs.writeFile(ORDERS_FILE, JSON.stringify(updated, null, 2), "utf-8");
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderRecord["status"]
): Promise<OrderRecord | null> {
  const supabase = getSupabaseAdminClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("orders")
      .update({ status })
      .eq("order_id", orderId)
      .select("*")
      .maybeSingle();

    if (error) {
      throw new Error(`Supabase updateOrderStatus failed: ${error.message}`);
    }
    return data ? mapRowToOrder(data as SupabaseOrderRow) : null;
  }

  await ensureStoreFile();
  const existing = await listLocalOrders();
  let updatedOrder: OrderRecord | null = null;
  const next = existing.map((order) => {
    if (order.orderId === orderId) {
      updatedOrder = { ...order, status };
      return updatedOrder;
    }
    return order;
  });
  if (updatedOrder) {
    await fs.writeFile(ORDERS_FILE, JSON.stringify(next, null, 2), "utf-8");
  }
  return updatedOrder;
}

export async function updateOrderNotifications(
  orderId: string,
  notifications: OrderRecord["notifications"]
): Promise<OrderRecord | null> {
  const supabase = getSupabaseAdminClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("orders")
      .update({ notifications })
      .eq("order_id", orderId)
      .select("*")
      .maybeSingle();

    if (error) {
      throw new Error(`Supabase updateOrderNotifications failed: ${error.message}`);
    }
    return data ? mapRowToOrder(data as SupabaseOrderRow) : null;
  }

  await ensureStoreFile();
  const existing = await listLocalOrders();
  let updatedOrder: OrderRecord | null = null;
  const next = existing.map((order) => {
    if (order.orderId === orderId) {
      updatedOrder = { ...order, notifications };
      return updatedOrder;
    }
    return order;
  });
  if (updatedOrder) {
    await fs.writeFile(ORDERS_FILE, JSON.stringify(next, null, 2), "utf-8");
  }
  return updatedOrder;
}

export async function deleteOrder(orderId: string): Promise<boolean> {
  const supabase = getSupabaseAdminClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("orders")
      .delete()
      .eq("order_id", orderId)
      .select("order_id");

    if (error) {
      throw new Error(`Supabase deleteOrder failed: ${error.message}`);
    }
    return Array.isArray(data) && data.length > 0;
  }

  await ensureStoreFile();
  const existing = await listLocalOrders();
  const next = existing.filter((order) => order.orderId !== orderId);
  if (next.length === existing.length) {
    return false;
  }
  await fs.writeFile(ORDERS_FILE, JSON.stringify(next, null, 2), "utf-8");
  return true;
}
