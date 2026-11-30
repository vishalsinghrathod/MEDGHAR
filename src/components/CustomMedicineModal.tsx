"use client";

import React, { useEffect, useState } from "react";
import { Plus, X, FileText, CheckCircle2, Clock } from "lucide-react";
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
    }, 400);
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-med-title"
    >
      <div
        className="animate-modal-pop w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white text-slate-800 shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 bg-emerald-50/60">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 font-bold">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h3 id="custom-med-title" className="text-base font-extrabold text-slate-900">
                Request Unlisted Medicine
              </h3>
              <p className="text-xs text-slate-500 flex items-center gap-1 font-medium mt-0.5">
                <Clock className="h-3 w-3 text-emerald-600" />
                <span>Delivered in Siliguri within 12 Hours</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Medicine Name, Strength &amp; Dosage Form *
            </label>
            <input
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Thyronorm 50mcg, Rosuvas 10, Duolin inhaler..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 shadow-2xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Quantity
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 shadow-2xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Packaging / Note (Optional)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. 1 strip of 10 tablets / 100ml syrup"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 shadow-2xs"
              />
            </div>
          </div>

          <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/80 p-3 text-xs text-slate-700 leading-relaxed">
            Our local Siliguri pharmacist verifies availability immediately and sends quotation details. Pay via <strong>Cash on Delivery</strong> or <strong>UPI Dynamic QR</strong> at your doorstep.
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
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition cursor-pointer"
            >
              {addedToast ? (
                <>
                  <CheckCircle2 className="h-4 w-4" /> Added to Order
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" /> Add to Order
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
