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
        className="animate-modal-pop w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-[#091A14] text-slate-100 shadow-2xl border border-emerald-500/25 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-emerald-500/20 px-5 py-4 bg-[#0B231B]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h3 id="custom-med-title" className="text-base font-extrabold text-white">
                Request Unlisted Medicine
              </h3>
              <p className="text-xs text-slate-300 flex items-center gap-1 font-medium mt-0.5">
                <Clock className="h-3 w-3 text-emerald-400" />
                <span>Delivered in Siliguri within 12 Hours</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Medicine Name, Strength &amp; Dosage Form *
            </label>
            <input
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Thyronorm 50mcg, Rosuvas 10, Duolin inhaler..."
              className="w-full rounded-xl border border-emerald-500/25 bg-[#061510] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Quantity
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-xl border border-emerald-500/25 bg-[#061510] px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Packaging / Note (Optional)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. 1 strip of 10 tablets / 100ml syrup"
                className="w-full rounded-xl border border-emerald-500/25 bg-[#061510] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl bg-[#0B241C] border border-emerald-500/30 p-3 text-xs text-slate-200 leading-relaxed">
            Our local Siliguri pharmacist verifies availability immediately and sends quotation details. Pay via <strong className="text-white">Cash on Delivery</strong> or <strong className="text-white">UPI Dynamic QR</strong> at your doorstep.
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-400 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition cursor-pointer"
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
