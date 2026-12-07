"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Truck, Clock, ShieldCheck, MapPin } from "lucide-react";
import { MedgharLogo } from "@/components/MedgharLogo";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useLanguage } from "@/components/LanguageContext";

const DELIVERY_CONTENT = {
  en: {
    back: "Back to Storefront",
    title: "1-Hour Delivery Policy",
    updated: "Last Updated: March 2026 • Siliguri, West Bengal",
    s1Title: "1. 1-Hour Express Delivery Promise",
    s1Body:
      "MED GHAR delivers medicines within 1 hour across serviceable Siliguri pincodes (734001 – 734015) once your order is confirmed by our partner pharmacy (and prescription verified for Rx items). Orders placed at or after 8:00 PM are delivered by 12:00 PM the next day.",
    s2Title: "2. Serviceable Areas & Delivery Fee",
    s2Body:
      "We currently serve Siliguri Municipal Corporation areas, Matigara, Bagdogra, Shivmandir, Salugara, and NJP. Free delivery is available on orders above ₹499; a nominal ₹29 delivery fee applies below ₹499.",
    s3Title: "3. Order Tracking & Doorstep Handover",
    s3Body:
      "You can track your live order status on our Track Order page. For Cash on Delivery (COD) orders, please pay the exact order total to the MED GHAR delivery rider upon receiving your sealed medicine packet.",
    footer: "Delivery support: rajsinghrathod95@gmail.com",
  },
  hi: {
    back: "स्टोरफ्रंट पर वापस जाएं",
    title: "1-घंटे डिलीवरी नीति (Delivery Policy)",
    updated: "अंतिम अपडेट: मार्च 2026 • सिलीगुड़ी, पश्चिम बंगाल",
    s1Title: "1. 1-घंटे एक्सप्रेस डिलीवरी वादा",
    s1Body:
      "MED GHAR सिलीगुड़ी के सेवा योग्य पिनकोड (734001 – 734015) में पार्टनर फार्मेसी द्वारा ऑर्डर कन्फर्म होने के बाद 1 घंटे के भीतर दवाइयाँ डिलीवर करता है। रात 8:00 बजे या उसके बाद किए गए ऑर्डर अगले दिन दोपहर 12:00 बजे तक डिलीवर किए जाते हैं।",
    s2Title: "2. सेवा क्षेत्र और डिलीवरी शुल्क",
    s2Body:
      "हम सिलीगुड़ी, माटीगाड़ा, बागडोगरा, शिवमंदिर, सालुगाड़ा और NJP क्षेत्रों में सेवा देते हैं। ₹499 से अधिक के ऑर्डर पर डिलीवरी बिल्कुल मुफ्त है; ₹499 से कम पर ₹29 शुल्क लागू होता है।",
    s3Title: "3. ऑर्डर ट्रैकिंग और डिलीवरी",
    s3Body:
      "आप Track Order पेज पर अपने ऑर्डर की लाइव स्थिति देख सकते हैं। Cash on Delivery (COD) ऑर्डर के लिए, कृपया सील पैकेट प्राप्त करते समय राइडर को ऑर्डर की राशि का भुगतान करें।",
    footer: "सहायता: rajsinghrathod95@gmail.com",
  },
  bn: {
    back: "স্টোরে ফিরে যান",
    title: "১-ঘণ্টা ডেলিভারি নীতি (Delivery Policy)",
    updated: "সর্বশেষ আপডেট: মার্চ ২০২৬ • শিলিগুড়ি, পশ্চিমবঙ্গ",
    s1Title: "১. ১-ঘণ্টা এক্সপ্রেস ডেলিভারি প্রতিশ্রুতি",
    s1Body:
      "MED GHAR শিলিগুড়ির নির্ধারিত পিনকোডগুলিতে (৭৩৪০০১ – ৭৩৪০১৫) পার্টনার ফার্মেসি দ্বারা অর্ডার নিশ্চিত হওয়ার পর ১ ঘণ্টার মধ্যে ওষুধ ডেলিভারি করে। রাত ৮:০০টা বা তার পরে করা অর্ডার পরদিন দুপুর ১২:০০টার মধ্যে ডেলিভারি করা হয়।",
    s2Title: "২. পরিষেবা এলাকা ও ডেলিভারি চার্জ",
    s2Body:
      "আমরা শিলিগুড়ি, মাটিগাড়া, বাগডোগরা, শিবমন্দির, শালুগাড়া এবং NJP এলাকায় পরিষেবা দিই। ₹৪৯৯-এর বেশি অর্ডারে ডেলিভারি ফ্রি; ₹৪৯৯-এর কম অর্ডারে ₹২৯ চার্জ প্রযোজ্য।",
    s3Title: "৩. অর্ডার ট্র্যাকিং ও হ্যান্ডওভার",
    s3Body:
      "আপনি Track Order পেজে আপনার অর্ডারের লাইভ অবস্থা দেখতে পারেন। Cash on Delivery (COD) অর্ডারের ক্ষেত্রে, ওষুধের প্যাকেট হাতে পেয়ে রাইডারকে পেমেন্ট করুন।",
    footer: "সহায়তা: rajsinghrathod95@gmail.com",
  },
  ne: {
    back: "स्टोरमा फर्कनुहोस्",
    title: "१-घण्टा डेलिभरी नीति (Delivery Policy)",
    updated: "अन्तिम अपडेट: मार्च २०२६ • सिलिगुडी, पश्चिम बंगाल",
    s1Title: "१. १-घण्टा एक्सप्रेस डेलिभरी प्रतिबद्धता",
    s1Body:
      "MED GHAR ले सिलिगुडीका सेवा योग्य पिनकोडहरूमा (७३४००१ – ७३४०१५) पार्टनर फार्मेसीले अर्डर पुष्टि गरेपछि १ घण्टा भित्र औषधि डेलिभरी गर्दछ। राति ८:०० बजे वा सोभन्दा पछि गरिएका अर्डरहरू भोलिपल्ट दिउँसो १२:०० बजेसम्म डेलिभरी गरिन्छ।",
    s2Title: "२. सेवा क्षेत्र र डेलिभरी शुल्क",
    s2Body:
      "हामी सिलिगुडी, माटिगाडा, बागडोगरा, शिवमन्दिर, सालुगाडा र NJP क्षेत्रमा सेवा दिन्छौं। ₹४९९ भन्दा माथिको अर्डरमा डेलिभरी निःशुल्क छ; ₹४९९ भन्दा कममा ₹२९ शुल्क लाग्नेछ।",
    s3Title: "३. अर्डर ट्र्याकिङ र डेलिभरी",
    s3Body:
      "तपाईंले Track Order पेजमा आफ्नो अर्डरको लाइभ स्थिति हेर्न सक्नुहुन्छ। Cash on Delivery (COD) अर्डरको लागि प्याकेट प्राप्त गर्दा राइडरलाई रकम भुक्तानी गर्नुहोस्।",
    footer: "सहयोग: rajsinghrathod95@gmail.com",
  },
};

export default function DeliveryPolicyClient() {
  const { language } = useLanguage();
  const c = DELIVERY_CONTENT[language] || DELIVERY_CONTENT.en;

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
              <Truck className="h-6 w-6 text-emerald-600" /> {c.title}
            </h1>
            <p className="text-xs text-slate-500 mt-1">{c.updated}</p>
          </div>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-emerald-600" /> {c.s1Title}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{c.s1Body}</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-emerald-600" /> {c.s2Title}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{c.s2Body}</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" /> {c.s3Title}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{c.s3Body}</p>
          </section>

          <p className="text-xs text-slate-500 pt-4 border-t border-slate-100">{c.footer}</p>
        </div>
      </main>
    </div>
  );
}
