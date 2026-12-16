"use client";

import React, { useState } from "react";
import { Plus, Trash2, Send, CheckCircle2 } from "lucide-react";
import { OrderRecord, QuotationItem } from "@/types/medicine";

interface AdminQuotationBuilderProps {
  order: OrderRecord;
  onQuotationSaved: (updated: OrderRecord) => void;
}

export function AdminQuotationBuilder({ order, onQuotationSaved }: AdminQuotationBuilderProps) {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<QuotationItem[]>(
    order.quotation?.items?.length
      ? order.quotation.items
      : [{ name: "", brand: "", strength: "", quantity: 1, unitPrice: 0, inStock: true, total: 0 }]
  );
  const [deliveryFee, setDeliveryFee] = useState<number>(order.quotation?.deliveryFee ?? 29);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const subtotal = rows.reduce(
    (sum, r) => sum + (r.inStock ? (Number(r.quantity) || 1) * (Number(r.unitPrice) || 0) : 0),
    0
  );
  const effectiveDelivery = subtotal >= 499 ? 0 : Number(deliveryFee) || 0;
  const grandTotal = subtotal + effectiveDelivery;

  const handleSave = async () => {
    const validRows = rows.filter((r) => r.name.trim());
    if (validRows.length === 0) {
      setError("Add at least 1 medicine name.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${order.orderId}/quotation`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: validRows,
          deliveryFee: effectiveDelivery,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate quotation");
      onQuotationSaved(data.order as OrderRecord);
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save quotation");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-3.5 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-extrabold text-amber-900 flex items-center gap-1.5">
          {order.quotation ? (
            <>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Quotation Sent: ₹{order.quotation.totalAmount}</span>
            </>
          ) : (
            <span>Pharmacist Rx Verification &amp; Quotation</span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg bg-amber-600 hover:bg-amber-700 px-3 py-1 text-[11px] font-bold text-white cursor-pointer"
        >
          {open ? "Close Builder" : order.quotation ? "Edit Quotation" : "Create Quotation"}
        </button>
      </div>

      {open && (
        <div className="space-y-2.5 pt-2 border-t border-amber-200/70">
          {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}

          {rows.map((row, idx) => (
            <div key={idx} className="grid grid-cols-2 sm:grid-cols-6 gap-2 bg-white p-2.5 rounded-xl border border-slate-200">
              <input
                type="text"
                value={row.name}
                onChange={(e) =>
                  setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, name: e.target.value } : r)))
                }
                placeholder="Medicine Name *"
                className="col-span-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                value={row.strength || ""}
                onChange={(e) =>
                  setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, strength: e.target.value } : r)))
                }
                placeholder="Strength (e.g. 500mg)"
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
              />
              <input
                type="number"
                min={1}
                value={row.quantity}
                onChange={(e) =>
                  setRows((prev) =>
                    prev.map((r, i) => (i === idx ? { ...r, quantity: Number(e.target.value) || 1 } : r))
                  )
                }
                placeholder="Qty"
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
              />
              <input
                type="number"
                min={0}
                value={row.unitPrice}
                onChange={(e) =>
                  setRows((prev) =>
                    prev.map((r, i) => (i === idx ? { ...r, unitPrice: Number(e.target.value) || 0 } : r))
                  )
                }
                placeholder="Unit ₹"
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
              />
              <div className="flex items-center justify-between gap-1">
                <label className="flex items-center gap-1 text-[11px] font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={row.inStock}
                    onChange={(e) =>
                      setRows((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, inStock: e.target.checked } : r))
                      )
                    }
                  />
                  Stock
                </label>
                {rows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setRows((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-rose-500 hover:text-rose-700 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() =>
                setRows((prev) => [
                  ...prev,
                  { name: "", brand: "", strength: "", quantity: 1, unitPrice: 0, inStock: true, total: 0 },
                ])
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Add Medicine
            </button>

            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-slate-600">Delivery ₹:</span>
              <input
                type="number"
                min={0}
                disabled={subtotal >= 499}
                value={effectiveDelivery}
                onChange={(e) => setDeliveryFee(Number(e.target.value) || 0)}
                className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold"
              />
              <span className="font-extrabold text-emerald-800">
                Total: ₹{grandTotal} {subtotal >= 499 ? "(Free Delivery)" : ""}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 py-2 text-xs font-bold text-white cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Send className="h-3.5 w-3.5" />
            {saving ? "Generating Quotation..." : `Generate & Send Quotation (₹${grandTotal})`}
          </button>
        </div>
      )}
    </div>
  );
}
