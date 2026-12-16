"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  FlaskConical,
  Search,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Plus,
  Trash2,
  Home,
  LocateFixed,
  Loader2,
} from "lucide-react";
import { MedgharLogo } from "@/components/MedgharLogo";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useLanguage } from "@/components/LanguageContext";
import { CustomerAuthModal, LoggedInCustomer } from "@/components/CustomerAuthModal";
import { LAB_TESTS_CATALOG, LabTestItem } from "@/data/lab-tests";
import { detectBrowserLocation } from "@/lib/geolocation";
import { GeoLocationData } from "@/types/medicine";

const CATEGORY_BG_IMAGE: Record<LabTestItem["category"], string> = {
  "Full Body": "/images/lab-tests-bg.jpg",
  "Diabetes & Thyroid": "/images/lab-diabetes.jpg",
  "Blood & Organs": "/images/lab-blood.jpg",
  "Vitamins & Fever": "/images/lab-vitamins.jpg",
};

const CATEGORIES: Array<"All" | LabTestItem["category"]> = [
  "All",
  "Full Body",
  "Diabetes & Thyroid",
  "Blood & Organs",
  "Vitamins & Fever",
];

const LAB_UI_TEXT = {
  en: {
    back: "Back to Storefront",
    badge: "Free Home Sample Collection in Siliguri",
    title: "Diagnostic Lab Tests & Full Body Checkups",
    subtitle: "NABL-certified partner labs • Digital reports within 6–12 hours • Best Siliguri prices",
    selected: "Selected Tests",
    bookTitle: "Book Home Sample Collection",
    addTest: "Add Test",
    remove: "Remove",
  },
  hi: {
    back: "स्टोरफ्रंट पर वापस जाएं",
    badge: "सिलीगुड़ी में मुफ्त होम सैंपल कलेक्शन",
    title: "लैब टेस्ट और फुल बॉडी हेल्थ चेकअप",
    subtitle: "NABL-प्रमाणित लैब • 6–12 घंटे में डिजिटल रिपोर्ट • सिलीगुड़ी की सबसे कम कीमतें",
    selected: "चुने गए टेस्ट",
    bookTitle: "होम सैंपल कलेक्शन बुक करें",
    addTest: "टेस्ट जोड़ें",
    remove: "हटाएं",
  },
  bn: {
    back: "স্টোরে ফিরে যান",
    badge: "শিলিগুড়িতে বিনামূল্যে হোম স্যাম্পল কালেকশন",
    title: "ল্যাব টেস্ট ও ফুল বডি হেলথ চেকআপ",
    subtitle: "NABL-সার্টিফায়েড ল্যাব • ৬–১২ ঘণ্টার মধ্যে ডিজিটাল রিপোর্ট",
    selected: "নির্বাচিত টেস্ট",
    bookTitle: "হোম স্যাম্পল কালেকশন বুক করুন",
    addTest: "টেস্ট যোগ করুন",
    remove: "সরান",
  },
  ne: {
    back: "स्टोरमा फर्कनुहोस्",
    badge: "सिलिगुडीमा निःशुल्क होम स्याम्पल कलेक्सन",
    title: "ल्याब टेस्ट र फुल बडी हेल्थ चेकअप",
    subtitle: "NABL-प्रमाणित ल्याब • ६–१२ घण्टामा डिजिटल रिपोर्ट",
    selected: "छानिएका टेस्टहरू",
    bookTitle: "होम स्याम्पल कलेक्सन बुक गर्नुहोस्",
    addTest: "टेस्ट थप्नुहोस्",
    remove: "हटाउनुहोस्",
  },
};

