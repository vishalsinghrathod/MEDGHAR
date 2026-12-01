import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, FileText, CheckCircle2 } from "lucide-react";
import { MedgharLogo } from "@/components/MedgharLogo";
import { LanguageSelector } from "@/components/LanguageSelector";

export const metadata = {
  title: "Terms and Conditions | MED GHAR Siliguri",
  description: "Terms and conditions of use for MED GHAR online medicine ordering in Siliguri, West Bengal.",
};

export default function TermsPage() {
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
            <FileText className="h-3.5 w-3.5 text-emerald-600" />
            <span>Legal Agreement</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            Terms &amp; Conditions
          </h1>
          <p className="text-sm text-slate-500">
            Last Updated: November 2026 • Governed under the Drugs and Cosmetics Act, 1940 and IT Act, 2000.
          </p>
        </div>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6 shadow-xs text-sm text-slate-600 leading-relaxed">
          <div className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">1. Platform Nature &amp; Licensed Dispensing</h2>
            <p>
              MED GHAR (medghar.in) facilitates the online ordering and doorstep delivery of genuine pharmaceutical products in Siliguri, West Bengal. All medicines requiring a valid prescription are dispensed by qualified, registered pharmacists in full compliance with the Drugs and Cosmetics Act, 1940, and the Pharmacy Act, 1948.
            </p>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-5">
            <h2 className="text-base font-bold text-slate-900">2. Prescription Verification Requirement</h2>
            <p>
              Under Indian law, Schedule H, Schedule H1, and Schedule X medications cannot be sold or delivered without a valid, legible prescription issued by a Registered Medical Practitioner (RMP). Orders containing such medicines will only be fulfilled after pharmacist review and approval. MED GHAR reserves the right to reject prescriptions that are illegible, expired, or non-compliant.
            </p>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-5">
            <h2 className="text-base font-bold text-slate-900">3. Accepted Payment Methods</h2>
            <p>
              MED GHAR accepts exactly two payment methods:
            </p>
            <ol className="list-decimal pl-5 space-y-1">
              <li><strong>Cash on Delivery (COD):</strong> Cash is collected by our delivery personnel upon physical handover of the parcel.</li>
              <li><strong>Dynamic UPI QR Code:</strong> Payments made directly to the store&apos;s verified UPI ID via dynamically generated QR codes reflecting the exact order total. UPI orders are verified manually against banking records before status is marked Paid.</li>
            </ol>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-5">
            <h2 className="text-base font-bold text-slate-900">4. Delivery &amp; Operational Territory</h2>
            <p>
              Our services and 12-hour delivery commitment are strictly confined to serviceable areas within Siliguri, West Bengal. We do not ship or courier medicines across interstate borders or outside configured Siliguri wards.
            </p>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-5">
            <h2 className="text-base font-bold text-slate-900">5. Return &amp; Cancellation Policy</h2>
            <p>
              To maintain drug integrity and safety, medicines once dispensed and unsealed cannot be returned except in cases of manufacturer recall, wrong delivery, or package damage at the point of delivery. Cancellations are permitted free of charge before the order is dispatched for local delivery.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
