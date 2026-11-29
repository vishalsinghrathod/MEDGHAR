"use client";

import React, { useEffect } from "react";
import { X, FileImage, ArrowRight, CheckCircle2 } from "lucide-react";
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
      className="animate-fade-in fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="rx-modal-title"
    >
      <div
        className="animate-modal-pop w-full sm:max-w-lg max-h-[92dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[#0D1916] text-slate-100 shadow-2xl border border-emerald-500/20 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 bg-gradient-to-r from-emerald-950/80 to-[#0D1916]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300">
              <FileImage className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <h3 id="rx-modal-title" className="text-base font-bold text-white truncate">
                Upload Doctor Prescription (Rx)
              </h3>
              <p className="text-xs text-slate-400 truncate">
                Send prescription photo or PDF — we pack &amp; deliver in 1 day
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
            aria-label="Close prescription upload"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <PrescriptionUploader
            prescriptions={prescriptions}
            onAddPrescriptions={onAddPrescriptions}
            onRemovePrescription={onRemovePrescription}
          />

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Instructions for Pharmacist (Optional)
            </label>
            <textarea
              rows={2}
              value={prescriptionNote}
              onChange={(e) => onChangeNote(e.target.value)}
              placeholder="e.g., Give all medicines for 5 days, or call me before billing..."
              className="w-full rounded-xl border border-white/15 bg-[#081210] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-3 focus:ring-emerald-500/20"
            />
          </div>

          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-3 text-xs text-slate-300 leading-relaxed space-y-1">
            <p className="font-bold text-emerald-300 flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5" /> How Prescription Orders Work:
            </p>
            <p>
              1. Upload your doctor&apos;s parchi/prescription photo or PDF.
              <br />
              2. Enter your Siliguri delivery address &amp; confirm order.
              <br />
              3. Our licensed pharmacist verifies dosages, confirms total on WhatsApp, and delivers within 24 hours.
            </p>
          </div>
        </div>

        <div className="border-t border-white/10 bg-[#081210] px-5 py-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10 cursor-pointer"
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
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-sm hover:from-emerald-400 hover:to-teal-500 disabled:opacity-45 disabled:cursor-not-allowed transition cursor-pointer"
          >
            Proceed to Order ({prescriptions.length} Rx) <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
