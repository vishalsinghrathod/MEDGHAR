"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, FileText, CheckCircle2 } from "lucide-react";
import { MedgharLogo } from "@/components/MedgharLogo";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useLanguage } from "@/components/LanguageContext";

const TERMS_CONTENT = {
  en: {
    back: "Back to Storefront",
    title: "Terms & Conditions",
    updated: "Last Updated: March 2026 • Siliguri, West Bengal",
    s1Title: "1. Service Scope & Pharmacy Compliance",
    s1Body:
      "MED GHAR is a local medicine ordering and 1-hour doorstep delivery service operating exclusively within Siliguri (West Bengal) serviceable pincodes (734001 – 734015). All medicines are dispensed by licensed partner pharmacies in compliance with the Drugs and Cosmetics Act, 1940.",
    s2Title: "2. Prescription (Rx) Medicines",
    s2Body:
      "Orders containing Schedule H / H1 or Rx-marked medicines require a valid doctor's prescription uploaded during checkout or verified by our registered pharmacist before dispatch.",
    s3Title: "3. Pricing, Payments & Cancellations",
    s3Body:
      "Prices include applicable GST. Payments can be made via Cash on Delivery (COD) or UPI QR Code. Orders may be cancelled by the pharmacy if a medicine is out of stock or if a valid prescription is not provided.",
    footer: "Questions? Contact us at rajsinghrathod95@gmail.com",
  },
  hi: {
    back: "स्टोरफ्रंट पर वापस जाएं",
    title: "नियम और शर्तें (Terms & Conditions)",
    updated: "अंतिम अपडेट: मार्च 2026 • सिलीगुड़ी, पश्चिम बंगाल",
    s1Title: "1. सेवा क्षेत्र और फार्मेसी नियम",
    s1Body:
      "MED GHAR सिलीगुड़ी (पश्चिम बंगाल) के सेवा योग्य पिनकोड (734001 – 734015) में 1 घंटे की डोरस्टेप डिलीवरी सेवा प्रदान करता है। सभी दवाइयाँ लाइसेंस प्राप्त पार्टनर फार्मेसियों द्वारा वितरित की जाती हैं।",
    s2Title: "2. प्रिस्क्रिप्शन (Rx) दवाइयाँ",
    s2Body:
      "Rx या Schedule H/H1 दवाइयों के ऑर्डर के लिए डॉक्टर का वैध पर्चा (Prescription) अपलोड करना अनिवार्य है। डिस्पैच से पहले हमारे रजिस्टर्ड फार्मासिस्ट द्वारा पर्चे की जांच की जाती है।",
    s3Title: "3. कीमत, भुगतान और रद्दीकरण (Cancellation)",
    s3Body:
      "सभी कीमतों में GST शामिल है। आप Cash on Delivery (COD) या UPI QR Code से भुगतान कर सकते हैं। यदि कोई दवाई उपलब्ध नहीं है या वैध पर्चा नहीं दिया गया है, तो ऑर्डर रद्द किया जा सकता है।",
    footer: "किसी भी प्रश्न के लिए संपर्क करें: rajsinghrathod95@gmail.com",
  },
  bn: {
    back: "স্টোরে ফিরে যান",
    title: "শর্তাবলী (Terms & Conditions)",
    updated: "সর্বশেষ আপডেট: মার্চ ২০২৬ • শিলিগুড়ি, পশ্চিমবঙ্গ",
    s1Title: "১. পরিষেবা এলাকা ও ফার্মেসি নিয়ম",
    s1Body:
      "MED GHAR শিলিগুড়ির (৭৩৪০০১ – ৭৩৪০১৫) নির্ধারিত পিনকোডগুলিতে ১ ঘণ্টার মধ্যে ওষুধ হোম ডেলিভারি দেয়। সমস্ত ওষুধ লাইসেন্সপ্রাপ্ত পার্টনার ফার্মেসি থেকে সরবরাহ করা হয়।",
    s2Title: "২. প্রেসক্রিপশন (Rx) ওষুধ",
    s2Body:
      "Rx চিহ্নিত ওষুধের অর্ডারের জন্য বৈধ ডাক্তারের প্রেসক্রিপশন আপলোড করা বাধ্যতামূলক। ডিসপ্যাচের আগে আমাদের ফার্মাসিস্ট প্রেসক্রিপশন যাচাই করেন।",
    s3Title: "৩. মূল্য, পেমেন্ট ও বাতিলকরণ",
    s3Body:
      "সমস্ত দামে GST অন্তর্ভুক্ত। Cash on Delivery (COD) অথবা UPI QR Code-এর মাধ্যমে পেমেন্ট করা যাবে। ওষুধ স্টকে না থাকলে বা বৈধ প্রেসক্রিপশন না দিলে অর্ডার বাতিল হতে পারে।",
    footer: "যোগাযোগ: rajsinghrathod95@gmail.com",
  },
  ne: {
    back: "स्टोरमा फर्कनुहोस्",
    title: "नियम र सर्तहरू (Terms & Conditions)",
    updated: "अन्तिम अपडेट: मार्च २०२६ • सिलिगुडी, पश्चिम बंगाल",
    s1Title: "१. सेवा क्षेत्र र फार्मेसी नियम",
    s1Body:
      "MED GHAR ले सिलिगुडी (७३४००१ – ७३४०१५) भित्र १ घण्टामा औषधि डेलिभरी सेवा प्रदान गर्दछ। सबै औषधिहरू इजाजतपत्र प्राप्त फार्मेसीबाट पठाइन्छ।",
    s2Title: "२. प्रिस्क्रिप्शन (Rx) औषधिहरू",
    s2Body:
      "Rx औषधि अर्डर गर्न डाक्टरको मान्य पर्चा (Prescription) अपलोड गर्नुपर्छ। पठाउनु अघि फार्मासिस्टले पर्चा जाँच गर्नुहुन्छ।",
    s3Title: "३. मूल्य, भुक्तानी र रद्द गर्ने नियम",
    s3Body:
      "सबै मूल्यमा GST समावेश छ। Cash on Delivery (COD) वा UPI QR मार्फत भुक्तानी गर्न सकिन्छ। औषधि उपलब्ध नभएमा अर्डर रद्द हुन सक्छ।",
    footer: "सम्पर्क: rajsinghrathod95@gmail.com",
  },
};

export default function TermsClient() {
  const { language } = useLanguage();
  const c = TERMS_CONTENT[language] || TERMS_CONTENT.en;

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
              <ArrowLeft className="h-4 w-4" /> {c.back}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl w-full px-4 py-8 space-y-6 flex-1">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
              <FileText className="h-6 w-6 text-emerald-600" /> {c.title}
            </h1>
            <p className="text-xs text-slate-500 mt-1">{c.updated}</p>
          </div>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" /> {c.s1Title}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{c.s1Body}</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" /> {c.s2Title}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{c.s2Body}</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" /> {c.s3Title}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{c.s3Body}</p>
          </section>

          <p className="text-xs text-slate-500 pt-4 border-t border-slate-100">{c.footer}</p>
        </div>
      </main>
    </div>
  );
}
