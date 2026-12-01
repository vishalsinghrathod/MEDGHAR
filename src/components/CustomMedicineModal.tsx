"use client";

import React, { useEffect, useState } from "react";
import { Plus, X, FileText, CheckCircle2, Clock } from "lucide-react";
import { CustomMedicineItem } from "@/types/medicine";
import { useLanguage } from "./LanguageContext";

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
  const { t } = useLanguage();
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
      className="animate-fade-in fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-med-title"
    >
      <div
        className="animate-modal-pop w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white text-slate-900 shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 bg-[#ECF9F5]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 border border-emerald-200 text-emerald-700 font-bold">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h3 id="custom-med-title" className="text-base font-extrabold text-slate-900">
                {t.customModal.title}
              </h3>
              <p className="text-xs text-slate-600 flex items-center gap-1 font-medium mt-0.5">
                <Clock className="h-3 w-3 text-emerald-600" />
                <span>{t.customModal.subtitle}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-emerald-100/70 hover:text-slate-900 cursor-pointer"
            aria-label={t.productModal.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              {t.customModal.nameLabel}
            </label>
            <input
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Thyronorm 50mcg, Rosuvas 10, Duolin inhaler..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {t.customModal.quantityLabel}
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {t.customModal.noteLabel}
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={t.customModal.notePlaceholder}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl bg-[#ECF9F5] border border-emerald-200 p-3 text-xs text-slate-700 leading-relaxed">
            {t.customModal.infoBanner}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              {t.customModal.cancel}
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition cursor-pointer"
            >
              {addedToast ? (
                <>
                  <CheckCircle2 className="h-4 w-4" /> {t.customModal.addedToOrder}
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" /> {t.customModal.addToOrder}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
