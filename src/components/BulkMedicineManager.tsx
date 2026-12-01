"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  Plus,
  Search,
  Trash2,
  Upload,
  AlertCircle,
} from "lucide-react";
import { MEDICINE_CATEGORIES } from "@/data/medicines";
import { Medicine } from "@/types/medicine";

type EntryMode = "csv" | "grid";

interface GridRow {
  name: string;
  genericName: string;
  brand: string;
  category: Exclude<Medicine["category"] | string, "All">;
  packSize: string;
  price: string;
  mrp: string;
  dosageForm: Medicine["dosageForm"];
  rxRequired: boolean;
}

const CATEGORIES_NO_ALL = MEDICINE_CATEGORIES.filter((c) => c !== "All") as Array<
  Exclude<Medicine["category"], "All">
>;

const DOSAGE_FORMS: Medicine["dosageForm"][] = [
  "Tablet",
  "Syrup",
  "Capsule",
  "Gel / Cream",
  "Drops",
  "Liquid",
  "Device / Strips",
  "Care",
];

function createEmptyRow(): GridRow {
  return {
    name: "",
    genericName: "",
    brand: "",
    category: "Fever & Pain",
    packSize: "Strip of 10 tablets",
    price: "",
    mrp: "",
    dosageForm: "Tablet",
    rxRequired: false,
  };
}

function splitDelimitedLine(line: string): string[] {
  if (line.includes("|")) {
    return line.split("|").map((s) => s.trim());
  }
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      cells.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function parseBulkLines(rawText: string, defaultCategory: string) {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];

  const firstLower = lines[0].toLowerCase();
  const startIndex =
    firstLower.includes("name") && firstLower.includes("price") ? 1 : 0;

  return lines.slice(startIndex).map((line) => {
    const cols = splitDelimitedLine(line);
    // Support both short format: "Name, Price" or "Name, Brand, Price" AND full 8/9-column format
    if (cols.length === 2) {
      const price = Number(cols[1].replace(/[^\d.]/g, ""));
      return {
        name: cols[0],
        genericName: cols[0],
        brand: "Local Pharmacy Stock",
        category: defaultCategory,
        packSize: "1 Strip / Pack",
        price,
        mrp: price,
        dosageForm: "Tablet",
        rxRequired: false,
      };
    }

    if (cols.length === 3) {
      const price = Number(cols[2].replace(/[^\d.]/g, ""));
      return {
        name: cols[0],
        genericName: cols[0],
        brand: cols[1] || "Local Pharmacy Stock",
        category: defaultCategory,
        packSize: "1 Strip / Pack",
        price,
        mrp: price,
        dosageForm: "Tablet",
        rxRequired: false,
      };
    }

    // Full CSV: Name, Generic Salt, Brand, Category, Pack Size, Price, MRP, Dosage Form, Rx (yes/no)
    const price = Number((cols[5] || cols[4] || "").replace(/[^\d.]/g, ""));
    const mrp = Number((cols[6] || "").replace(/[^\d.]/g, "")) || price;
    const rxRaw = (cols[8] || "").toLowerCase();
    return {
      name: cols[0] || "",
      genericName: cols[1] || cols[0] || "",
      brand: cols[2] || "Local Pharmacy Stock",
      category: cols[3] || defaultCategory,
      packSize: cols[4] || "1 Strip / Pack",
      price,
      mrp,
      dosageForm: cols[7] || "Tablet",
      rxRequired: rxRaw === "yes" || rxRaw === "true" || rxRaw === "rx" || rxRaw === "1",
    };
  });
}

