import { promises as fs } from "fs";
import path from "path";
import os from "os";
import { getSupabaseAdminClient } from "@/lib/supabase";

export interface ShopProfile {
  id: string;
  shopName: string;
  ownerName: string;
  phone: string;
  passcode: string;
  address?: string;
  licenseNumber?: string;
  status: "active" | "inactive";
  registeredAt: string;
  lastActiveAt?: string;
}

const DATA_DIR = path.join(process.cwd(), ".data");
const SHOPS_FILE = path.join(DATA_DIR, "shops.json");
const TMP_SHOPS_FILE = path.join(os.tmpdir(), "medghar_shops.json");
let memoryShopsCache: ShopProfile[] = [];

async function readLocalShopFiles(): Promise<ShopProfile[]> {
  try {
    const rawTmp = await fs.readFile(TMP_SHOPS_FILE, "utf-8");
    const parsedTmp = JSON.parse(rawTmp);
    if (Array.isArray(parsedTmp) && parsedTmp.length > 0) {
      return parsedTmp as ShopProfile[];
    }
  } catch {
    // ignore
  }
  try {
    const raw = await fs.readFile(SHOPS_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as ShopProfile[];
    }
  } catch {
    // ignore
  }
  return memoryShopsCache;
}

async function writeLocalShopFiles(shops: ShopProfile[]): Promise<void> {
  memoryShopsCache = shops;
  try {
    await fs.writeFile(TMP_SHOPS_FILE, JSON.stringify(shops, null, 2), "utf-8");
  } catch {
    // ignore
  }
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(SHOPS_FILE, JSON.stringify(shops, null, 2), "utf-8");
  } catch {
    // ignore
  }
}

export async function listShops(): Promise<ShopProfile[]> {
  const supabase = getSupabaseAdminClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("notification_settings")
        .select("config")
        .eq("id", "shops_registry")
        .maybeSingle();

      if (!error && data?.config?.shops && Array.isArray(data.config.shops)) {
        const shops = data.config.shops as ShopProfile[];
        if (shops.length > 0) {
          await writeLocalShopFiles(shops);
          return shops;
        }
      }
    } catch {
      // fallback to local
    }
  }
  return await readLocalShopFiles();
}

export async function findShopByPhone(phone: string): Promise<ShopProfile | null> {
  const cleanPhone = phone.replace(/[^\d]/g, "").slice(-10);
  if (cleanPhone.length !== 10) return null;
  const shops = await listShops();
  return shops.find((s) => (s.phone || "").replace(/[^\d]/g, "").slice(-10) === cleanPhone) || null;
}

export async function saveShop(shop: ShopProfile): Promise<ShopProfile> {
  const existing = await listShops();
  const cleanPhone = shop.phone.replace(/[^\d]/g, "").slice(-10);
  const idx = existing.findIndex(
    (s) => s.id === shop.id || (s.phone || "").replace(/[^\d]/g, "").slice(-10) === cleanPhone
  );

  const updatedShop: ShopProfile = {
    ...shop,
    phone: cleanPhone,
    lastActiveAt: new Date().toISOString(),
  };

  let updatedList: ShopProfile[];
  if (idx >= 0) {
    updatedList = [...existing];
    updatedList[idx] = { ...existing[idx], ...updatedShop };
  } else {
    updatedList = [updatedShop, ...existing];
  }

  await writeLocalShopFiles(updatedList);

  const supabase = getSupabaseAdminClient();
  if (supabase) {
    try {
      await supabase.from("notification_settings").upsert({
        id: "shops_registry",
        config: { shops: updatedList },
        updated_at: new Date().toISOString(),
      });
    } catch (e) {
      console.warn("Supabase shops_registry sync warning:", e);
    }
  }

  return updatedShop;
}
