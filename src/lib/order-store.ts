import { promises as fs } from "fs";
import path from "path";
import { OrderRecord } from "@/types/medicine";

const DATA_DIR = path.join(process.cwd(), ".data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

async function ensureStoreFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(ORDERS_FILE);
  } catch {
    await fs.writeFile(ORDERS_FILE, "[]", "utf-8");
  }
}

export async function listOrders(): Promise<OrderRecord[]> {
  try {
    await ensureStoreFile();
    const raw = await fs.readFile(ORDERS_FILE, "utf-8");
    const parsed = JSON.parse(raw) as OrderRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function getOrderById(orderId: string): Promise<OrderRecord | null> {
  const existing = await listOrders();
  return existing.find((order) => order.orderId === orderId) || null;
}

export async function saveOrder(order: OrderRecord): Promise<void> {
  await ensureStoreFile();
  const existing = await listOrders();
  const updated = [order, ...existing].slice(0, 500);
  await fs.writeFile(ORDERS_FILE, JSON.stringify(updated, null, 2), "utf-8");
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderRecord["status"]
): Promise<OrderRecord | null> {
  await ensureStoreFile();
  const existing = await listOrders();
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
  await ensureStoreFile();
  const existing = await listOrders();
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
  await ensureStoreFile();
  const existing = await listOrders();
  const next = existing.filter((order) => order.orderId !== orderId);
  if (next.length === existing.length) {
    return false;
  }
  await fs.writeFile(ORDERS_FILE, JSON.stringify(next, null, 2), "utf-8");
  return true;
}
