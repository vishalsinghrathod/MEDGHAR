"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Lock, FileCheck } from "lucide-react";
import { MedgharLogo } from "@/components/MedgharLogo";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useLanguage } from "@/components/LanguageContext";

const PRIVACY_CONTENT = {
  en: {
    back: "Back to Storefront",
    title: "Privacy Policy",
    updated: "Last Updated: March 2026 • Siliguri, West Bengal",
    s1Title: "1. Information We Collect",
    s1Body:
      "We collect your name, phone number, delivery address, optional GPS coordinates, and uploaded medical prescriptions solely to fulfill your medicine orders within Siliguri.",
    s2Title: "2. Prescription & Health Data Security",
    s2Body:
      "Your uploaded prescriptions are confidential and are accessed only by our registered pharmacist and authorized partner pharmacy for verification and dispensing.",
    s3Title: "3. Data Sharing",
    s3Body:
      "We never sell or rent your personal or health information. Your phone number and delivery address are shared only with the assigned MED GHAR delivery rider to complete your doorstep delivery.",
    footer: "Privacy inquiries: rajsinghrathod95@gmail.com",
  },
  hi: {
    back: "स्टोरफ्रंट पर वापस जाएं",
    title: "गोपनीयता नीति (Privacy Policy)",
    updated: "अंतिम अपडेट: मार्च 2026 • सिलीगुड़ी, पश्चिम बंगाल",
    s1Title: "1. हम कौन सी जानकारी एकत्र करते हैं",
    s1Body:
      "हम आपका नाम, मोबाइल नंबर, डिलीवरी पता, वैकल्पिक GPS लोकेशन और अपलोड किया गया डॉक्टर का पर्चा केवल सिलीगुड़ी में आपकी दवाई डिलीवर करने के लिए एकत्र करते हैं।",
    s2Title: "2. प्रिस्क्रिप्शन और स्वास्थ्य डेटा की सुरक्षा",
    s2Body:
      "आपका अपलोड किया गया पर्चा पूरी तरह गोपनीय रहता है और इसे केवल हमारे रजिस्टर्ड फार्मासिस्ट और पार्टनर मेडिकल शॉप द्वारा जांच के लिए देखा जाता है।",
    s3Title: "3. डेटा साझाकरण (Data Sharing)",
    s3Body:
      "हम आपका व्यक्तिगत या स्वास्थ्य डेटा कभी किसी को बेचते नहीं हैं। आपका नंबर और पता केवल डिलीवरी राइडर के साथ ऑर्डर पहुंचाने के लिए साझा किया जाता है।",
    footer: "गोपनीयता संबंधी प्रश्न: rajsinghrathod95@gmail.com",
  },
  bn: {
    back: "স্টোরে ফিরে যান",
    title: "গোপনীয়তা নীতি (Privacy Policy)",
    updated: "সর্বশেষ আপডেট: মার্চ ২০২৬ • শিলিগুড়ি, পশ্চিমবঙ্গ",
    s1Title: "১. আমরা কী তথ্য সংগ্রহ করি",
    s1Body:
      "শিলিগুড়িতে আপনার ওষুধ ডেলিভারি করার জন্য আমরা আপনার নাম, ফোন নম্বর, ঠিকানা, GPS লোকেশন এবং আপলোড করা প্রেসক্রিপশন সংগ্রহ করি।",
    s2Title: "২. প্রেসক্রিপশন ও স্বাস্থ্য তথ্যের সুরক্ষা",
    s2Body:
      "আপনার আপলোড করা প্রেসক্রিপশন সম্পূর্ণ গোপনীয় থাকে এবং শুধুমাত্র আমাদের ফার্মাসিস্ট ও পার্টনার ফার্মেসি যাচাইয়ের জন্য ব্যবহার করে।",
    s3Title: "৩. তথ্য শেয়ারিং",
    s3Body:
      "আমরা আপনার ব্যক্তিগত তথ্য কখনো বিক্রি করি না। শুধুমাত্র ডেলিভারি সম্পূর্ণ করার জন্য রাইডারের সাথে আপনার ঠিকানা ও ফোন নম্বর শেয়ার করা হয়।",
    footer: "যোগাযোগ: rajsinghrathod95@gmail.com",
  },
  ne: {
    back: "स्टोरमा फर्कनुहोस्",
    title: "गोपनीयता नीति (Privacy Policy)",
    updated: "अन्तिम अपडेट: मार्च २०२६ • सिलिगुडी, पश्चिम बंगाल",
    s1Title: "१. हामीले संकलन गर्ने जानकारी",
    s1Body:
      "सिलिगुडीमा तपाईंको औषधि डेलिभरी गर्न हामी तपाईंको नाम, फोन नम्बर, ठेगाना, GPS लोकेसन र अपलोड गरिएको पर्चा संकलन गर्छौं।",
    s2Title: "२. पर्चा र स्वास्थ्य डेटाको सुरक्षा",
    s2Body:
      "तपाईंको अपलोड गरिएको पर्चा गोप्य रहन्छ र केवल फार्मासिस्ट र पार्टनर फार्मेसीले जाँचको लागि प्रयोग गर्छन्।",
    s3Title: "३. डेटा साझेदारी",
    s3Body:
      "हामी तपाईंको व्यक्तिगत डेटा कहिल्यै बेच्दैनौं। डेलिभरी पूरा गर्नको लागि मात्र राइडरसँग ठेगाना र फोन नम्बर साझा गरिन्छ।",
    footer: "सम्पर्क: rajsinghrathod95@gmail.com",
  },
};

export default function PrivacyClient() {
  const { language } = useLanguage();
  const c = PRIVACY_CONTENT[language] || PRIVACY_CONTENT.en;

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
              <Lock className="h-6 w-6 text-emerald-600" /> {c.title}
            </h1>
            <p className="text-xs text-slate-500 mt-1">{c.updated}</p>
          </div>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
              <FileCheck className="h-4 w-4 text-emerald-600" /> {c.s1Title}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{c.s1Body}</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" /> {c.s2Title}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{c.s2Body}</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
              <Lock className="h-4 w-4 text-emerald-600" /> {c.s3Title}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{c.s3Body}</p>
          </section>

          <p className="text-xs text-slate-500 pt-4 border-t border-slate-100">{c.footer}</p>
        </div>
      </main>
    </div>
  );
}
