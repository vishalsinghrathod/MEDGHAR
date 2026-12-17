import { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, FileText, Phone, CheckCircle2, Pill } from "lucide-react";
import { MedgharLogo } from "@/components/MedgharLogo";

export const metadata: Metadata = {
  title: "Generic Medicines | MED GHAR Siliguri",
  description:
    "Explore pharmacist-verified generic medicine alternatives for your prescribed medicines at MED GHAR Siliguri.",
};

export default function GenericMedicinesPage() {
  return (
    <div className="min-h-screen bg-[#F6FAF9] text-slate-900 flex flex-col">
      <header className="border-b border-emerald-100 bg-white sticky top-0 z-20">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/">
            <MedgharLogo size="sm" theme="light" hideTaglineOnMobile />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:text-emerald-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Storefront
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl w-full px-4 py-8 space-y-6 flex-1">
        <section className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-teal-50/70 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-extrabold tracking-wider text-emerald-800 uppercase">
              <Pill className="h-3.5 w-3.5" /> Smarter Medicine Choices
            </span>
            <span className="inline-flex items-center rounded-full bg-amber-100 border border-amber-300 px-3 py-1 text-xs font-black text-amber-900">
              Up to 40% Discount on Generic Medicines
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Save More with Generic Medicines
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
            Generic medicines contain the same active pharmaceutical ingredients, strength, and
            quality standards as branded equivalents. Share your prescription or medicine name with
            our Siliguri pharmacist to check generic availability.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="rounded-2xl border border-emerald-100 bg-white p-4 space-y-1">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              <h2 className="text-xs font-extrabold text-slate-900">Same Active Composition</h2>
              <p className="text-[11px] text-slate-600">
                Matched by exact molecule and dosage strength.
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-100 bg-white p-4 space-y-1">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              <h2 className="text-xs font-extrabold text-slate-900">Pharmacist Verified</h2>
              <p className="text-[11px] text-slate-600">
                Checked by a licensed pharmacist before dispensing.
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-100 bg-white p-4 space-y-1">
              <FileText className="h-5 w-5 text-emerald-600" />
              <h2 className="text-xs font-extrabold text-slate-900">Transparent Quotation</h2>
              <p className="text-[11px] text-slate-600">
                You review and approve the final price before dispatch.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/#catalog"
              className="rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white shadow-sm"
            >
              Browse Medicines &amp; Upload Rx →
            </Link>
            <a
              href="https://wa.me/918250170240?text=Hi%20MED%20GHAR%2C%20I%20want%20to%20order%20generic%20medicines."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm transition"
            >
              <Phone className="h-3.5 w-3.5" /> Order Directly on WhatsApp
            </a>
          </div>

          <p className="text-[11px] text-slate-500 pt-2 border-t border-emerald-100">
            Disclaimer: Availability and suitability are subject to pharmacist verification and
            prescription requirements.
          </p>
        </section>
      </main>
    </div>
  );
}
