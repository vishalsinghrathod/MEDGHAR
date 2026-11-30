"use client";

import React, { useEffect } from "react";
import { X, FileImage, ArrowRight, CheckCircle2, ShieldCheck, Clock } from "lucide-react";
import { PrescriptionAttachment } from "@/types/medicine";
import { PrescriptionUploader } from "./PrescriptionUploader";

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
      className="animate-fade-in fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="rx-modal-title"
    >
      <div
        className="animate-modal-pop w-full sm:max-w-lg max-h-[92dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[#091A14] text-slate-100 shadow-2xl border border-emerald-500/25 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-emerald-500/20 px-5 py-4 bg-[#0B231B]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold">
              <FileImage className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 id="rx-modal-title" className="text-base font-extrabold text-white truncate">
                Upload Doctor Prescription (Rx)
              </h3>
              <p className="text-xs text-slate-300 truncate flex items-center gap-1 font-medium mt-0.5">
                <Clock className="h-3.5 w-3.5 text-emerald-400" />
                <span>Delivered within 12 Hours in Siliguri after approval</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
            aria-label="Close prescription upload"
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
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Doctor Instructions or Dosage Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={prescriptionNote}
              onChange={(e) => onChangeNote(e.target.value)}
              placeholder="e.g. Please provide for 10 days / call before packing..."
              className="w-full rounded-xl border border-emerald-500/25 bg-[#061510] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
            />
          </div>

          <div className="rounded-xl bg-[#0B241C] border border-emerald-500/30 p-3.5 text-xs text-slate-200 leading-relaxed space-y-1.5">
            <p className="font-bold text-emerald-300 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-400" /> Pharmacist Verification &amp; 12-Hour SLA Policy:
            </p>
            <ul className="list-disc list-inside space-y-1 text-slate-300 text-[11px]">
              <li>Our registered Siliguri pharmacist verifies your doctor&apos;s prescription before dispensing.</li>
              <li><strong>The 12-hour delivery commitment begins immediately upon order confirmation and prescription approval.</strong></li>
              <li>Pay via <strong>Cash on Delivery</strong> or <strong>UPI Dynamic QR</strong> at your doorstep.</li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-emerald-500/20 bg-[#06130F] px-5 py-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-300 hover:bg-white/10 cursor-pointer"
          >
            {prescriptions.length > 0 ? "Save & Keep Browsing" : "Cancel"}
          </button>
          <button
            type="button"
            disabled={prescriptions.length === 0}
            onClick={() => {
              onClose();
              onProceedToCheckout();
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
          >
            Proceed to Order ({prescriptions.length} Rx) <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
