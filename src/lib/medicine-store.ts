import { promises as fs } from "fs";
import path from "path";
import { MEDICINES_CATALOG, MEDICINE_CATEGORIES } from "@/data/medicines";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { Medicine } from "@/types/medicine";

const DATA_DIR = path.join(process.cwd(), ".data");
const CATALOG_FILE = path.join(DATA_DIR, "custom-catalog.json");

const VALID_CATEGORIES = new Set(
  MEDICINE_CATEGORIES.filter((c) => c !== "All")
) as Set<Medicine["category"]>;

const VALID_DOSAGE_FORMS: Set<Medicine["dosageForm"]> = new Set([
  "Tablet",
  "Syrup",
  "Capsule",
  "Gel / Cream",
  "Drops",
  "Liquid",
  "Device / Strips",
  "Care",
]);

export interface BulkMedicineInput {
  name: string;
  genericName?: string;
  brand?: string;
  category?: string;
  packSize?: string;
  price: number;
  mrp?: number;
  rxRequired?: boolean;
  dosageForm?: string;
  description?: string;
}

interface SupabaseMedicineRow {
  id: string;
  name: string;
  generic_name: string;
  brand: string;
  category: Medicine["category"];
  pack_size: string;
  price: number;
  mrp: number;
  in_stock: boolean;
  rx_required: boolean;
  dosage_form: Medicine["dosageForm"];
  description: string;
}

function mapMedicineToRow(med: Medicine): SupabaseMedicineRow {
  return {
    id: med.id,
    name: med.name,
    generic_name: med.genericName,
    brand: med.brand,
    category: med.category,
    pack_size: med.packSize,
    price: med.price,
    mrp: med.mrp,
    in_stock: med.inStock,
    rx_required: med.rxRequired,
    dosage_form: med.dosageForm,
    description: med.description,
  };
}

function mapRowToMedicine(row: SupabaseMedicineRow): Medicine {
  return {
    id: row.id,
    name: row.name,
    genericName: row.generic_name,
    brand: row.brand,
    category: row.category,
    packSize: row.pack_size,
    price: Number(row.price),
    mrp: Number(row.mrp),
    inStock: Boolean(row.in_stock),
    rxRequired: Boolean(row.rx_required),
    isCustomAdded: true,
    dosageForm: row.dosage_form,
    description: row.description,
  };
}

async function ensureCatalogFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(CATALOG_FILE);
  } catch {
    await fs.writeFile(CATALOG_FILE, "[]", "utf-8");
  }
}

export async function listCustomCatalogMedicines(): Promise<Medicine[]> {
  const supabase = getSupabaseAdminClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("custom_medicines")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Supabase listCustomCatalogMedicines error:", error.message);
        return [];
      }
      return ((data || []) as SupabaseMedicineRow[]).map(mapRowToMedicine);
    } catch {
      return [];
    }
  }

  try {
    await ensureCatalogFile();
    const raw = await fs.readFile(CATALOG_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Medicine[];
    return Array.isArray(parsed)
      ? parsed.map((m) => ({ ...m, isCustomAdded: true }))
      : [];
  } catch {
    return [];
  }
}

export async function listAllMedicines(): Promise<Medicine[]> {
  const custom = await listCustomCatalogMedicines();
  return [...custom, ...MEDICINES_CATALOG];
}

function normalizeCategory(raw?: string): Medicine["category"] {
  const trimmed = (raw || "").trim();
  if (VALID_CATEGORIES.has(trimmed as Medicine["category"])) {
    return trimmed as Medicine["category"];
  }
  const lower = trimmed.toLowerCase();
  for (const cat of VALID_CATEGORIES) {
    if (cat.toLowerCase() === lower || cat.toLowerCase().includes(lower)) {
      return cat;
    }
  }
  return "Fever & Pain";
}

