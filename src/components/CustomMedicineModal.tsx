"use client";

import React, { useEffect, useState } from "react";
import { Plus, X, FileText, CheckCircle2 } from "lucide-react";
import { CustomMedicineItem } from "@/types/medicine";

interface CustomMedicineModalProps {
  isOpen: boolean;
  initialName?: string;
  onClose: () => void;
  onAddCustomMedicine: (item: CustomMedicineItem) => void;
}

export function CustomMedicineModal({
  isOpen,
  initialName = "",
  onClose,
  onAddCustomMedicine,
}: CustomMedicineModalProps) {
  const [name, setName] = useState(initialName);
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState("");
  const [addedToast, setAddedToast] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddCustomMedicine({
      name: name.trim(),
      quantity: Math.max(1, quantity),
      note: note.trim() || undefined,
    });
    setAddedToast(true);
    setTimeout(() => {
      onClose();
    }, 450);
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-med-title"
    >
      <div
        className="animate-modal-pop w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white shadow-2xl border border-teal-950/10 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 bg-gradient-to-r from-emerald-50/90 to-teal-50/60">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0B6E58] to-[#064E3B] text-white shadow-xs">
              <FileText className="h-4 w-4" />
            </div>
            <div>
              <h3 id="custom-med-title" className="text-base font-bold text-slate-900">
                Request Any Medicine
              </h3>
              <p className="text-xs text-slate-600">
                Available in Siliguri with 1-day doorstep delivery
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-white hover:text-slate-700 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Medicine Name &amp; Strength *
            </label>
            <input
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Thyronorm 50mcg, Rosuvas 10, Nebulizer..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B6E58] focus:bg-white focus:outline-none focus:ring-3 focus:ring-emerald-500/15"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Quantity
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-sm text-slate-900 focus:border-[#0B6E58] focus:bg-white focus:outline-none focus:ring-3 focus:ring-emerald-500/15"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Pack / Doctor Note (Optional)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g., 1 strip / 100ml bottle"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B6E58] focus:bg-white focus:outline-none focus:ring-3 focus:ring-emerald-500/15"
              />
            </div>
          </div>

          <div className="rounded-xl bg-emerald-50/60 border border-emerald-200/70 p-3 text-xs text-slate-700 leading-relaxed">
            Our pharmacist checks stock immediately upon order and sends a confirmation alert via
            WhatsApp &amp; Email. Pay only on delivery.
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0B6E58] to-[#065F46] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-[#085846] hover:to-[#064E3B] transition cursor-pointer"
            >
              {addedToast ? (
                <>
                  <CheckCircle2 className="h-4 w-4" /> Added to Cart
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" /> Add Medicine to Order
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
