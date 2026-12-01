"use client";

import React, { useEffect } from "react";
import { X, ShieldAlert, Pill, CheckCircle2, ShoppingCart, AlertCircle, Building2, FlaskConical } from "lucide-react";
import { Medicine } from "@/types/medicine";
import { useLanguage } from "./LanguageContext";

interface ProductDetailModalProps {
  medicine: Medicine | null;
  onClose: () => void;
  onAddToCart: (medicine: Medicine) => void;
  inCartQty: number;
}

export function ProductDetailModal({
  medicine,
  onClose,
  onAddToCart,
  inCartQty,
}: ProductDetailModalProps) {
  const { t } = useLanguage();

  useEffect(() => {
    if (!medicine) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [medicine, onClose]);

  if (!medicine) return null;

  const discountPercent =
    medicine.mrp > medicine.price
      ? Math.round(((medicine.mrp - medicine.price) / medicine.mrp) * 100)
      : 0;

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="medicine-title"
    >
      <div
        className="animate-modal-pop w-full sm:max-w-xl max-h-[90dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[#091A14] text-slate-100 shadow-2xl border border-emerald-500/30 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-emerald-500/20 px-5 py-4 bg-[#0B231B]">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-bold px-2.5 py-0.5 text-xs">
              {medicine.category}
            </span>
            <span className="rounded-md bg-white/10 text-slate-300 font-medium px-2 py-0.5 text-xs">
              {medicine.dosageForm}
            </span>
            {medicine.rxRequired && (
              <span className="rounded-md bg-amber-400/20 border border-amber-400/30 text-amber-300 font-bold px-2 py-0.5 text-xs flex items-center gap-1">
                <ShieldAlert className="h-3 w-3" /> {t.catalog.rxRequired}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer transition"
            aria-label={t.productModal.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content — Medicine name & clinical details remain strictly in English */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          <div>
            <h2 id="medicine-title" className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
              {medicine.name}
            </h2>
            <p className="text-sm font-semibold text-emerald-400 flex items-center gap-1.5 mt-1">
              <FlaskConical className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>{t.productModal.genericComposition} {medicine.genericName}</span>
            </p>
          </div>

          {/* Pricing & Stock Card */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-[#061410] border border-emerald-500/20">
            <div>
              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl font-black text-white tabular-nums">
                  ₹{medicine.price}
                </span>
                {medicine.mrp > medicine.price && (
                  <>
                    <span className="text-sm text-slate-500 line-through tabular-nums">
                      {t.productModal.mrp} ₹{medicine.mrp}
                    </span>
                    <span className="text-xs font-bold text-emerald-300 bg-emerald-500/20 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                      {t.productModal.save} {discountPercent}%
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-1">{t.productModal.packaging} {medicine.packSize}</p>
            </div>

            <div className="text-right">
              {medicine.inStock ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 bg-emerald-500/20 border border-emerald-500/30 px-3 py-1 rounded-full">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> {t.productModal.inStock}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-300 bg-rose-500/20 border border-rose-500/30 px-3 py-1 rounded-full">
                  <AlertCircle className="h-3.5 w-3.5 text-rose-400" /> {t.productModal.outOfStock}
                </span>
              )}
              <p className="text-[11px] text-slate-400 mt-1 font-medium">{t.productModal.delivered12Hours}</p>
            </div>
          </div>

          {/* Schedule / Rx Regulatory Warning */}
          {medicine.rxRequired && (
            <div className="p-3.5 rounded-xl bg-amber-400/10 border border-amber-400/30 text-amber-200 text-xs leading-relaxed space-y-1">
              <p className="font-bold flex items-center gap-1.5 text-amber-300">
                <ShieldAlert className="h-4 w-4" /> {t.productModal.rxLawTitle}
              </p>
              <p>{t.productModal.rxLawBody}</p>
            </div>
          )}

          {/* Description & Clinical Information (always in English) */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {t.productModal.overviewTitle}
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed bg-[#071712] p-3.5 rounded-xl border border-white/5 shadow-inner">
              {medicine.description}
            </p>
          </div>

          {/* Brand & Manufacturer Info (values stay in English) */}
          <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
            <div className="p-3 rounded-xl border border-emerald-500/15 bg-[#071611]">
              <span className="text-slate-400 block font-medium flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5 text-emerald-400" /> {t.productModal.manufacturerBrand}
              </span>
              <strong className="text-white block mt-1 text-sm">{medicine.brand}</strong>
            </div>
            <div className="p-3 rounded-xl border border-emerald-500/15 bg-[#071611]">
              <span className="text-slate-400 block font-medium flex items-center gap-1">
                <Pill className="h-3.5 w-3.5 text-emerald-400" /> {t.productModal.dosageForm}
              </span>
              <strong className="text-white block mt-1 text-sm">{medicine.dosageForm}</strong>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-emerald-500/20 bg-[#061410] px-5 py-4 flex items-center justify-between gap-3">
          <div className="text-xs text-slate-400 hidden sm:block">
            <span>{t.productModal.genuineStock}</span> • <strong>{t.nav.hoursBadge}</strong>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-white/15 text-slate-300 text-sm font-semibold hover:bg-white/10 cursor-pointer whitespace-nowrap shrink-0"
            >
              {t.productModal.close}
            </button>
            <button
              type="button"
              onClick={() => {
                onAddToCart(medicine);
                onClose();
              }}
              disabled={!medicine.inStock}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:opacity-50 text-slate-950 font-bold px-5 py-2.5 text-sm shadow-lg shadow-emerald-500/30 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShoppingCart className="h-4 w-4 shrink-0" />
              {inCartQty > 0 ? `${t.productModal.addAnother} (${t.nav.cart}: ${inCartQty})` : t.productModal.addToCart}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
