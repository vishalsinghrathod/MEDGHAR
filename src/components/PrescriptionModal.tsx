"use client";

import React, { useEffect } from "react";
import { X, FileImage, ArrowRight, CheckCircle2, ShieldCheck, Clock } from "lucide-react";
import { PrescriptionAttachment } from "@/types/medicine";
import { PrescriptionUploader } from "./PrescriptionUploader";
import { useLanguage } from "./LanguageContext";

interface PrescriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  prescriptions: PrescriptionAttachment[];
  prescriptionNote: string;
  onChangeNote: (value: string) => void;
  onAddPrescriptions: (items: PrescriptionAttachment[]) => void;
  onRemovePrescription: (id: string) => void;
  onProceedToCheckout: () => void;
}

export function PrescriptionModal({
  isOpen,
  onClose,
  prescriptions,
  prescriptionNote,
  onChangeNote,
  onAddPrescriptions,
  onRemovePrescription,
  onProceedToCheckout,
}: PrescriptionModalProps) {
  const { t } = useLanguage();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="rx-modal-title"
    >
      <div
        className="animate-modal-pop w-full sm:max-w-lg max-h-[92dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-white text-slate-900 shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 bg-[#ECF9F5]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 border border-emerald-200 text-emerald-700 font-bold">
              <FileImage className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 id="rx-modal-title" className="text-base font-extrabold text-slate-900 truncate">
                {t.rxModal.title}
              </h3>
              <p className="text-xs text-slate-600 truncate flex items-center gap-1 font-medium mt-0.5">
                <Clock className="h-3.5 w-3.5 text-emerald-600" />
                <span>{t.rxModal.subtitle}</span>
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

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <PrescriptionUploader
            prescriptions={prescriptions}
            onAddPrescriptions={onAddPrescriptions}
            onRemovePrescription={onRemovePrescription}
          />

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              {t.rxModal.notesLabel}
            </label>
            <textarea
              rows={2}
              value={prescriptionNote}
              onChange={(e) => onChangeNote(e.target.value)}
              placeholder={t.rxModal.notesPlaceholder}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div className="rounded-xl bg-[#ECF9F5] border border-emerald-200 p-3.5 text-xs text-slate-700 leading-relaxed space-y-1.5">
            <p className="font-bold text-emerald-800 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" /> {t.rxModal.policyTitle}
            </p>
            <ul className="list-disc list-inside space-y-1 text-slate-600 text-[11px]">
              <li>{t.rxModal.policyBullet1}</li>
              <li><strong>{t.rxModal.policyBullet2}</strong></li>
              <li>{t.rxModal.policyBullet3}</li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 bg-slate-50 px-5 py-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            {prescriptions.length > 0 ? t.rxModal.saveKeepBrowsing : t.rxModal.cancel}
          </button>
          <button
            type="button"
            disabled={prescriptions.length === 0}
            onClick={() => {
              onClose();
              onProceedToCheckout();
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
          >
            {t.rxModal.proceedToOrder} ({prescriptions.length} Rx) <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
