import { promises as fs } from "fs";
import path from "path";
import os from "os";
import { getSupabaseAdminClient } from "@/lib/supabase";

export interface CustomerProfile {
  id: string;
  name: string;
  phone: string;
  createdAt: string;
  lastLoginAt: string;
}

const DATA_DIR = path.join(process.cwd(), ".data");
const CUSTOMERS_FILE = path.join(DATA_DIR, "customers.json");
const TMP_CUSTOMERS_FILE = path.join(os.tmpdir(), "medghar_customers.json");
const TMP_CUSTOMER_OTPS_FILE = path.join(os.tmpdir(), "medghar_customer_otps.json");

const memoryOtpStore = new Map<string, { otp: string; expiresAt: number }>();
let memoryCustomersCache: CustomerProfile[] = [];

async function readLocalCustomers(): Promise<CustomerProfile[]> {
  try {
    const rawTmp = await fs.readFile(TMP_CUSTOMERS_FILE, "utf-8");
    const parsed = JSON.parse(rawTmp);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed as CustomerProfile[];
  } catch {
    // ignore
  }
  try {
    const raw = await fs.readFile(CUSTOMERS_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed as CustomerProfile[];
  } catch {
    // ignore
  }
  return memoryCustomersCache;
}

async function writeLocalCustomers(customers: CustomerProfile[]): Promise<void> {
  memoryCustomersCache = customers;
  try {
    await fs.writeFile(TMP_CUSTOMERS_FILE, JSON.stringify(customers, null, 2), "utf-8");
  } catch {
    // ignore
  }
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(CUSTOMERS_FILE, JSON.stringify(customers, null, 2), "utf-8");
  } catch {
    // ignore
  }
}

export async function listCustomers(): Promise<CustomerProfile[]> {
  const supabase = getSupabaseAdminClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("notification_settings")
        .select("config")
        .eq("id", "customers_registry")
        .maybeSingle();
      if (!error && data?.config?.customers && Array.isArray(data.config.customers)) {
        const customers = data.config.customers as CustomerProfile[];
        if (customers.length > 0) {
          await writeLocalCustomers(customers);
          return customers;
        }
      }
    } catch {
      // fallback
    }
  }
  return await readLocalCustomers();
}

export async function findCustomerByPhone(phone: string): Promise<CustomerProfile | null> {
  const cleanPhone = phone.replace(/[^\d]/g, "").slice(-10);
  if (cleanPhone.length !== 10) return null;
  const customers = await listCustomers();
  return customers.find((c) => c.phone === cleanPhone) || null;
}

export async function saveCustomer(name: string, phone: string): Promise<CustomerProfile> {
  const cleanPhone = phone.replace(/[^\d]/g, "").slice(-10);
  const existing = await listCustomers();
  const idx = existing.findIndex((c) => c.phone === cleanPhone);
  const now = new Date().toISOString();

  const profile: CustomerProfile =
    idx >= 0
      ? { ...existing[idx], name: name.trim() || existing[idx].name, lastLoginAt: now }
      : {
          id: `cust-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
          name: name.trim(),
          phone: cleanPhone,
          createdAt: now,
          lastLoginAt: now,
        };

  const updatedList =
    idx >= 0
      ? existing.map((c, i) => (i === idx ? profile : c))
      : [profile, ...existing];

  await writeLocalCustomers(updatedList);

  const supabase = getSupabaseAdminClient();
  if (supabase) {
    try {
      await supabase.from("notification_settings").upsert({
        id: "customers_registry",
        config: { customers: updatedList },
        updated_at: now,
      });
    } catch {
      // ignore
    }
  }

  return profile;
}

export async function generateCustomerOtp(phone: string): Promise<string> {
  const cleanPhone = phone.replace(/[^\d]/g, "").slice(-10);
  const otp = String(Math.floor(100000 + Math.random() * 900000));
  const expiresAt = Date.now() + 10 * 60 * 1000;
  memoryOtpStore.set(cleanPhone, { otp, expiresAt });

  try {
    let all: Record<string, { otp: string; expiresAt: number }> = {};
    try {
      all = JSON.parse(await fs.readFile(TMP_CUSTOMER_OTPS_FILE, "utf-8"));
    } catch {
      all = {};
    }
    all[cleanPhone] = { otp, expiresAt };
    await fs.writeFile(TMP_CUSTOMER_OTPS_FILE, JSON.stringify(all), "utf-8");
  } catch {
    // ignore
  }

  return otp;
}

export async function verifyCustomerOtp(phone: string, otp: string): Promise<boolean> {
  const cleanPhone = phone.replace(/[^\d]/g, "").slice(-10);
  const cleanOtp = (otp || "").trim();
  if (!cleanPhone || !cleanOtp) return false;

  const mem = memoryOtpStore.get(cleanPhone);
  if (mem && mem.otp === cleanOtp && mem.expiresAt > Date.now()) {
    memoryOtpStore.delete(cleanPhone);
    return true;
  }

  try {
    const all = JSON.parse(await fs.readFile(TMP_CUSTOMER_OTPS_FILE, "utf-8")) as Record<
      string,
      { otp: string; expiresAt: number }
    >;
    const entry = all[cleanPhone];
    if (entry && entry.otp === cleanOtp && entry.expiresAt > Date.now()) {
      delete all[cleanPhone];
      await fs.writeFile(TMP_CUSTOMER_OTPS_FILE, JSON.stringify(all), "utf-8");
      return true;
    }
  } catch {
    // ignore
  }

  return false;
}