export function BulkMedicineManager() {
  const [entryMode, setEntryMode] = useState<EntryMode>("csv");
  const [defaultCategory, setDefaultCategory] = useState<string>("Fever & Pain");
  const [bulkText, setBulkText] = useState(
    `Thyronorm 50mcg Tablet, Levothyroxine (50mcg), Abbott, Diabetes Care, Bottle of 120 tablets, 185, 205, Tablet, yes\nEcosprin AV 75 Capsule, Aspirin + Atorvastatin, USV, Heart & BP, Strip of 15 capsules, 54, 62, Capsule, yes\nDigene Mint Tablets, Antacid Chewable, Abbott, Gastric & Digestion, Strip of 15 tablets, 24, 28, Tablet, no`
  );
  const [gridRows, setGridRows] = useState<GridRow[]>(() => [
    createEmptyRow(),
    createEmptyRow(),
    createEmptyRow(),
  ]);

  const [catalogMedicines, setCatalogMedicines] = useState<Medicine[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogSearch, setCatalogSearch] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
    skipped?: Array<{ index: number; name: string; reason: string }>;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadInitialCatalog() {
      try {
        const res = await fetch("/api/medicines", { cache: "no-store" });
        const data = (await res.json()) as { medicines?: Medicine[] };
        if (!cancelled) {
          setCatalogMedicines(Array.isArray(data.medicines) ? data.medicines : []);
        }
      } catch {
        if (!cancelled) {
          setCatalogMedicines([]);
        }
      } finally {
        if (!cancelled) {
          setLoadingCatalog(false);
        }
      }
    }
    loadInitialCatalog();
    return () => {
      cancelled = true;
    };
  }, []);

  const parsedItems = useMemo(() => {
    if (entryMode === "csv") {
      return parseBulkLines(bulkText, defaultCategory);
    }
    return gridRows
      .filter((r) => r.name.trim() || r.price.trim())
      .map((r) => ({
        name: r.name.trim(),
        genericName: r.genericName.trim() || r.name.trim(),
        brand: r.brand.trim() || "Local Pharmacy Stock",
        category: r.category,
        packSize: r.packSize.trim() || "1 Strip / Pack",
        price: Number(r.price),
        mrp: Number(r.mrp) || Number(r.price),
        dosageForm: r.dosageForm,
        rxRequired: r.rxRequired,
      }));
  }, [entryMode, bulkText, defaultCategory, gridRows]);

  const validPreviewCount = parsedItems.filter(
    (m) => m.name.trim() && Number.isFinite(m.price) && m.price > 0
  ).length;

  const handleCsvFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setBulkText(reader.result);
        setEntryMode("csv");
        setFeedback(null);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleDownloadSampleCsv = () => {
    const sample = [
      "Name,Generic Salt,Brand,Category,Pack Size,Price,MRP,Dosage Form,Rx",
      "Thyronorm 50mcg Tablet,Levothyroxine Sodium (50mcg),Abbott,Diabetes Care,Bottle of 120 tablets,185,205,Tablet,yes",
      "Rosuvas 10 Tablet,Rosuvastatin (10mg),Sun Pharma,Heart & BP,Strip of 15 tablets,215,245,Tablet,yes",
      "Cremaffin Plus Syrup,Liquid Paraffin + Milk of Magnesia,Abbott,Gastric & Digestion,Bottle of 225ml,248,280,Syrup,no",
    ].join("\n");

    const blob = new Blob([sample], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "medghar-bulk-medicine-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePublishBulk = async () => {
    if (parsedItems.length === 0) {
      setFeedback({ type: "error", text: "Please enter or upload at least one medicine." });
      return;
    }
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/medicines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ medicines: parsedItems }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "Bulk upload failed." });
        return;
      }

      setCatalogMedicines(Array.isArray(data.medicines) ? data.medicines : []);
      setFeedback({
        type: "success",
        text: `Published ${data.addedCount} medicines to the live store!${
          data.skippedCount > 0 ? ` (${data.skippedCount} skipped)` : ""
        }`,
        skipped: data.skipped,
      });

      if (data.addedCount > 0 && entryMode === "grid") {
        setGridRows([createEmptyRow(), createEmptyRow(), createEmptyRow()]);
      }
    } catch {
      setFeedback({ type: "error", text: "Network error while publishing medicines." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCustom = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/medicines/${id}`, { method: "DELETE" });
      if (res.ok) {
        setCatalogMedicines((prev) => prev.filter((m) => m.id !== id));
      }
    } finally {
      setDeletingId(null);
    }
  };

  const customAddedList = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return catalogMedicines.filter((m) => {
      if (!m.isCustomAdded) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.brand.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
      );
    });
  }, [catalogMedicines, catalogSearch]);

  return (
    <div className="space-y-6">
      {/* Bulk Upload Workspace */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 space-y-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Bulk List Medicines to Store
              </h2>
              <p className="text-xs text-slate-500">
                Upload a CSV file, paste multiple lines at once, or fill multiple rows — published
                medicines appear immediately in search &amp; catalog.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadSampleCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-emerald-600" /> Sample CSV
            </button>
            <label className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 cursor-pointer">
              <Upload className="h-3.5 w-3.5" /> Upload .CSV
              <input
                type="file"
                accept=".csv,text/csv,text/plain"
                onChange={handleCsvFileUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Mode Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => setEntryMode("csv")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                entryMode === "csv"
                  ? "bg-emerald-600 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Paste List / CSV
            </button>
            <button
              type="button"
              onClick={() => setEntryMode("grid")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                entryMode === "grid"
                  ? "bg-emerald-600 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Multi-Row Quick Entry
            </button>
          </div>

          {entryMode === "csv" && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500">Default Category:</span>
              <select
                value={defaultCategory}
                onChange={(e) => setDefaultCategory(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-emerald-500 focus:outline-none"
              >
                {CATEGORIES_NO_ALL.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {entryMode === "csv" ? (
          <div className="space-y-3">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-[11px] text-slate-600 space-y-1">
              <p className="font-bold text-emerald-800">Supported Formats (1 medicine per line):</p>
              <p>
                • Quick 2-column: <code className="text-slate-900 font-semibold">Medicine Name, Price</code> (e.g.{" "}
                <code className="text-emerald-700 font-semibold">Calpol 650, 31</code>)
              </p>
              <p>
                • Quick 3-column: <code className="text-slate-900 font-semibold">Medicine Name, Brand, Price</code>
              </p>
              <p>
                • Full CSV:{" "}
                <code className="text-slate-900 font-semibold">
                  Name, Generic Salt, Brand, Category, Pack Size, Price, MRP, Dosage Form, Rx (yes/no)
                </code>
              </p>
            </div>

            <textarea
              rows={6}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder="Paste your medicine list here..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs sm:text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
          </div>
        ) : (
          <div className="space-y-3">
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full min-w-[780px] text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="p-2.5">Medicine Name *</th>
                    <th className="p-2.5">Brand</th>
                    <th className="p-2.5">Category</th>
                    <th className="p-2.5">Pack Size</th>
                    <th className="p-2.5 w-24">Price (₹) *</th>
                    <th className="p-2.5 w-24">MRP (₹)</th>
                    <th className="p-2.5">Form</th>
                    <th className="p-2.5 text-center">Rx</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {gridRows.map((row, idx) => (
                    <tr key={idx}>
                      <td className="p-2">
                        <input
                          type="text"
                          value={row.name}
                          onChange={(e) =>
                            setGridRows((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, name: e.target.value } : r))
                            )
                          }
                          placeholder="e.g. Dolo 650"
                          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={row.brand}
                          onChange={(e) =>
                            setGridRows((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, brand: e.target.value } : r))
                            )
                          }
                          placeholder="Cipla"
                          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                        />
                      </td>
                      <td className="p-2">
                        <select
                          value={row.category}
                          onChange={(e) =>
                            setGridRows((prev) =>
                              prev.map((r, i) =>
                                i === idx ? { ...r, category: e.target.value } : r
                              )
                            )
                          }
                          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                        >
                          {CATEGORIES_NO_ALL.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={row.packSize}
                          onChange={(e) =>
                            setGridRows((prev) =>
                              prev.map((r, i) =>
                                i === idx ? { ...r, packSize: e.target.value } : r
                              )
                            )
                          }
                          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          min={1}
                          value={row.price}
                          onChange={(e) =>
                            setGridRows((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, price: e.target.value } : r))
                            )
                          }
                          placeholder="35"
                          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          min={1}
                          value={row.mrp}
                          onChange={(e) =>
                            setGridRows((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, mrp: e.target.value } : r))
                            )
                          }
                          placeholder="40"
                          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                        />
                      </td>
                      <td className="p-2">
                        <select
                          value={row.dosageForm}
                          onChange={(e) =>
                            setGridRows((prev) =>
                              prev.map((r, i) =>
                                i === idx
                                  ? { ...r, dosageForm: e.target.value as Medicine["dosageForm"] }
                                  : r
                              )
                            )
                          }
                          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                        >
                          {DOSAGE_FORMS.map((f) => (
                            <option key={f} value={f}>
                              {f}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-2 text-center">
                        <input
                          type="checkbox"
                          checked={row.rxRequired}
                          onChange={(e) =>
                            setGridRows((prev) =>
                              prev.map((r, i) =>
                                i === idx ? { ...r, rxRequired: e.target.checked } : r
                              )
                            )
                          }
                          className="h-4 w-4 accent-emerald-600"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button
              type="button"
              onClick={() =>
                setGridRows((prev) => [
                  ...prev,
                  createEmptyRow(),
                  createEmptyRow(),
                  createEmptyRow(),
                  createEmptyRow(),
                  createEmptyRow(),
                ])
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 text-emerald-600" /> Add 5 More Rows
            </button>
          </div>
        )}

        {/* Live Preview Count & Publish */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="text-xs text-slate-600">
            Ready to publish:{" "}
            <strong className="text-emerald-700 tabular-nums">{validPreviewCount}</strong> valid{" "}
            {validPreviewCount === 1 ? "medicine" : "medicines"}
            {parsedItems.length > validPreviewCount && (
              <span className="ml-2 text-amber-700">
                ({parsedItems.length - validPreviewCount} incomplete rows will be skipped)
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handlePublishBulk}
            disabled={submitting || validPreviewCount === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50 transition cursor-pointer shadow-xs"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Publishing...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" /> Publish {validPreviewCount} Medicines to Store
              </>
            )}
          </button>
        </div>

        {feedback && (
          <div
            className={`rounded-xl border p-3 text-xs space-y-1 ${
              feedback.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-rose-200 bg-rose-50 text-rose-800"
            }`}
          >
            <div className="flex items-center gap-2 font-bold">
              {feedback.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
            {feedback.skipped && feedback.skipped.length > 0 && (
              <ul className="pl-6 list-disc text-[11px] text-amber-800">
                {feedback.skipped.slice(0, 5).map((s, idx) => (
                  <li key={idx}>
                    Row {s.index} ({s.name}): {s.reason}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      {/* Live Custom Added Medicines List */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
              Bulk-Added Store Medicines ({customAddedList.length})
            </h3>
            <p className="text-xs text-slate-500">
              Total active catalog on store: {catalogMedicines.length} medicines
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={catalogSearch}
              onChange={(e) => setCatalogSearch(e.target.value)}
              placeholder="Filter added medicines..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {loadingCatalog ? (
          <p className="text-xs text-slate-500 py-6 text-center">Loading catalog...</p>
        ) : customAddedList.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center rounded-xl border border-dashed border-slate-200">
            No custom bulk medicines added yet. Use the CSV paste or Multi-Row Quick Entry above to
            add your store inventory.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {customAddedList.map((med) => (
              <div
                key={med.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">{med.name}</p>
                    {med.rxRequired && (
                      <span className="rounded bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                        Rx
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 truncate">
                    {med.brand} • {med.packSize}
                  </p>
                  <p className="mt-1 text-xs font-extrabold text-emerald-700 tabular-nums">
                    ₹{med.price}{" "}
                    <span className="text-[11px] font-normal text-slate-500">
                      ({med.category})
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  disabled={deletingId === med.id}
                  onClick={() => handleDeleteCustom(med.id)}
                  aria-label={`Delete ${med.name}`}
                  className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 cursor-pointer shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
