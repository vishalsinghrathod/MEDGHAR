"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  ShoppingCart,
  Truck,
  ShieldCheck,
  Clock,
  MapPin,
  Plus,
  Minus,
  CheckCircle2,
  BellRing,
  FilePlus2,
  Pill,
  Sparkles,
  LocateFixed,
  Loader2,
  ExternalLink,
  X,
} from "lucide-react";
import {
  LOCAL_DELIVERY_ZONES,
  MEDICINES_CATALOG,
  MEDICINE_CATEGORIES,
} from "@/data/medicines";
import {
  CartItem,
  CustomMedicineItem,
  GeoLocationData,
  Medicine,
  MedicineCategory,
} from "@/types/medicine";
import { detectBrowserLocation, DetectedLocationResult } from "@/lib/geolocation";
import { MedgharLogo } from "./MedgharLogo";
import { CartDrawer } from "./CartDrawer";
import { CustomMedicineModal } from "./CustomMedicineModal";

export function MedicineStorefront() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<MedicineCategory>("All");
  const [onlyNonRx, setOnlyNonRx] = useState(false);
  const [selectedPincode, setSelectedPincode] = useState(LOCAL_DELIVERY_ZONES[0].pincode);
  const [cart, setCart] = useState<Record<string, CartItem>>({});
  const [customMedicines, setCustomMedicines] = useState<CustomMedicineItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [geoLocation, setGeoLocation] = useState<GeoLocationData | null>(null);
  const [geoSuggestion, setGeoSuggestion] = useState<DetectedLocationResult["suggestion"]>(null);
  const [detectingGeo, setDetectingGeo] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  const handleDetectStorefrontLocation = async () => {
    setGeoError(null);
    setDetectingGeo(true);
    try {
      const result = await detectBrowserLocation();
      setGeoLocation(result.location);
      setGeoSuggestion(result.suggestion);
      if (result.suggestion?.pincode) {
        const matchedZone = LOCAL_DELIVERY_ZONES.find(
          (z) => z.pincode === result.suggestion?.pincode
        );
        if (matchedZone) {
          setSelectedPincode(matchedZone.pincode);
        }
      }
    } catch (err) {
      setGeoError(err instanceof Error ? err.message : "Could not detect location.");
    } finally {
      setDetectingGeo(false);
    }
  };

  const activeZone =
    LOCAL_DELIVERY_ZONES.find((z) => z.pincode === selectedPincode) ||
    LOCAL_DELIVERY_ZONES[0];

  const filteredMedicines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MEDICINES_CATALOG.filter((med) => {
      if (selectedCategory !== "All" && med.category !== selectedCategory) return false;
      if (onlyNonRx && med.rxRequired) return false;
      if (!q) return true;
      return (
        med.name.toLowerCase().includes(q) ||
        med.genericName.toLowerCase().includes(q) ||
        med.brand.toLowerCase().includes(q) ||
        med.category.toLowerCase().includes(q) ||
        med.description.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCategory, onlyNonRx]);

  const handleAddToCart = (medicine: Medicine) => {
    setCart((prev) => {
      const existing = prev[medicine.id];
      const nextQty = existing ? existing.quantity + 1 : 1;
      return {
        ...prev,
        [medicine.id]: { medicine, quantity: nextQty },
      };
    });
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setCart((prev) => {
      const existing = prev[id];
      if (!existing) return prev;
      const nextQty = existing.quantity + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return {
        ...prev,
        [id]: { ...existing, quantity: nextQty },
      };
    });
  };

  const handleAddCustomMedicine = (item: CustomMedicineItem) => {
    setCustomMedicines((prev) => [...prev, item]);
  };

  const handleRemoveCustomMedicine = (index: number) => {
    setCustomMedicines((prev) => prev.filter((_, i) => i !== index));
  };

  const handleClearCart = () => {
    setCart({});
    setCustomMedicines([]);
  };

  const cartItems = Object.values(cart);
  const cartCount =
    cartItems.reduce((sum, item) => sum + item.quantity, 0) +
    customMedicines.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cartItems.reduce(
    (sum, item) => sum + item.medicine.price * item.quantity,
    0
  );

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-[#f4f8f7]">
      {/* Top Announcement Strip */}
      <div className="bg-gradient-to-r from-[#064E3B] via-[#0B6E58] to-[#064E3B] text-emerald-50 text-[11px] sm:text-xs py-2 px-3 sm:px-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 font-medium min-w-0">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-300" />
            </span>
            <span className="leading-snug">
              <strong>1-Day Guaranteed Delivery Across Siliguri</strong> • Free above ₹499
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-emerald-100">
            <span className="inline-flex items-center gap-1.5">
              <BellRing className="h-3.5 w-3.5 text-amber-300" /> Instant WhatsApp &amp; Email
              Order Alerts
            </span>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-teal-950/10 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 py-2.5 sm:py-3 min-w-0">
          <Link href="/" className="min-w-0 shrink-0">
            <MedgharLogo size="sm" />
          </Link>

          {/* Local Area Selector Pill (Desktop) */}
          <div className="hidden lg:flex items-center gap-2 rounded-full border border-emerald-200/90 bg-emerald-50/80 px-3.5 py-1.5 text-xs">
            <MapPin className="h-3.5 w-3.5 text-[#0B6E58]" />
            <span className="font-medium text-slate-600">Siliguri Area:</span>
            <select
              value={selectedPincode}
              onChange={(e) => setSelectedPincode(e.target.value)}
              aria-label="Select Siliguri delivery area"
              className="bg-transparent font-bold text-slate-900 focus:outline-none cursor-pointer max-w-[240px] truncate"
            >
              {LOCAL_DELIVERY_ZONES.map((zone) => (
                <option key={zone.pincode} value={zone.pincode}>
                  {zone.area} ({zone.pincode})
                </option>
              ))}
            </select>
            <span className="rounded-full bg-[#0B6E58] px-2 py-0.5 text-[10px] font-bold text-white">
              1-Day
            </span>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setIsCustomModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/60 transition cursor-pointer"
            >
              <FilePlus2 className="h-3.5 w-3.5 text-[#0B6E58]" />
              <span>Request Any Medicine</span>
            </button>

            <Link
              href="/orders"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 sm:px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
            >
              <BellRing className="h-3.5 w-3.5 text-[#0B6E58]" />
              <span className="hidden md:inline">Owner Order Desk</span>
              <span className="md:hidden">Orders</span>
            </Link>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-1.5 sm:gap-2 rounded-xl bg-gradient-to-r from-[#0B6E58] to-[#065F46] px-2.5 sm:px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-sm hover:from-[#085846] hover:to-[#064E3B] transition cursor-pointer shrink-0"
            >
              <ShoppingCart className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Cart</span>
              <span className="rounded-lg bg-white/20 px-1.5 sm:px-2 py-0.5 text-xs font-extrabold tabular-nums">
                {cartCount}
              </span>
              {cartTotal > 0 && (
                <span className="hidden sm:inline border-l border-white/25 pl-2 tabular-nums">
                  ₹{cartTotal}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-teal-950/10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-emerald-100/60 via-white to-[#f4f8f7]">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 py-7 sm:py-12 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            <div className="animate-fade-up lg:col-span-7 min-w-0 space-y-4 sm:space-y-5">
              <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-amber-200/80 bg-amber-50/90 px-3 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-semibold text-amber-900 shadow-2xs">
                <Sparkles className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                <span className="truncate">Siliguri&apos;s Trusted Local Medical Store</span>
              </div>

              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.14]">
                Every medicine Siliguri needs, delivered{" "}
                <span className="text-[#0B6E58]">within 1 day.</span>
              </h1>

              <p className="max-w-2xl text-sm sm:text-base text-slate-600 leading-relaxed">
                Serving Sevoke Road, Pradhan Nagar, Hakim Para, Matigara, Shivmandir &amp; all
                nearby Siliguri wards. Your order instantly sends your{" "}
                <strong className="text-slate-800">GPS pin, address &amp; medicine list</strong> to
                our pharmacist on <strong className="text-slate-800">WhatsApp &amp; Email</strong>.
              </p>

              {/* Search Bar in Hero */}
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search Dolo 650, Pan 40, Telma, Cetirizine, syrup..."
                    className="w-full rounded-2xl border border-slate-200/90 bg-white pl-10 pr-10 py-3.5 text-sm text-slate-900 shadow-[0_4px_20px_-6px_rgba(6,78,59,0.08)] placeholder:text-slate-400 focus:border-[#0B6E58] focus:outline-none focus:ring-4 focus:ring-emerald-500/15 transition"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setIsCustomModalOpen(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-emerald-300/80 bg-emerald-50/90 px-5 py-3.5 text-sm font-bold text-[#0B6E58] hover:bg-emerald-100 active:scale-[0.98] transition cursor-pointer shrink-0"
                >
                  <FilePlus2 className="h-4 w-4" />
                  Add Unlisted Medicine
                </button>
              </div>

              {/* 3-Step Animated Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                <div className="flex items-center gap-2.5 rounded-2xl border border-teal-950/8 bg-white/80 px-3.5 py-2.5 shadow-2xs transition hover:-translate-y-0.5 hover:border-emerald-300">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-xs font-extrabold text-[#0B6E58]">
                    1
                  </span>
                  <div className="text-xs">
                    <p className="font-bold text-slate-900">Select Medicines</p>
                    <p className="text-[11px] text-slate-500">Catalog or custom request</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 rounded-2xl border border-teal-950/8 bg-white/80 px-3.5 py-2.5 shadow-2xs transition hover:-translate-y-0.5 hover:border-emerald-300">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-xs font-extrabold text-[#0B6E58]">
                    2
                  </span>
                  <div className="text-xs">
                    <p className="font-bold text-slate-900">Instant Alert</p>
                    <p className="text-[11px] text-slate-500">WhatsApp &amp; Email sent</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 rounded-2xl border border-teal-950/8 bg-white/80 px-3.5 py-2.5 shadow-2xs transition hover:-translate-y-0.5 hover:border-emerald-300">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-xs font-extrabold text-amber-800">
                    3
                  </span>
                  <div className="text-xs">
                    <p className="font-bold text-slate-900">1-Day Siliguri Drop</p>
                    <p className="text-[11px] text-slate-500">Cash or UPI at doorstep</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Promise & GPS Card */}
            <div className="animate-fade-up lg:col-span-5 min-w-0" style={{ animationDelay: "100ms" }}>
              <div className="lg:animate-float-gentle rounded-3xl border border-teal-950/10 bg-white p-4 sm:p-6 shadow-[0_12px_36px_-12px_rgba(6,78,59,0.14)] space-y-4 sm:space-y-5 min-w-0">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#0B6E58]">
                      Siliguri Area Coverage
                    </p>
                    <h2 className="text-lg font-extrabold text-slate-900 mt-0.5">
                      1-Day Delivery Checker
                    </h2>
                  </div>
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-200/70 text-[#0B6E58]">
                    <Clock className="h-5 w-5" />
                  </div>
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <label className="block text-xs font-semibold text-slate-600">
                      Select Local Area or Detect GPS
                    </label>
                    <button
                      type="button"
                      onClick={handleDetectStorefrontLocation}
                      disabled={detectingGeo}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#0B6E58] hover:underline disabled:opacity-60 cursor-pointer"
                    >
                      {detectingGeo ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Detecting...
                        </>
                      ) : (
                        <>
                          <LocateFixed className="h-3.5 w-3.5" /> Use Current Location
                        </>
                      )}
                    </button>
                  </div>
                  <select
                    value={selectedPincode}
                    onChange={(e) => setSelectedPincode(e.target.value)}
                    className="w-full max-w-full min-w-0 truncate rounded-xl border border-slate-200 bg-slate-50/70 px-3 sm:px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 focus:border-[#0B6E58] focus:bg-white focus:outline-none"
                  >
                    {LOCAL_DELIVERY_ZONES.map((zone) => (
                      <option key={zone.pincode} value={zone.pincode}>
                        {zone.area} — {zone.pincode}
                      </option>
                    ))}
                  </select>
                  {geoError && (
                    <p className="mt-1.5 text-[11px] text-rose-600">{geoError}</p>
                  )}
                  {geoLocation && (
                    <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-[11px] text-emerald-950">
                      <span className="truncate font-medium">
                        GPS Pin Attached:{" "}
                        {geoSuggestion?.locality ||
                          `${geoLocation.lat.toFixed(4)}, ${geoLocation.lng.toFixed(4)}`}
                      </span>
                      <a
                        href={geoLocation.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 font-bold text-[#0B6E58] hover:underline"
                      >
                        Map <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}
                </div>

                <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200/70 p-3.5 sm:p-4 flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-[#0B6E58] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      Serviceable: {activeZone.eta}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      Pay via Cash or UPI at your doorstep. Address &amp; medicine slip sent
                      directly on WhatsApp &amp; Email.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-0.5 text-center">
                  <div className="rounded-xl bg-slate-50 border border-slate-200/60 py-2.5 px-2">
                    <p className="text-sm font-extrabold text-slate-900">24 Hr</p>
                    <p className="text-[11px] text-slate-500">Max Delivery</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200/60 py-2.5 px-2">
                    <p className="text-sm font-extrabold text-slate-900">100%</p>
                    <p className="text-[11px] text-slate-500">Genuine Meds</p>
                  </div>
                  <div className="rounded-xl bg-amber-50/70 border border-amber-200/60 py-2.5 px-2">
                    <p className="text-sm font-extrabold text-amber-900 tabular-nums">₹0</p>
                    <p className="text-[11px] text-amber-800">Fee ₹499+</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Catalog Section */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-3.5 sm:px-6 py-7 sm:py-10 space-y-6 min-w-0">
        {/* Category Pills + Filter */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 min-w-0 w-full">
          <div className="no-scrollbar flex w-full min-w-0 flex-1 items-center gap-2 overflow-x-auto pb-1">
            {MEDICINE_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "bg-gradient-to-r from-[#0B6E58] to-[#065F46] text-white shadow-sm"
                      : "border border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:text-[#0B6E58]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 shrink-0 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyNonRx}
              onChange={(e) => setOnlyNonRx(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0B6E58]"
            />
            Hide Rx-only medicines
          </label>
        </div>

        {/* Results Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
            {selectedCategory === "All" ? "All Available Medicines" : selectedCategory}
            <span className="ml-2 text-sm font-semibold text-slate-400 tabular-nums">
              ({filteredMedicines.length})
            </span>
          </h2>
          {(searchQuery || selectedCategory !== "All" || onlyNonRx) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
                setOnlyNonRx(false);
              }}
              className="text-xs font-semibold text-[#0B6E58] hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Medicine Grid */}
        {filteredMedicines.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-10 text-center space-y-3 shadow-2xs">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-[#0B6E58]">
              <Pill className="h-7 w-7" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              Need &ldquo;{searchQuery}&rdquo;? We can still deliver it in 1 day!
            </h3>
            <p className="mx-auto max-w-md text-sm text-slate-500">
              Add it as a custom medicine request and our local pharmacist will confirm &amp; deliver
              it right to your home.
            </p>
            <button
              type="button"
              onClick={() => setIsCustomModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0B6E58] to-[#065F46] px-5 py-3 text-sm font-bold text-white hover:from-[#085846] hover:to-[#064E3B] transition cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add &ldquo;{searchQuery || "Custom Medicine"}&rdquo; to
              Order
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {filteredMedicines.map((med, idx) => {
              const inCartQty = cart[med.id]?.quantity || 0;
              const discountPct =
                med.mrp > med.price ? Math.round(((med.mrp - med.price) / med.mrp) * 100) : 0;

              return (
                <article
                  key={med.id}
                  style={{ animationDelay: `${Math.min(idx * 30, 240)}ms` }}
                  className="animate-fade-up min-w-0 group flex flex-col justify-between rounded-2xl border border-teal-950/10 bg-white p-4 sm:p-5 shadow-[0_2px_14px_-6px_rgba(6,78,59,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-[0_14px_30px_-10px_rgba(6,78,59,0.16)]"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-1.5">
                      <span className="inline-flex items-center rounded-lg bg-emerald-50 border border-emerald-200/60 px-2.5 py-1 text-[11px] font-semibold text-[#0B6E58]">
                        {med.category}
                      </span>
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        {med.popular && (
                          <span className="rounded-md bg-amber-50 border border-amber-200/70 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                            Popular
                          </span>
                        )}
                        {med.rxRequired && (
                          <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                            Rx
                          </span>
                        )}
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                          {med.dosageForm}
                        </span>
                      </div>
                    </div>

                    <h3 className="mt-3 text-base font-extrabold text-slate-900 group-hover:text-[#0B6E58] transition-colors">
                      {med.name}
                    </h3>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">{med.genericName}</p>
                    <p className="mt-2 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {med.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-slate-400 truncate">
                        {med.brand} • {med.packSize}
                      </p>
                      <div className="mt-0.5 flex items-baseline gap-2 tabular-nums">
                        <span className="text-lg font-extrabold text-slate-900">₹{med.price}</span>
                        {med.mrp > med.price && (
                          <>
                            <span className="text-xs text-slate-400 line-through">₹{med.mrp}</span>
                            <span className="text-[11px] font-bold text-[#0B6E58]">
                              {discountPct}% off
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {inCartQty === 0 ? (
                      <button
                        type="button"
                        onClick={() => handleAddToCart(med)}
                        className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-bold text-[#0B6E58] hover:bg-[#0B6E58] hover:text-white hover:border-[#0B6E58] active:scale-[0.95] transition cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add
                      </button>
                    ) : (
                      <div className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-[#0B6E58] p-1 text-white shadow-xs transition">
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(med.id, -1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-white/15 active:scale-90 transition cursor-pointer"
                          aria-label={`Remove one ${med.name}`}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-5 text-center text-xs font-extrabold tabular-nums">
                          {inCartQty}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(med.id, 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-white/15 active:scale-90 transition cursor-pointer"
                          aria-label={`Add one more ${med.name}`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Unlisted Medicine Callout Banner */}
        <section className="rounded-3xl border border-emerald-900/15 bg-gradient-to-r from-[#0B6E58] via-[#065F46] to-[#064E3B] p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 shadow-lg shadow-emerald-950/10">
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
              All Medicines Available
            </p>
            <h3 className="text-lg sm:text-xl font-extrabold">
              Can&apos;t find a specific tablet, syrup, or prescription item?
            </h3>
            <p className="text-sm text-emerald-100 max-w-2xl">
              Type any medicine name and add it to your cart. When you place your order, our store
              receives the full medicine list &amp; delivery address directly on WhatsApp and Email.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsCustomModalOpen(true)}
            className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#064E3B] shadow-sm hover:bg-emerald-50 transition cursor-pointer"
          >
            <FilePlus2 className="h-4 w-4" /> Request Custom Medicine
          </button>
        </section>
      </main>

      {/* Footer */}
      <footer
        className={`border-t border-teal-950/10 bg-white pt-8 px-4 sm:px-6 ${
          cartCount > 0 ? "pb-24 sm:pb-8" : "pb-8"
        }`}
      >
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <MedgharLogo size="sm" />
          <div className="flex flex-wrap items-center gap-4 sm:gap-5 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#0B6E58]" /> Licensed Siliguri Dispensing
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-4 w-4 text-[#0B6E58]" /> 1-Day Delivery Across Siliguri
            </span>
            <Link href="/orders" className="font-semibold text-[#0B6E58] hover:underline">
              Owner Order &amp; Notification Desk →
            </Link>
          </div>
        </div>
      </footer>

      {/* Floating Mobile Cart Bar */}
      {cartCount > 0 && !isCartOpen && (
        <div className="fixed bottom-4 left-4 right-4 z-40 sm:hidden">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="flex w-full items-center justify-between rounded-2xl bg-gradient-to-r from-[#0B6E58] to-[#064E3B] px-5 py-3.5 text-white shadow-xl cursor-pointer"
          >
            <span className="text-sm font-bold tabular-nums">
              {cartCount} {cartCount === 1 ? "item" : "items"}
              {cartTotal > 0 ? ` • ₹${cartTotal}` : ""}
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm font-extrabold">
              View Cart &amp; Order <ShoppingCart className="h-4 w-4" />
            </span>
          </button>
        </div>
      )}

      {/* Drawers & Modals */}
      <CartDrawer
        key={`${selectedPincode}-${geoLocation ? `${geoLocation.lat},${geoLocation.lng}` : "manual"}`}
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        customMedicines={customMedicines}
        selectedPincode={selectedPincode}
        initialGeoLocation={geoLocation}
        initialGeoSuggestion={geoSuggestion}
        onUpdateQty={handleUpdateQty}
        onRemoveCustom={handleRemoveCustomMedicine}
        onClearCart={handleClearCart}
        onOpenCustomModal={() => setIsCustomModalOpen(true)}
      />

      {isCustomModalOpen && (
        <CustomMedicineModal
          isOpen={isCustomModalOpen}
          initialName={filteredMedicines.length === 0 ? searchQuery : ""}
          onClose={() => setIsCustomModalOpen(false)}
          onAddCustomMedicine={handleAddCustomMedicine}
        />
      )}
    </div>
  );
}
