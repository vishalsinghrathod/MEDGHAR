import React from "react";
import Link from "next/link";
import { ArrowLeft, Clock, ShieldCheck, MapPin, CheckCircle2, AlertCircle } from "lucide-react";
import { MedgharLogo } from "@/components/MedgharLogo";
import { DELIVERY_PROMISE, DELIVERY_PROMISE_FULL, SILIGURI_PINCODES } from "@/lib/delivery-config";
import { LanguageSelector } from "@/components/LanguageSelector";

export const metadata = {
  title: "12-Hour Delivery Policy | MED GHAR Siliguri",
  description: "Official delivery terms and SLA policy for MED GHAR medicine delivery in Siliguri, West Bengal.",
};

export default function DeliveryPolicyPage() {
  return (
    <div className="min-h-screen bg-[#F6FAF9] text-slate-800 flex flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-3">
          <MedgharLogo size="sm" theme="light" />
          <div className="flex items-center gap-2.5 shrink-0">
            <LanguageSelector theme="light" />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-emerald-700 whitespace-nowrap"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Storefront
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 space-y-8">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
            <Clock className="h-3.5 w-3.5 text-emerald-600" />
            <span>Strict Service Level Agreement (SLA)</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            MED GHAR 12-Hour Delivery Policy
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {DELIVERY_PROMISE_FULL}
          </p>
        </div>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              1. The 12-Hour Delivery Commitment
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              MED GHAR operates on a strict, single delivery commitment: <strong>DELIVERY WITHIN 12 HOURS</strong>. We do not offer contradictory delivery promises such as 2-hour or next-day guarantees. Every operational workflow—from pharmacist prescription verification to batch picking and doorstep delivery—is calibrated to meet this 12-hour standard.
            </p>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-5">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Clock className="h-5 w-5 text-emerald-600" />
              2. When Does the 12-Hour Clock Start?
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              In accordance with ethical pharmacy practices and Indian drug regulations:
            </p>
            <ul className="list-disc pl-5 text-sm text-slate-600 space-y-1.5 pt-1">
              <li>
                <strong>Prescription-Free (OTC) Orders:</strong> The 12-hour countdown begins the moment the order is confirmed by our Siliguri dispensary.
              </li>
              <li>
                <strong>Prescription-Required (Rx / Schedule H &amp; H1) Orders:</strong> The 12-hour countdown starts <em>strictly after</em> a registered pharmacist reviews and approves your uploaded prescription slip. Orders awaiting prescription verification do not count against the SLA countdown.
              </li>
            </ul>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-5">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-emerald-600" />
              3. Serviceable Siliguri Areas
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Delivery within 12 hours is guaranteed exclusively within active Siliguri pincodes ({SILIGURI_PINCODES.join(", ")}), covering Sevoke Road, Pradhan Nagar, Hakim Para, Matigara, Shivmandir, Khalpara, Dabgram, College Para, Ashrampara, Subhas Pally, and adjacent municipal wards.
            </p>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-5">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              4. Delivery Charges &amp; Free Delivery Threshold
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Orders valued at ₹499 or above receive <strong>FREE 12-Hour Doorstep Delivery</strong>. For orders below ₹499, a nominal local delivery fee of ₹40 is applied at checkout.
            </p>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-5">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-amber-600" />
              5. Weather &amp; Operational Exceptions
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              In case of severe monsoon flooding, civic blockades, or unavailable medicine stock from licensed Siliguri distributors, our team will proactively notify the customer, explain the exception, and provide an updated delivery estimate or unconditional order cancellation.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
