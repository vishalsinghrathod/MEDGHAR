"use client";

import React, { useEffect } from "react";
import { X, ShieldAlert, Pill, CheckCircle2, ShoppingCart, AlertCircle, Building2, FlaskConical } from "lucide-react";
import { Medicine } from "@/types/medicine";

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
      className="animate-fade-in fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="medicine-title"
    >
      <div
        className="animate-modal-pop w-full sm:max-w-xl max-h-[90dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-white text-slate-800 shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 bg-emerald-50/50">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 text-xs">
              {medicine.category}
            </span>
            <span className="rounded-md bg-slate-100 text-slate-600 font-medium px-2 py-0.5 text-xs">
              {medicine.dosageForm}
            </span>
            {medicine.rxRequired && (
              <span className="rounded-md bg-amber-100 text-amber-800 font-bold px-2 py-0.5 text-xs flex items-center gap-1">
                <ShieldAlert className="h-3 w-3" /> Rx Required
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer transition"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          <div>
            <h2 id="medicine-title" className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
              {medicine.name}
            </h2>
            <p className="text-sm font-semibold text-emerald-700 flex items-center gap-1.5 mt-1">
              <FlaskConical className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>Generic Composition: {medicine.genericName}</span>
            </p>
          </div>

          {/* Pricing & Stock Card */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl font-black text-slate-900 tabular-nums">
                  ₹{medicine.price}
                </span>
                {medicine.mrp > medicine.price && (
                  <>
                    <span className="text-sm text-slate-400 line-through tabular-nums">
                      MRP ₹{medicine.mrp}
                    </span>
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">
                      Save {discountPercent}%
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-1">Packaging: {medicine.packSize}</p>
            </div>

            <div className="text-right">
              {medicine.inStock ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> In Stock
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 px-3 py-1 rounded-full">
                  <AlertCircle className="h-3.5 w-3.5 text-rose-600" /> Out of Stock
                </span>
              )}
              <p className="text-[11px] text-slate-500 mt-1 font-medium">Delivered within 12 Hours</p>
            </div>
          </div>

          {/* Schedule / Rx Regulatory Warning */}
          {medicine.rxRequired && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed space-y-1">
              <p className="font-bold flex items-center gap-1.5 text-amber-800">
                <ShieldAlert className="h-4 w-4" /> Prescription Verification Mandated by Law
              </p>
              <p>
                This is a <strong>Schedule Prescription Drug</strong>. Under Drugs and Cosmetics Act regulations,
                a valid doctor&apos;s prescription must be uploaded or presented before dispatch. Our Siliguri registered pharmacist will review it before confirming your order.
              </p>
            </div>
          )}

          {/* Description & Clinical Information */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Product Overview &amp; Indications
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed bg-white p-3.5 rounded-xl border border-slate-100 shadow-2xs">
              {medicine.description}
            </p>
          </div>

          {/* Brand & Manufacturer Info */}
          <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
            <div className="p-3 rounded-xl border border-slate-100 bg-slate-50/70">
              <span className="text-slate-400 block font-medium flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5" /> Manufacturer / Brand
              </span>
              <strong className="text-slate-800 block mt-1 text-sm">{medicine.brand}</strong>
            </div>
            <div className="p-3 rounded-xl border border-slate-100 bg-slate-50/70">
              <span className="text-slate-400 block font-medium flex items-center gap-1">
                <Pill className="h-3.5 w-3.5" /> Dosage Form
              </span>
              <strong className="text-slate-800 block mt-1 text-sm">{medicine.dosageForm}</strong>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-slate-100 bg-slate-50 px-5 py-4 flex items-center justify-between gap-3">
          <div className="text-xs text-slate-500 hidden sm:block">
            <span>Genuine Siliguri stock</span> • <strong>12-Hour Delivery</strong>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-white cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                onAddToCart(medicine);
                onClose();
              }}
              disabled={!medicine.inStock}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold px-6 py-2.5 text-sm shadow-sm transition cursor-pointer"
            >
              <ShoppingCart className="h-4 w-4" />
              {inCartQty > 0 ? `Add Another (Cart: ${inCartQty})` : "Add to Cart"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
