import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Lock, FileCheck } from "lucide-react";
import { MedgharLogo } from "@/components/MedgharLogo";
import { LanguageSelector } from "@/components/LanguageSelector";

export const metadata = {
  title: "Privacy Policy | MED GHAR Siliguri",
  description: "Privacy and health data protection policy for MED GHAR medicine delivery in Siliguri.",
};

export default function PrivacyPolicyPage() {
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
            <Lock className="h-3.5 w-3.5 text-emerald-600" />
            <span>Confidential Health Data Protection</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            Privacy &amp; Data Policy
          </h1>
          <p className="text-sm text-slate-500">
            Last Updated: November 2026 • Compliant with Indian Information Technology Rules &amp; Pharmacy Guidelines.
          </p>
        </div>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6 shadow-xs text-sm text-slate-600 leading-relaxed">
          <div className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">1. Information We Collect</h2>
            <p>
              When placing an order on MED GHAR, we collect customer contact details (name, telephone number, email), doorstep address details (locality, landmark, Siliguri pincode), GPS coordinates (when authorized by user via browser location detection), and medical prescription attachments.
            </p>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-5">
            <h2 className="text-base font-bold text-slate-900">2. Secure Storage of Prescription Files</h2>
            <p>
              Uploaded medical prescription slips (JPG, PNG, PDF) contain sensitive patient health information. They are stored securely with strict access control and are exclusively reviewed by licensed pharmacists and authorized store administrators for order fulfillment. Prescriptions are never indexed publicly or shared with commercial third parties.
            </p>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-5">
            <h2 className="text-base font-bold text-slate-900">3. Use of Geolocation Data</h2>
            <p>
              Your optional GPS location pin is utilized strictly for two operational purposes:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Verifying that your delivery address falls within active Siliguri delivery zones.</li>
              <li>Providing precise turn-by-turn navigation coordinates to our Siliguri delivery riders so your medicines reach you within our 12-hour commitment.</li>
            </ul>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-5">
            <h2 className="text-base font-bold text-slate-900">4. Payment Information Privacy</h2>
            <p>
              MED GHAR does not process or store credit/debit card numbers or bank credentials. Dynamic UPI QR codes use the National Payments Corporation of India (NPCI) standard format, allowing you to pay directly from your chosen UPI app (GPay, PhonePe, Paytm, BHIM) to the store&apos;s verified UPI ID.
            </p>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-5">
            <h2 className="text-base font-bold text-slate-900">5. Contact &amp; Grievance Redressal</h2>
            <p>
              For questions regarding privacy, prescription records, or address removal, contact the MED GHAR team at <strong>admin@medghar.in</strong> or through the direct contact channels in Siliguri.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
