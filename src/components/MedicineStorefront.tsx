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
  FileImage,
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
  PrescriptionAttachment,
} from "@/types/medicine";
import { MAX_PRESCRIPTION_FILES } from "@/lib/prescription-upload";
import { detectBrowserLocation, DetectedLocationResult } from "@/lib/geolocation";
import { MedgharLogo } from "./MedgharLogo";
import { CartDrawer } from "./CartDrawer";
import { CustomMedicineModal } from "./CustomMedicineModal";
import { PrescriptionModal } from "./PrescriptionModal";

interface MedicineStorefrontProps {
  initialMedicines?: Medicine[];
}

export function MedicineStorefront({ initialMedicines }: MedicineStorefrontProps) {
  const catalogMedicines = useMemo(
    () => (initialMedicines && initialMedicines.length > 0 ? initialMedicines : MEDICINES_CATALOG),
    [initialMedicines]
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<MedicineCategory>("All");
  const [onlyNonRx, setOnlyNonRx] = useState(false);
  const [selectedPincode, setSelectedPincode] = useState(LOCAL_DELIVERY_ZONES[0].pincode);
  const [cart, setCart] = useState<Record<string, CartItem>>({});
  const [customMedicines, setCustomMedicines] = useState<CustomMedicineItem[]>([]);
  const [prescriptions, setPrescriptions] = useState<PrescriptionAttachment[]>([]);
  const [prescriptionNote, setPrescriptionNote] = useState("");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [isRxModalOpen, setIsRxModalOpen] = useState(false);
  const [preferredCartStep, setPreferredCartStep] = useState<"cart" | "checkout">("cart");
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

  const instantSearchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return catalogMedicines.filter((med) => {
      if (onlyNonRx && med.rxRequired) return false;
      return (
        med.name.toLowerCase().includes(q) ||
        med.genericName.toLowerCase().includes(q) ||
        med.brand.toLowerCase().includes(q) ||
        med.category.toLowerCase().includes(q) ||
        med.description.toLowerCase().includes(q)
      );
    });
  }, [catalogMedicines, searchQuery, onlyNonRx]);

  const filteredMedicines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalogMedicines.filter((med) => {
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
  }, [catalogMedicines, searchQuery, selectedCategory, onlyNonRx]);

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

  const handleAddPrescriptions = (items: PrescriptionAttachment[]) => {
    setPrescriptions((prev) => [...prev, ...items].slice(0, MAX_PRESCRIPTION_FILES));
  };

  const handleRemovePrescription = (id: string) => {
    setPrescriptions((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearCart = () => {
    setCart({});
    setCustomMedicines([]);
    setPrescriptions([]);
    setPrescriptionNote("");
    setPreferredCartStep("cart");
  };

  const cartItems = Object.values(cart);
  const cartCount =
    cartItems.reduce((sum, item) => sum + item.quantity, 0) +
    customMedicines.reduce((sum, item) => sum + item.quantity, 0) +
    prescriptions.length;
  const cartTotal = cartItems.reduce(
    (sum, item) => sum + item.medicine.price * item.quantity,
    0
  );

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-[#060d0b] text-slate-100">
      {/* Top Announcement Strip */}
      <div className="border-b border-emerald-500/20 bg-gradient-to-r from-[#04241B] via-[#07382B] to-[#04241B] text-emerald-100 text-[11px] sm:text-xs py-2 px-3 sm:px-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 font-medium min-w-0">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-300" />
            </span>
            <span className="leading-snug">
              <strong className="text-white">1-Day Guaranteed Delivery Across Siliguri</strong> •
              Free above ₹499
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-emerald-200/90">
            <span className="inline-flex items-center gap-1.5">
              <BellRing className="h-3.5 w-3.5 text-amber-300" /> Instant WhatsApp &amp; Email
              Order Alerts
            </span>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#08120F]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 py-2.5 sm:py-3 min-w-0">
          <Link href="/" className="min-w-0 shrink-0">
            <MedgharLogo size="sm" />
          </Link>

          {/* Local Area Selector Pill (Desktop) */}
          <div className="hidden lg:flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-950/50 px-3.5 py-1.5 text-xs">
            <MapPin className="h-3.5 w-3.5 text-emerald-400" />
            <span className="font-medium text-slate-300">Siliguri Area:</span>
            <select
              value={selectedPincode}
              onChange={(e) => setSelectedPincode(e.target.value)}
              aria-label="Select Siliguri delivery area"
              className="bg-transparent font-bold text-white focus:outline-none cursor-pointer max-w-[240px] truncate"
            >
              {LOCAL_DELIVERY_ZONES.map((zone) => (
                <option key={zone.pincode} value={zone.pincode} className="bg-[#0D1916] text-white">
                  {zone.area} ({zone.pincode})
                </option>
              ))}
            </select>
            <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-slate-950">
              1-Day
            </span>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setIsRxModalOpen(true)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 sm:px-3.5 py-2 text-xs font-semibold transition cursor-pointer shrink-0 ${
                prescriptions.length > 0
                  ? "border-amber-400/50 bg-amber-400/15 text-amber-200 hover:bg-amber-400/25"
                  : "border-emerald-400/35 bg-emerald-500/10 text-emerald-200 hover:border-emerald-400/60 hover:bg-emerald-500/20"
              }`}
            >
              <FileImage className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
              <span className="sm:hidden">
                {prescriptions.length > 0 ? `Rx (${prescriptions.length})` : "Add Rx"}
              </span>
              <span className="hidden sm:inline">
                {prescriptions.length > 0 ? `Rx Attached (${prescriptions.length})` : "Upload Rx"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsCustomModalOpen(true)}
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-400/50 hover:bg-emerald-500/10 transition cursor-pointer"
            >
              <FilePlus2 className="h-3.5 w-3.5 text-emerald-400" />
              <span>Request Any Medicine</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPreferredCartStep("cart");
                setIsCartOpen(true);
              }}
              className="inline-flex items-center gap-1.5 sm:gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-2.5 sm:px-4 py-2 text-xs sm:text-sm font-bold text-slate-950 shadow-lg shadow-emerald-950/60 hover:from-emerald-400 hover:to-teal-500 transition cursor-pointer shrink-0"
            >
              <ShoppingCart className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Cart</span>
              <span className="rounded-lg bg-slate-950/20 px-1.5 sm:px-2 py-0.5 text-xs font-extrabold tabular-nums">
                {cartCount}
              </span>
              {cartTotal > 0 && (
                <span className="hidden sm:inline border-l border-slate-950/25 pl-2 tabular-nums">
                  ₹{cartTotal}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-emerald-900/30 via-[#081310] to-[#060d0b]">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 py-7 sm:py-12 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            <div className="animate-fade-up lg:col-span-7 min-w-0 space-y-4 sm:space-y-5">
              <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-semibold text-amber-300">
                <Sparkles className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                <span className="truncate">Siliguri&apos;s Trusted Local Medical Store</span>
              </div>

              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.14]">
                Every medicine Siliguri needs, delivered{" "}
                <span className="text-emerald-400">within 1 day.</span>
              </h1>

              <p className="max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed">
                Serving Sevoke Road, Pradhan Nagar, Hakim Para, Matigara, Shivmandir &amp; all
                nearby Siliguri wards. Your order instantly sends your{" "}
                <strong className="text-white">GPS pin, address &amp; medicine list</strong> to our
                pharmacist on <strong className="text-white">WhatsApp &amp; Email</strong>.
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
                    className="w-full rounded-2xl border border-white/15 bg-[#0D1916] pl-10 pr-10 py-3.5 text-sm text-white shadow-lg shadow-black/30 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-4 focus:ring-emerald-500/20 transition"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsRxModalOpen(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-amber-400/40 bg-amber-400/15 px-4 py-3.5 text-sm font-bold text-amber-200 hover:bg-amber-400/25 active:scale-[0.98] transition cursor-pointer shrink-0"
                  >
                    <FileImage className="h-4 w-4" />
                    {prescriptions.length > 0
                      ? `Rx (${prescriptions.length})`
                      : "Upload Prescription"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCustomModalOpen(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-3.5 text-sm font-bold text-emerald-300 hover:bg-emerald-500/25 active:scale-[0.98] transition cursor-pointer shrink-0"
                  >
                    <FilePlus2 className="h-4 w-4" />
                    Add Unlisted Medicine
                  </button>
                </div>
              </div>

              {/* Instant Live Search Results Right In Front of User */}
              {searchQuery.trim().length > 0 && (
                <div className="animate-fade-up rounded-2xl border border-emerald-400/35 bg-[#0D1916] p-3.5 sm:p-4 shadow-2xl shadow-black/50 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                      <Search className="h-3.5 w-3.5" />
                      <span>
                        Instant Matches for &ldquo;{searchQuery.trim()}&rdquo; (
                        {instantSearchMatches.length})
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      {instantSearchMatches.length > 0 && (
                        <a
                          href="#catalog"
                          className="font-semibold text-slate-300 hover:text-emerald-300"
                        >
                          View in catalog ↓
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        className="font-semibold text-slate-400 hover:text-white cursor-pointer"
                      >
                        Clear
                      </button>
                    </div>
                  </div>

                  {instantSearchMatches.length === 0 ? (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-1">
                      <div className="text-xs">
                        <p className="font-bold text-white">
                          Not in quick list? We still deliver &ldquo;{searchQuery.trim()}&rdquo; in
                          1 day!
                        </p>
                        <p className="text-slate-400 mt-0.5">
                          Add it directly to your order and our Siliguri pharmacist will arrange it.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsCustomModalOpen(true)}
                        className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" /> Request &ldquo;{searchQuery.trim()}&rdquo;
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-80 overflow-y-auto pr-0.5">
                      {instantSearchMatches.slice(0, 6).map((med) => {
                        const inCartQty = cart[med.id]?.quantity || 0;
                        return (
                          <div
                            key={med.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#081210] px-3 py-2.5 hover:border-emerald-400/35 transition"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <p className="text-xs sm:text-sm font-bold text-white truncate">
                                  {med.name}
                                </p>
                                {med.rxRequired && (
                                  <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                                    Rx
                                  </span>
                                )}
                                <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-medium text-slate-300">
                                  {med.category}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-400 truncate mt-0.5">
                                {med.genericName} • {med.packSize}
                              </p>
                            </div>

                            <div className="flex items-center gap-2.5 shrink-0">
                              <div className="text-right tabular-nums">
                                <p className="text-sm font-extrabold text-white">₹{med.price}</p>
                                {med.mrp > med.price && (
                                  <p className="text-[10px] text-slate-500 line-through">
                                    ₹{med.mrp}
                                  </p>
                                )}
                              </div>

                              {inCartQty === 0 ? (
                                <button
                                  type="button"
                                  onClick={() => handleAddToCart(med)}
                                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 active:scale-95 transition cursor-pointer"
                                >
                                  <Plus className="h-3.5 w-3.5" /> Add
                                </button>
                              ) : (
                                <div className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 p-1 text-slate-950">
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateQty(med.id, -1)}
                                    className="flex h-6 w-6 items-center justify-center rounded-lg hover:bg-slate-950/15 cursor-pointer"
                                    aria-label={`Remove one ${med.name}`}
                                  >
                                    <Minus className="h-3 w-3" />
                                  </button>
                                  <span className="w-4 text-center text-xs font-extrabold tabular-nums">
                                    {inCartQty}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateQty(med.id, 1)}
                                    className="flex h-6 w-6 items-center justify-center rounded-lg hover:bg-slate-950/15 cursor-pointer"
                                    aria-label={`Add one more ${med.name}`}
                                  >
                                    <Plus className="h-3 w-3" />
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                      {instantSearchMatches.length > 6 && (
                        <a
                          href="#catalog"
                          className="block text-center pt-1 text-xs font-semibold text-emerald-400 hover:underline"
                        >
                          + {instantSearchMatches.length - 6} more matching medicines in catalog
                          below ↓
                        </a>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* 3-Step Animated Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                <div className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-[#0D1916]/90 px-3.5 py-2.5 transition hover:-translate-y-0.5 hover:border-emerald-400/40">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-xs font-extrabold text-emerald-300">
                    1
                  </span>
                  <div className="text-xs">
                    <p className="font-bold text-white">Select Medicines</p>
                    <p className="text-[11px] text-slate-400">Catalog or custom request</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-[#0D1916]/90 px-3.5 py-2.5 transition hover:-translate-y-0.5 hover:border-emerald-400/40">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-xs font-extrabold text-emerald-300">
                    2
                  </span>
                  <div className="text-xs">
                    <p className="font-bold text-white">Instant Alert</p>
                    <p className="text-[11px] text-slate-400">WhatsApp &amp; Email sent</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-[#0D1916]/90 px-3.5 py-2.5 transition hover:-translate-y-0.5 hover:border-amber-400/40">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-400/15 text-xs font-extrabold text-amber-300">
                    3
                  </span>
                  <div className="text-xs">
                    <p className="font-bold text-white">1-Day Siliguri Drop</p>
                    <p className="text-[11px] text-slate-400">Cash or UPI at doorstep</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Promise & GPS Card */}
            <div className="animate-fade-up lg:col-span-5 min-w-0" style={{ animationDelay: "100ms" }}>
              <div className="lg:animate-float-gentle rounded-3xl border border-emerald-500/20 bg-[#0D1916] p-4 sm:p-6 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.7)] space-y-4 sm:space-y-5 min-w-0">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                      Siliguri Area Coverage
                    </p>
                    <h2 className="text-lg font-extrabold text-white mt-0.5">
                      1-Day Delivery Checker
                    </h2>
                  </div>
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
                    <Clock className="h-5 w-5" />
                  </div>
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <label className="block text-xs font-semibold text-slate-300">
                      Select Local Area or Detect GPS
                    </label>
                    <button
                      type="button"
                      onClick={handleDetectStorefrontLocation}
                      disabled={detectingGeo}
                      className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 hover:text-emerald-300 hover:underline disabled:opacity-60 cursor-pointer"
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
                    className="w-full max-w-full min-w-0 truncate rounded-xl border border-white/15 bg-[#081210] px-3 sm:px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-white focus:border-emerald-400 focus:outline-none"
                  >
                    {LOCAL_DELIVERY_ZONES.map((zone) => (
                      <option
                        key={zone.pincode}
                        value={zone.pincode}
                        className="bg-[#0D1916] text-white"
                      >
                        {zone.area} — {zone.pincode}
                      </option>
                    ))}
                  </select>
                  {geoError && (
                    <p className="mt-1.5 text-[11px] text-rose-400">{geoError}</p>
                  )}
                  {geoLocation && (
                    <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-200">
                      <span className="truncate font-medium">
                        GPS Pin Attached:{" "}
                        {geoSuggestion?.locality ||
                          `${geoLocation.lat.toFixed(4)}, ${geoLocation.lng.toFixed(4)}`}
                      </span>
                      <a
                        href={geoLocation.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 font-bold text-emerald-300 hover:underline"
                      >
                        Map <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}
                </div>

                <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-3.5 sm:p-4 flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-white">
                      Serviceable: {activeZone.eta}
                    </p>
                    <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                      Pay via Cash or UPI at your doorstep. Address &amp; medicine slip sent
                      directly on WhatsApp &amp; Email.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-0.5 text-center">
                  <div className="rounded-xl bg-[#081210] border border-white/10 py-2.5 px-2">
                    <p className="text-sm font-extrabold text-white">24 Hr</p>
                    <p className="text-[11px] text-slate-400">Max Delivery</p>
                  </div>
                  <div className="rounded-xl bg-[#081210] border border-white/10 py-2.5 px-2">
                    <p className="text-sm font-extrabold text-white">100%</p>
                    <p className="text-[11px] text-slate-400">Genuine Meds</p>
                  </div>
                  <div className="rounded-xl bg-amber-400/10 border border-amber-400/25 py-2.5 px-2">
                    <p className="text-sm font-extrabold text-amber-300 tabular-nums">₹0</p>
                    <p className="text-[11px] text-amber-200/90">Fee ₹499+</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Catalog Section */}
      <main id="catalog" className="mx-auto w-full max-w-7xl flex-1 px-3.5 sm:px-6 py-7 sm:py-10 space-y-6 min-w-0">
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
                      ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-bold shadow-sm"
                      : "border border-white/10 bg-[#0D1916] text-slate-300 hover:border-emerald-400/40 hover:text-emerald-300"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 shrink-0 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyNonRx}
              onChange={(e) => setOnlyNonRx(e.target.checked)}
              className="h-4 w-4 rounded accent-emerald-500"
            />
            Hide Rx-only medicines
          </label>
        </div>

        {/* Results Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg sm:text-xl font-extrabold text-white">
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
              className="text-xs font-semibold text-emerald-400 hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Medicine Grid */}
        {filteredMedicines.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-[#0D1916] p-8 sm:p-10 text-center space-y-3">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-300">
              <Pill className="h-7 w-7" />
            </div>
            <h3 className="text-lg font-bold text-white">
              Need &ldquo;{searchQuery}&rdquo;? We can still deliver it in 1 day!
            </h3>
            <p className="mx-auto max-w-md text-sm text-slate-400">
              Add it as a custom medicine request and our local pharmacist will confirm &amp; deliver
              it right to your home.
            </p>
            <button
              type="button"
              onClick={() => setIsCustomModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-3 text-sm font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-500 transition cursor-pointer"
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
                  className="animate-fade-up min-w-0 group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0D1916] p-4 sm:p-5 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.6)] transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400/40 hover:bg-[#10211D]"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-1.5">
                      <span className="inline-flex items-center rounded-lg bg-emerald-500/15 border border-emerald-400/25 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                        {med.category}
                      </span>
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        {med.popular && (
                          <span className="rounded-md bg-amber-400/15 border border-amber-400/25 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                            Popular
                          </span>
                        )}
                        {med.rxRequired && (
                          <span className="rounded-md bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                            Rx
                          </span>
                        )}
                        <span className="rounded-md bg-white/8 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                          {med.dosageForm}
                        </span>
                      </div>
                    </div>

                    <h3 className="mt-3 text-base font-extrabold text-white group-hover:text-emerald-300 transition-colors">
                      {med.name}
                    </h3>
                    <p className="text-xs font-medium text-slate-400 mt-0.5">{med.genericName}</p>
                    <p className="mt-2 text-xs text-slate-300/90 line-clamp-2 leading-relaxed">
                      {med.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-white/10 flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-slate-400 truncate">
                        {med.brand} • {med.packSize}
                      </p>
                      <div className="mt-0.5 flex items-baseline gap-2 tabular-nums">
                        <span className="text-lg font-extrabold text-white">₹{med.price}</span>
                        {med.mrp > med.price && (
                          <>
                            <span className="text-xs text-slate-500 line-through">₹{med.mrp}</span>
                            <span className="text-[11px] font-bold text-emerald-400">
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
                        className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 px-3.5 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 hover:border-emerald-400 active:scale-[0.95] transition cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add
                      </button>
                    ) : (
                      <div className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-emerald-500 p-1 text-slate-950 shadow-xs transition">
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(med.id, -1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-slate-950/15 active:scale-90 transition cursor-pointer"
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
                          className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-slate-950/15 active:scale-90 transition cursor-pointer"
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
        <section className="rounded-3xl border border-emerald-500/25 bg-gradient-to-r from-[#07382B] via-[#0B4F3E] to-[#062C22] p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 shadow-xl shadow-black/40">
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
              All Medicines Available
            </p>
            <h3 className="text-lg sm:text-xl font-extrabold">
              Can&apos;t find a specific tablet, syrup, or prescription item?
            </h3>
            <p className="text-sm text-emerald-100/90 max-w-2xl">
              Type any medicine name and add it to your cart. When you place your order, our store
              receives the full medicine list &amp; delivery address directly on WhatsApp and Email.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto shrink-0">
            <button
              type="button"
              onClick={() => setIsRxModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-300/50 bg-amber-400/20 px-5 py-3 text-sm font-bold text-amber-200 hover:bg-amber-400/30 transition cursor-pointer"
            >
              <FileImage className="h-4 w-4" /> Upload Prescription
            </button>
            <button
              type="button"
              onClick={() => setIsCustomModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-sm hover:bg-emerald-300 transition cursor-pointer"
            >
              <FilePlus2 className="h-4 w-4" /> Request Custom Medicine
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer
        className={`border-t border-white/10 bg-[#08120F] pt-8 px-4 sm:px-6 ${
          cartCount > 0 ? "pb-24 sm:pb-8" : "pb-8"
        }`}
      >
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <MedgharLogo size="sm" />
          <div className="flex flex-wrap items-center gap-4 sm:gap-5 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-400" /> Licensed Siliguri Dispensing
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-4 w-4 text-emerald-400" /> 1-Day Delivery Across Siliguri
            </span>
          </div>
        </div>
      </footer>

      {/* Floating Mobile Cart Bar */}
      {cartCount > 0 && !isCartOpen && (
        <div className="fixed bottom-4 left-4 right-4 z-40 sm:hidden">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="flex w-full items-center justify-between rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-3.5 text-slate-950 shadow-2xl cursor-pointer"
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
        initialStep={preferredCartStep}
        cartItems={cartItems}
        customMedicines={customMedicines}
        prescriptions={prescriptions}
        prescriptionNote={prescriptionNote}
        selectedPincode={selectedPincode}
        initialGeoLocation={geoLocation}
        initialGeoSuggestion={geoSuggestion}
        onUpdateQty={handleUpdateQty}
        onRemoveCustom={handleRemoveCustomMedicine}
        onAddPrescriptions={handleAddPrescriptions}
        onRemovePrescription={handleRemovePrescription}
        onChangePrescriptionNote={setPrescriptionNote}
        onClearCart={handleClearCart}
        onOpenCustomModal={() => setIsCustomModalOpen(true)}
        onOpenRxModal={() => setIsRxModalOpen(true)}
      />

      {isCustomModalOpen && (
        <CustomMedicineModal
          isOpen={isCustomModalOpen}
          initialName={instantSearchMatches.length === 0 ? searchQuery : ""}
          onClose={() => setIsCustomModalOpen(false)}
          onAddCustomMedicine={handleAddCustomMedicine}
        />
      )}

      {isRxModalOpen && (
        <PrescriptionModal
          isOpen={isRxModalOpen}
          onClose={() => setIsRxModalOpen(false)}
          prescriptions={prescriptions}
          prescriptionNote={prescriptionNote}
          onChangeNote={setPrescriptionNote}
          onAddPrescriptions={handleAddPrescriptions}
          onRemovePrescription={handleRemovePrescription}
          onProceedToCheckout={() => {
            setPreferredCartStep(
              cartItems.length === 0 && customMedicines.length === 0 ? "checkout" : "cart"
            );
            setIsCartOpen(true);
          }}
        />
      )}
    </div>
  );
}