function normalizeDosageForm(raw?: string): Medicine["dosageForm"] {
  const trimmed = (raw || "").trim();
  if (VALID_DOSAGE_FORMS.has(trimmed as Medicine["dosageForm"])) {
    return trimmed as Medicine["dosageForm"];
  }
  const lower = trimmed.toLowerCase();
  if (lower.includes("syrup") || lower.includes("susp")) return "Syrup";
  if (lower.includes("cap")) return "Capsule";
  if (lower.includes("gel") || lower.includes("cream") || lower.includes("oint")) {
    return "Gel / Cream";
  }
  if (lower.includes("drop")) return "Drops";
  if (lower.includes("liquid") || lower.includes("sol")) return "Liquid";
  if (lower.includes("strip") || lower.includes("device")) return "Device / Strips";
  if (lower.includes("care") || lower.includes("powder") || lower.includes("diaper")) return "Care";
  return "Tablet";
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
}

export async function bulkAddMedicines(inputs: BulkMedicineInput[]): Promise<{
  added: Medicine[];
  skipped: Array<{ index: number; name: string; reason: string }>;
}> {
  const existing = await listCustomCatalogMedicines();
  const existingNames = new Set(
    [...existing, ...MEDICINES_CATALOG].map((m) => m.name.trim().toLowerCase())
  );

  const added: Medicine[] = [];
  const skipped: Array<{ index: number; name: string; reason: string }> = [];

  inputs.forEach((raw, index) => {
    const name = (raw.name || "").trim();
    const price = Number(raw.price);
    if (!name) {
      skipped.push({ index: index + 1, name: "(empty)", reason: "Medicine name is required" });
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      skipped.push({ index: index + 1, name, reason: "Price must be greater than 0" });
      return;
    }
    if (existingNames.has(name.toLowerCase())) {
      skipped.push({ index: index + 1, name, reason: "Already exists in catalog" });
      return;
    }

    const mrp = raw.mrp && Number(raw.mrp) >= price ? Number(raw.mrp) : price;
    const category = normalizeCategory(raw.category);
    const dosageForm = normalizeDosageForm(raw.dosageForm);

    const med: Medicine = {
      id: `med-custom-${slugify(name)}-${Date.now().toString(36).slice(-4)}-${index}`,
      name,
      genericName: (raw.genericName || "").trim() || name,
      brand: (raw.brand || "").trim() || "Local Pharmacy Stock",
      category,
      packSize: (raw.packSize || "").trim() || "1 Strip / Pack",
      price: Math.round(price),
      mrp: Math.round(mrp),
      inStock: true,
      rxRequired: Boolean(raw.rxRequired),
      isCustomAdded: true,
      dosageForm,
      description:
        (raw.description || "").trim() ||
        `Available at MEDGHAR Siliguri with guaranteed delivery within 12 hours.`,
    };

    existingNames.add(name.toLowerCase());
    added.push(med);
  });

  if (added.length > 0) {
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      const { error } = await supabase
        .from("custom_medicines")
        .insert(added.map(mapMedicineToRow));
      if (error) {
        throw new Error(`Supabase bulkAddMedicines failed: ${error.message}`);
      }
    } else {
      await ensureCatalogFile();
      const next = [...added.reverse(), ...existing];
      await fs.writeFile(CATALOG_FILE, JSON.stringify(next, null, 2), "utf-8");
    }
  }

  return { added, skipped };
}

export async function deleteCustomCatalogMedicine(id: string): Promise<boolean> {
  const supabase = getSupabaseAdminClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("custom_medicines")
      .delete()
      .eq("id", id)
      .select("id");

    if (error) {
      throw new Error(`Supabase deleteCustomCatalogMedicine failed: ${error.message}`);
    }
    return Array.isArray(data) && data.length > 0;
  }

  await ensureCatalogFile();
  const existing = await listCustomCatalogMedicines();
  const next = existing.filter((m) => m.id !== id);
  if (next.length === existing.length) return false;
  await fs.writeFile(CATALOG_FILE, JSON.stringify(next, null, 2), "utf-8");
  return true;
}
