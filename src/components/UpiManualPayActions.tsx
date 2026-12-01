"use client";

import React, { useState } from "react";
import { Check, Copy, Phone, ShieldCheck, QrCode } from "lucide-react";
import { extractMobileFromUpiId, MERCHANT_NAME } from "@/lib/upi-qr";
import { useLanguage } from "./LanguageContext";

interface UpiManualPayActionsProps {
  amount: number;
  merchantUpiId: string;
}

/**
 * Provides NPCI-compliant manual UPI payment controls (1-tap Mobile No. copy,
 * 1-tap UPI ID copy, payee verification name, and clear guidance).
 * Avoids browser `intent://pay` / `upi://pay` deep links which PhonePe & GPay
 * decline with "Your payment is declined for security reasons" for P2P VPAs.
 */
export function UpiManualPayActions({ amount, merchantUpiId }: UpiManualPayActionsProps) {
  const { t } = useLanguage();
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);

  const mobileNumber = extractMobileFromUpiId(merchantUpiId);

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(merchantUpiId);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(mobileNumber);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="w-full min-w-0 flex-1 space-y-2.5 text-xs text-slate-300">
      {/* Payee Mobile Number (1-Tap Copy — Works in PhonePe/GPay To Mobile) */}
      <div className="rounded-xl border border-emerald-500/25 bg-[#09221B] p-2.5 space-y-2 overflow-hidden">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-[11px] font-semibold text-slate-300 flex items-center gap-1">
            <Phone className="h-3 w-3 text-emerald-400 shrink-0" />
            {t.cartDrawer.payViaMobileLabel}
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
            {MERCHANT_NAME}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <code className="rounded-lg bg-[#061510] border border-emerald-500/30 px-2 py-1 text-xs sm:text-sm font-black tracking-wide text-white tabular-nums shrink-0">
            {mobileNumber}
          </code>
          <button
            type="button"
            onClick={handleCopyPhone}
            className="inline-flex items-center justify-center gap-1 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 px-2.5 py-1.5 text-[11px] font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 transition cursor-pointer whitespace-nowrap max-w-full shadow-sm"
          >
            {copiedPhone ? (
              <>
                <Check className="h-3 w-3 shrink-0" /> {t.cartDrawer.copiedMobile}
              </>
            ) : (
              <>
                <Copy className="h-3 w-3 shrink-0" /> {t.cartDrawer.copyMobileNo}
              </>
            )}
          </button>
        </div>
      </div>

      {/* UPI ID (1-Tap Copy — Works in PhonePe/GPay To UPI ID) */}
      <div className="rounded-xl border border-emerald-500/20 bg-[#081A14] p-2.5 flex flex-wrap items-center justify-between gap-2 overflow-hidden">
        <div className="min-w-0 flex-1">
          <span className="block text-[10px] font-semibold text-slate-400">
            {t.cartDrawer.merchantUpiId}
          </span>
          <code className="block truncate font-bold text-emerald-300 text-xs mt-0.5">
            {merchantUpiId}
          </code>
        </div>
        <button
          type="button"
          onClick={handleCopyUpi}
          className="inline-flex items-center justify-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1.5 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/25 transition cursor-pointer whitespace-nowrap shrink-0"
        >
          {copiedUpi ? (
            <>
              <Check className="h-3 w-3 shrink-0" /> {t.cartDrawer.copied}
            </>
          ) : (
            <>
              <Copy className="h-3 w-3 shrink-0" /> {t.cartDrawer.copyUpiId}
            </>
          )}
        </button>
      </div>

      {/* Zero-Decline Instructions */}
      <div className="rounded-xl border border-emerald-500/20 bg-[#061A14] p-2.5 text-[11px] leading-relaxed text-slate-300 space-y-1">
        <p className="font-bold text-emerald-300 flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
          <span>
            {t.cartDrawer.paySafeTitle} (₹{amount.toFixed(0)})
          </span>
        </p>
        <p className="text-slate-300/90 flex items-start gap-1.5">
          <QrCode className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
          <span>{t.cartDrawer.paySafeBody}</span>
        </p>
      </div>
    </div>
  );
}