export default function LabTestsClient() {
  const { language } = useLanguage();
  const lt = LAB_UI_TEXT[language] || LAB_UI_TEXT.en;
  const [selectedCategory, setSelectedCategory] = useState<"All" | LabTestItem["category"]>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTests, setSelectedTests] = useState<LabTestItem[]>([]);

  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [locality, setLocality] = useState("");
  const [pincode, setPincode] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [timeSlot, setTimeSlot] = useState("6:00 AM - 9:00 AM (Fasting)");

  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);
  const [geoLocation, setGeoLocation] = useState<GeoLocationData | null>(null);
  const [detectingGps, setDetectingGps] = useState(false);
  const [customerUser, setCustomerUser] = useState<LoggedInCustomer | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isBookingSheetOpen, setIsBookingSheetOpen] = useState(false);

  React.useEffect(() => {
    fetch("/api/customer/session", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.authenticated && d.customer) {
          const c = d.customer as LoggedInCustomer;
          setCustomerUser(c);
          setPatientName((prev) => prev || c.name);
          setPatientPhone((prev) => prev || c.phone);
        }
      })
      .catch(() => {});
  }, []);

  const handleDetectGps = async () => {
    setDetectingGps(true);
    try {
      const res = await detectBrowserLocation();
      if (res.location) setGeoLocation(res.location);
      if (res.suggestion?.locality && !locality) setLocality(res.suggestion.locality);
      if (res.suggestion?.pincode && !pincode) setPincode(res.suggestion.pincode);
      if (res.suggestion?.addressLine && !addressLine) setAddressLine(res.suggestion.addressLine);
    } finally {
      setDetectingGps(false);
    }
  };

  const filteredTests = useMemo(() => {
    return LAB_TESTS_CATALOG.filter((t) => {
      if (selectedCategory !== "All" && t.category !== selectedCategory) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  const toggleTest = (test: LabTestItem) => {
    if (!customerUser) {
      setIsAuthModalOpen(true);
      return;
    }
    setSelectedTests((prev) =>
      prev.some((x) => x.id === test.id) ? prev.filter((x) => x.id !== test.id) : [...prev, test]
    );
  };

  const totalPrice = selectedTests.reduce((sum, t) => sum + t.price, 0);

  const handleBookLabTests = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerUser) {
      setIsAuthModalOpen(true);
      return;
    }
    if (selectedTests.length === 0) {
      setBookingError("Please select at least 1 lab test or health package.");
      return;
    }
    setSubmitting(true);
    setBookingError(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: patientName,
          customerPhone: patientPhone,
          locality,
          pincode,
          addressLine,
          paymentMethod: "Cash on Delivery",
          deliveryInstructions: `LAB TEST BOOKING | Slot: ${timeSlot} | Total: ₹${totalPrice}`,
          location: geoLocation || undefined,
          items: [],
          customMedicines: selectedTests.map((t) => ({
            name: `[Lab Test] ${t.name} (${t.testsIncluded} Tests) — ₹${t.price}`,
            quantity: 1,
            note: `Slot: ${timeSlot}`,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to book lab test");
      setConfirmedOrderId(data.order?.orderId || "Booked");
      setSelectedTests([]);
      setIsBookingSheetOpen(false);
    } catch (err) {
      setBookingError(err instanceof Error ? err.message : "Booking failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6FAF9] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-emerald-100 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <Link href="/" className="shrink-0">
              <MedgharLogo size="sm" theme="light" hideTaglineOnMobile />
            </Link>
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
              <FlaskConical className="h-3.5 w-3.5 text-emerald-600" /> Lab Tests &amp; Checkups
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <LanguageSelector theme="light" />
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:text-emerald-700 whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">{lt.back}</span>
              <span className="sm:hidden">Back</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 pb-28 space-y-6">
        {/* Hero Banner */}
        <section className="rounded-3xl bg-gradient-to-r from-emerald-700 to-teal-700 p-6 sm:p-8 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
              <Home className="h-3.5 w-3.5" /> {lt.badge}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              {lt.title}
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100">
              {lt.subtitle}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="rounded-2xl bg-white/15 px-4 py-2.5 text-center">
              <p className="text-[11px] text-emerald-100">{lt.selected}</p>
              <p className="text-xl font-black">{selectedTests.length}</p>
            </div>
          </div>
        </section>

        {confirmedOrderId && (
          <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0" />
              <div>
                <p className="text-sm font-extrabold text-emerald-950">
                  Lab Test Booking Confirmed! (#{confirmedOrderId})
                </p>
                <p className="text-xs text-emerald-800">
                  Our phlebotomist will visit your Siliguri address in your selected slot ({timeSlot}).
                </p>
              </div>
            </div>
            <Link
              href={`/track?orderId=${encodeURIComponent(confirmedOrderId)}`}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 shrink-0"
            >
              Track Booking
            </Link>
          </div>
        )}

        {/* Search & Category Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer transition ${
                  selectedCategory === cat
                    ? "bg-emerald-600 text-white"
                    : "bg-white border border-slate-200 text-slate-700 hover:border-emerald-300"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search CBC, Thyroid, Full Body..."
              className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs font-medium focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Tests Grid */}
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredTests.map((test) => {
              const isAdded = selectedTests.some((t) => t.id === test.id);
              const discount = Math.round(((test.mrp - test.price) / test.mrp) * 100);
              const bgImg = CATEGORY_BG_IMAGE[test.category] || "/images/lab-tests-bg.jpg";
              return (
                <article
                  key={test.id}
                  className={`rounded-2xl border bg-white p-4 shadow-2xs flex flex-col justify-between gap-3 transition ${
                    isAdded ? "border-emerald-500 ring-2 ring-emerald-100" : "border-slate-200"
                  }`}
                  style={{
                    backgroundImage: `linear-gradient(to right, rgba(255, 255, 255, 0.96) 0%, rgba(255, 255, 255, 0.90) 65%, rgba(255, 255, 255, 0.72) 100%), url('${bgImg}')`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                        {test.category}
                      </span>
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                        {discount}% OFF
                      </span>
                    </div>
                    <h2 className="text-sm font-extrabold text-slate-900">{test.name}</h2>
                    <p className="text-xs font-medium text-slate-800 leading-relaxed">{test.description}</p>
                    <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-700 font-semibold">
                      <span className="flex items-center gap-1">
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> {test.testsIncluded} Parameters
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-emerald-600" /> {test.reportTime}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <div>
                      <span className="text-base font-black text-slate-900">₹{test.price}</span>
                      <span className="ml-1.5 text-xs text-slate-400 line-through">₹{test.mrp}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleTest(test)}
                      className={`inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer transition ${
                        isAdded
                          ? "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                          : "bg-emerald-600 text-white hover:bg-emerald-700"
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Trash2 className="h-3.5 w-3.5" /> {lt.remove}
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" /> {lt.addTest}
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Booking Form */}
          <aside className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-4 sticky top-20">
            <h2 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3">
              {lt.bookTitle}
            </h2>

            {selectedTests.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">
                Select one or more tests from the left to schedule free home collection.
              </p>
            ) : (
              <div className="space-y-1.5 rounded-xl bg-slate-50 p-3 border border-slate-200">
                {selectedTests.map((t) => (
                  <div key={t.id} className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 truncate pr-2">{t.name}</span>
                    <span className="font-bold text-slate-900 shrink-0">₹{t.price}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-sm font-extrabold text-emerald-800">
                  <span>Total Payable (COD)</span>
                  <span>₹{totalPrice}</span>
                </div>
              </div>
            )}

            {bookingError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-xs font-semibold text-rose-700">
                {bookingError}
              </div>
            )}

            <form onSubmit={handleBookLabTests} className="space-y-3">
              <input
                type="text"
                required
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="Patient Full Name *"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
              <input
                type="tel"
                required
                value={patientPhone}
                onChange={(e) => setPatientPhone(e.target.value)}
                placeholder="10-digit Mobile Number *"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  placeholder="Siliguri Area *"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="Pincode *"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>
              <input
                type="text"
                required
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                placeholder="House / Flat / Street Address *"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
              <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2">
                <span className="text-[11px] font-semibold text-emerald-900">
                  {geoLocation ? "GPS Location Attached ✓" : "Share GPS for faster sample pickup"}
                </span>
                <button
                  type="button"
                  onClick={handleDetectGps}
                  disabled={detectingGps}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
                >
                  {detectingGps ? <Loader2 className="h-3 w-3 animate-spin" /> : <LocateFixed className="h-3 w-3" />}
                  {detectingGps ? "Detecting..." : "Use GPS"}
                </button>
              </div>

              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
              >
                <option value="6:00 AM - 9:00 AM (Fasting)">6:00 AM - 9:00 AM (Fasting)</option>
                <option value="9:00 AM - 12:00 PM">9:00 AM - 12:00 PM</option>
                <option value="4:00 PM - 7:00 PM">4:00 PM - 7:00 PM</option>
              </select>

              <button
                type="submit"
                disabled={submitting || selectedTests.length === 0}
                className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 py-2.5 text-xs font-bold text-white cursor-pointer"
              >
                {submitting ? "Booking..." : `Book Home Collection (₹${totalPrice})`}
              </button>
            </form>
          </aside>
        </div>
      </main>

      {/* Sticky BookMyShow-style Bottom Bar */}
      <div
        className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-slate-200 px-4 py-3"
        style={{ boxShadow: "0 -10px 28px 6px rgba(255, 255, 255, 0.96)" }}
      >
        <div className="mx-auto max-w-6xl flex items-center justify-between gap-3">
          <div className="text-xs">
            <p className="font-extrabold text-slate-900">
              {selectedTests.length > 0
                ? `${selectedTests.length} Test${selectedTests.length > 1 ? "s" : ""} Selected • ₹${totalPrice}`
                : "Select tests for home collection"}
            </p>
            <p className="text-[11px] text-slate-500">Free Home Sample Collection</p>
          </div>
          <button
            type="button"
            onClick={() => setIsBookingSheetOpen(true)}
            className="rounded-xl bg-emerald-600 hover:bg-emerald-700 px-6 py-2.5 text-sm font-extrabold text-white shadow-md cursor-pointer whitespace-nowrap"
          >
            {selectedTests.length > 0 ? `Book Now (${selectedTests.length})` : "Book Now"}
          </button>
        </div>
      </div>

      {/* Bottom Sheet Booking Form */}
      {isBookingSheetOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-t-3xl bg-white p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4 animate-modal-pop">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-extrabold text-slate-900">{lt.bookTitle}</h2>
              <button
                type="button"
                onClick={() => setIsBookingSheetOpen(false)}
                className="rounded-lg px-2.5 py-1 text-xs font-bold text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            {selectedTests.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">
                Please select at least one test from the list to book home collection.
              </p>
            ) : (
              <div className="space-y-1.5 rounded-xl bg-slate-50 p-3 border border-slate-200">
                {selectedTests.map((t) => (
                  <div key={t.id} className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 truncate pr-2">{t.name}</span>
                    <span className="font-bold text-slate-900 shrink-0">₹{t.price}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-sm font-extrabold text-emerald-800">
                  <span>Total Payable (COD)</span>
                  <span>₹{totalPrice}</span>
                </div>
              </div>
            )}

            {bookingError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-xs font-semibold text-rose-700">
                {bookingError}
              </div>
            )}

            <form onSubmit={handleBookLabTests} className="space-y-3">
              <input
                type="text"
                required
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="Patient Full Name *"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
              <input
                type="tel"
                required
                value={patientPhone}
                onChange={(e) => setPatientPhone(e.target.value)}
                placeholder="10-digit Mobile Number *"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  placeholder="Siliguri Area *"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="Pincode *"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>
              <input
                type="text"
                required
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                placeholder="House / Flat / Street Address *"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
              <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2">
                <span className="text-[11px] font-semibold text-emerald-900">
                  {geoLocation ? "GPS Location Attached ✓" : "Share GPS for faster sample pickup"}
                </span>
                <button
                  type="button"
                  onClick={handleDetectGps}
                  disabled={detectingGps}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
                >
                  {detectingGps ? <Loader2 className="h-3 w-3 animate-spin" /> : <LocateFixed className="h-3 w-3" />}
                  {detectingGps ? "Detecting..." : "Use GPS"}
                </button>
              </div>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
              >
                <option value="6:00 AM - 9:00 AM (Fasting)">6:00 AM - 9:00 AM (Fasting)</option>
                <option value="9:00 AM - 12:00 PM">9:00 AM - 12:00 PM</option>
                <option value="4:00 PM - 7:00 PM">4:00 PM - 7:00 PM</option>
              </select>
              <button
                type="submit"
                disabled={submitting || selectedTests.length === 0}
                className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 py-2.5 text-xs font-bold text-white cursor-pointer"
              >
                {submitting ? "Booking..." : `Book Home Collection (₹${totalPrice})`}
              </button>
            </form>
          </div>
        </div>
      )}

      <CustomerAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={(c) => {
          setCustomerUser(c);
          setPatientName((prev) => prev || c.name);
          setPatientPhone((prev) => prev || c.phone);
        }}
      />
    </div>
  );
}
