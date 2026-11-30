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
  Info,
  PackageCheck,
  ChevronRight,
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
import { DELIVERY_PROMISE, DELIVERY_PROMISE_FULL } from "@/lib/delivery-config";
import { MedgharLogo } from "./MedgharLogo";
import { CartDrawer } from "./CartDrawer";
import { CustomMedicineModal } from "./CustomMedicineModal";
import { PrescriptionModal } from "./PrescriptionModal";
import { ProductDetailModal } from "./ProductDetailModal";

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
  const [selectedProductForModal, setSelectedProductForModal] = useState<Medicine | null>(null);
  const [preferredCartStep, setPreferredCartStep] = useState<"cart" | "checkout">("cart");
  const [geoLocation, setGeoLocation] = useState<GeoLocationData | null>(null);
  const [geoSuggestion, setGeoSuggestion] = useState<DetectedLocationResult["suggestion"]>(null);
  const [detectingGeo, setDetectingGeo] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [useGpsAsActive, setUseGpsAsActive] = useState(false);

  const handleDetectStorefrontLocation = async () => {
    setGeoError(null);
    setDetectingGeo(true);
    try {
      const result = await detectBrowserLocation();
      setGeoLocation(result.location);
      setGeoSuggestion(result.suggestion);
      setUseGpsAsActive(true);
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
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-slate-50 text-slate-800">
      {/* Top Announcement Strip */}
      <div className="border-b border-emerald-100 bg-emerald-700 text-white text-[11px] sm:text-xs py-2 px-3 sm:px-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 font-medium min-w-0">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-300" />
            </span>
            <span className="leading-snug">
              <strong className="text-white font-bold">{DELIVERY_PROMISE}</strong> across Siliguri •
              Free delivery on orders above ₹499
            </span>
          </div>
          <div className="flex items-center gap-4 text-emerald-100">
            <Link
              href="/track"
              className="inline-flex items-center gap-1.5 font-bold hover:text-white underline underline-offset-2"
            >
              <PackageCheck className="h-3.5 w-3.5 text-amber-300" /> Track My Order
            </Link>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-emerald-100">
              <BellRing className="h-3.5 w-3.5 text-amber-300" /> WhatsApp &amp; Email Updates
            </span>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md shadow-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 py-2.5 sm:py-3.5 min-w-0">
          <Link href="/" className="min-w-0 shrink-0">
            <MedgharLogo size="sm" />
          </Link>

          {/* Local Area Selector Pill (Desktop) */}
          <div className="hidden lg:flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/70 px-3.5 py-1.5 text-xs">
            <MapPin className="h-3.5 w-3.5 text-emerald-600" />
            <span className="font-semibold text-slate-600">Siliguri Area:</span>
            {useGpsAsActive && geoSuggestion ? (
              <div className="flex items-center gap-1.5">
                <span className="max-w-[200px] truncate font-bold text-emerald-950">
                  {geoSuggestion.locality || geoSuggestion.displayName}
                </span>
                <button
                  type="button"
                  onClick={() => setUseGpsAsActive(false)}
                  className="text-[10px] text-emerald-700 underline font-semibold hover:text-emerald-900 cursor-pointer"
                >
                  Change
                </button>
              </div>
            ) : (
              <select
                value={selectedPincode}
                onChange={(e) => {
                  setSelectedPincode(e.target.value);
                  setUseGpsAsActive(false);
                }}
                aria-label="Select Siliguri delivery area"
                className="bg-transparent font-bold text-emerald-900 focus:outline-none cursor-pointer max-w-[240px] truncate"
              >
                {LOCAL_DELIVERY_ZONES.map((zone) => (
                  <option key={zone.pincode} value={zone.pincode} className="bg-white text-slate-800">
                    {zone.area} ({zone.pincode})
                  </option>
                ))}
              </select>
            )}
            <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
              12 Hours
            </span>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <Link
              href="/track"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 transition cursor-pointer"
            >
              <PackageCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>Track Order</span>
            </Link>

            <button
              type="button"
              onClick={() => setIsRxModalOpen(true)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 sm:px-3.5 py-2 text-xs font-semibold transition cursor-pointer shrink-0 ${
                prescriptions.length > 0
                  ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
                  : "border-emerald-200 bg-emerald-50 text-emerald-800 hover:border-emerald-300 hover:bg-emerald-100"
              }`}
            >
              <FileImage className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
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
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 transition cursor-pointer shadow-xs"
            >
              <FilePlus2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>Request Any Medicine</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPreferredCartStep("cart");
                setIsCartOpen(true);
              }}
              className="inline-flex items-center gap-1.5 sm:gap-2 rounded-xl bg-emerald-600 px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-md shadow-emerald-700/20 hover:bg-emerald-500 transition cursor-pointer shrink-0"
            >
              <ShoppingCart className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Cart</span>
              <span className="rounded-lg bg-emerald-800/40 px-1.5 sm:px-2 py-0.5 text-xs font-extrabold tabular-nums">
                {cartCount}
              </span>
              {cartTotal > 0 && (
                <span className="hidden sm:inline border-l border-emerald-500 pl-2 tabular-nums">
                  ₹{cartTotal}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-emerald-50/70 via-white to-slate-50">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 py-8 sm:py-12 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            <div className="animate-fade-up lg:col-span-7 min-w-0 space-y-4 sm:space-y-5">
              <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-emerald-200 bg-emerald-100/60 px-3.5 py-1.5 text-[11px] sm:text-xs font-semibold text-emerald-900 shadow-xs">
                <Sparkles className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span className="truncate">Siliguri&apos;s Trusted Local Online Pharmacy</span>
              </div>

              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.16]">
                Every medicine Siliguri needs, delivered{" "}
                <span className="text-emerald-700 underline decoration-emerald-300 decoration-wavy underline-offset-6">
                  within 12 hours.
                </span>
              </h1>

              <p className="max-w-2xl text-sm sm:text-base text-slate-600 leading-relaxed">
                {DELIVERY_PROMISE_FULL} Serving Sevoke Road, Pradhan Nagar, Hakim Para, Matigara,
                Shivmandir &amp; all local wards. Direct Cash on Delivery or Dynamic UPI QR.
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
                    className="w-full rounded-2xl border border-slate-300 bg-white pl-10 pr-10 py-3.5 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-500/15 transition"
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
                <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsRxModalOpen(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3.5 text-sm font-bold text-amber-900 hover:bg-amber-100 shadow-xs transition cursor-pointer shrink-0"
                  >
                    <FileImage className="h-4 w-4 text-amber-700" />
                    {prescriptions.length > 0
                      ? `Rx (${prescriptions.length})`
                      : "Upload Prescription"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCustomModalOpen(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3.5 text-sm font-bold text-emerald-900 hover:bg-emerald-100 shadow-xs transition cursor-pointer shrink-0"
                  >
                    <FilePlus2 className="h-4 w-4 text-emerald-700" />
                    Add Unlisted Medicine
                  </button>
                </div>
              </div>

              {/* Instant Live Search Results */}
              {searchQuery.trim().length > 0 && (
                <div className="animate-fade-up rounded-2xl border border-emerald-200 bg-white p-3.5 sm:p-4 shadow-xl space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
                      <Search className="h-3.5 w-3.5 text-emerald-600" />
                      <span>
                        Instant Matches for &ldquo;{searchQuery.trim()}&rdquo; (
                        {instantSearchMatches.length})
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      {instantSearchMatches.length > 0 && (
                        <a
                          href="#catalog"
                          className="font-semibold text-slate-600 hover:text-emerald-700"
                        >
                          View in catalog ↓
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        className="font-semibold text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        Clear
                      </button>
                    </div>
                  </div>

                  {instantSearchMatches.length === 0 ? (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-1">
                      <div className="text-xs">
                        <p className="font-bold text-slate-900">
                          Not listed in catalog? We still deliver &ldquo;{searchQuery.trim()}&rdquo; within 12 hours!
                        </p>
                        <p className="text-slate-500 mt-0.5">
                          Add it directly as a request and our licensed Siliguri pharmacist will arrange it.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsCustomModalOpen(true)}
                        className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition cursor-pointer shadow-xs"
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
                            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-2.5 sm:p-3 hover:border-emerald-300 hover:bg-emerald-50/30 transition"
                          >
                            <div
                              className="min-w-0 flex-1 cursor-pointer"
                              onClick={() => setSelectedProductForModal(med)}
                            >
                              <div className="flex flex-wrap items-center gap-1.5">
                                <p className="text-xs sm:text-sm font-bold text-slate-900 truncate hover:text-emerald-700">
                                  {med.name}
                                </p>
                                {med.rxRequired && (
                                  <span className="rounded bg-amber-100 border border-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                                    Rx Required
                                  </span>
                                )}
                                <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-slate-700">
                                  {med.category}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 truncate mt-0.5">
                                {med.composition || med.genericName} • {med.packSize}
                              </p>
                            </div>

                            <div className="flex items-center gap-2.5 shrink-0">
                              <div className="text-right tabular-nums">
                                <p className="text-sm font-extrabold text-slate-900">₹{med.price}</p>
                                {med.mrp > med.price && (
                                  <p className="text-[10px] text-slate-400 line-through">
                                    ₹{med.mrp}
                                  </p>
                                )}
                              </div>

                              {inCartQty === 0 ? (
                                <button
                                  type="button"
                                  onClick={() => handleAddToCart(med)}
                                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500 active:scale-95 transition cursor-pointer shadow-xs"
                                >
                                  <Plus className="h-3.5 w-3.5" /> Add
                                </button>
                              ) : (
                                <div className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 p-1 text-white shadow-xs">
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateQty(med.id, -1)}
                                    className="flex h-6 w-6 items-center justify-center rounded-lg hover:bg-emerald-700 cursor-pointer"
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
                                    className="flex h-6 w-6 items-center justify-center rounded-lg hover:bg-emerald-700 cursor-pointer"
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
                          className="block text-center pt-1 text-xs font-bold text-emerald-700 hover:underline"
                        >
                          + {instantSearchMatches.length - 6} more matching medicines in catalog below ↓
                        </a>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* 3-Step Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                <div className="flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-xs transition hover:border-emerald-300">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-xs font-extrabold text-emerald-800">
                    1
                  </span>
                  <div className="text-xs">
                    <p className="font-bold text-slate-900">Select Medicines</p>
                    <p className="text-[11px] text-slate-500">Catalog or custom request</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-xs transition hover:border-emerald-300">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-xs font-extrabold text-emerald-800">
                    2
                  </span>
                  <div className="text-xs">
                    <p className="font-bold text-slate-900">Order Confirmed</p>
                    <p className="text-[11px] text-slate-500">Pharmacist Rx verification</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/50 px-3.5 py-2.5 shadow-xs transition hover:border-emerald-300">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-xs font-extrabold text-white">
                    3
                  </span>
                  <div className="text-xs">
                    <p className="font-bold text-emerald-950">12-Hour Siliguri Drop</p>
                    <p className="text-[11px] text-emerald-800">COD or Dynamic UPI QR</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Promise & GPS Card */}
            <div className="animate-fade-up lg:col-span-5 min-w-0" style={{ animationDelay: "100ms" }}>
              <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xl shadow-slate-200/50 space-y-4 sm:space-y-5 min-w-0">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                      Siliguri Local Coverage
                    </p>
                    <h2 className="text-lg font-extrabold text-slate-900 mt-0.5">
                      Serviceability &amp; SLA Checker
                    </h2>
                  </div>
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700">
                    <Clock className="h-5 w-5" />
                  </div>
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Delivery Address / Coverage Area
                    </label>
                    <button
                      type="button"
                      onClick={handleDetectStorefrontLocation}
                      disabled={detectingGeo}
                      className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline disabled:opacity-60 cursor-pointer"
                    >
                      {detectingGeo ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Detecting Current Location...
                        </>
                      ) : (
                        <>
                          <LocateFixed className="h-3.5 w-3.5" /> Use Current Location
                        </>
                      )}
                    </button>
                  </div>

                  {geoLocation && useGpsAsActive ? (
                    <div className="rounded-2xl border-2 border-emerald-500 bg-emerald-50/90 p-3.5 space-y-2 shadow-xs animate-fade-up">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2 min-w-0">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white mt-0.5">
                            <MapPin className="h-3.5 w-3.5" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                              Current Detected Location
                            </p>
                            <p className="text-xs sm:text-sm font-extrabold text-slate-900 leading-snug break-words">
                              {geoSuggestion?.displayName ||
                                geoSuggestion?.addressLine ||
                                `${geoLocation.lat.toFixed(4)}, ${geoLocation.lng.toFixed(4)}`}
                            </p>
                            {geoSuggestion?.locality && (
                              <p className="text-[11px] text-emerald-950 font-semibold mt-0.5">
                                {geoSuggestion.locality} {geoSuggestion.pincode ? `— ${geoSuggestion.pincode}` : ""}
                              </p>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setUseGpsAsActive(false)}
                          className="shrink-0 text-[11px] font-bold text-slate-500 hover:text-slate-800 underline cursor-pointer"
                        >
                          Change
                        </button>
                      </div>

                      <div className="flex items-center justify-between border-t border-emerald-200/60 pt-2 text-[11px]">
                        <span className="text-emerald-800 font-medium">
                          GPS Coordinates: {geoLocation.lat.toFixed(4)}, {geoLocation.lng.toFixed(4)}
                        </span>
                        <a
                          href={geoLocation.googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline"
                        >
                          View on Map <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <select
                        value={selectedPincode}
                        onChange={(e) => {
                          setSelectedPincode(e.target.value);
                          setUseGpsAsActive(false);
                        }}
                        className="w-full max-w-full min-w-0 truncate rounded-xl border border-slate-300 bg-slate-50 px-3 sm:px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
                      >
                        {LOCAL_DELIVERY_ZONES.map((zone) => (
                          <option
                            key={zone.pincode}
                            value={zone.pincode}
                            className="bg-white text-slate-900"
                          >
                            {zone.area} — {zone.pincode}
                          </option>
                        ))}
                      </select>

                      {geoLocation && (
                        <button
                          type="button"
                          onClick={() => setUseGpsAsActive(true)}
                          className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                        >
                          <MapPin className="h-3 w-3" /> Switch back to detected GPS location
                        </button>
                      )}
                    </div>
                  )}

                  {geoError && (
                    <p className="mt-1.5 text-[11px] text-rose-600">{geoError}</p>
                  )}
                </div>

                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 sm:p-4 flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-emerald-950">
                      Serviceable: Delivery within 12 Hours
                    </p>
                    {useGpsAsActive && geoSuggestion ? (
                      <p className="text-xs text-emerald-900 font-semibold mt-0.5">
                        Delivering directly to your location in{" "}
                        <strong className="text-emerald-950">{geoSuggestion.locality || geoSuggestion.displayName}</strong>.
                      </p>
                    ) : (
                      <p className="text-xs text-slate-600 mt-0.5">
                        Delivering to <strong className="text-slate-800">{activeZone.area} ({activeZone.pincode})</strong>.
                      </p>
                    )}
                    <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                      12-Hour delivery countdown begins once order is confirmed and prescription (if required) is verified by our pharmacist.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-0.5 text-center">
                  <div className="rounded-xl bg-slate-50 border border-slate-200 py-2.5 px-2">
                    <p className="text-sm font-extrabold text-slate-900">12 Hours</p>
                    <p className="text-[11px] text-slate-500">Fixed SLA</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200 py-2.5 px-2">
                    <p className="text-sm font-extrabold text-slate-900">100%</p>
                    <p className="text-[11px] text-slate-500">Genuine Meds</p>
                  </div>
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 py-2.5 px-2">
                    <p className="text-sm font-extrabold text-emerald-800 tabular-nums">₹0</p>
                    <p className="text-[11px] text-emerald-700">Orders ₹499+</p>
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
                      ? "bg-emerald-600 text-white font-bold shadow-xs"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:text-emerald-700"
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
              className="h-4 w-4 rounded accent-emerald-600"
            />
            Hide Rx-only medicines
          </label>
        </div>

        {/* Results Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
            {selectedCategory === "All" ? "All Available Medicines" : selectedCategory}
            <span className="ml-2 text-sm font-semibold text-slate-500 tabular-nums">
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
              className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Medicine Grid */}
        {filteredMedicines.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-10 text-center space-y-3 shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <Pill className="h-7 w-7" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              Need &ldquo;{searchQuery}&rdquo;? We can still deliver it within 12 hours!
            </h3>
            <p className="mx-auto max-w-md text-sm text-slate-500">
              Add it as a custom medicine request and our Siliguri pharmacist will confirm &amp; deliver
              it right to your home.
            </p>
            <button
              type="button"
              onClick={() => setIsCustomModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-500 transition cursor-pointer shadow-sm"
            >
              <Plus className="h-4 w-4" /> Add &ldquo;{searchQuery || "Custom Medicine"}&rdquo; to Order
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
                  className="animate-fade-up min-w-0 group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-md"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-1.5">
                      <span className="inline-flex items-center rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                        {med.category}
                      </span>
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        {med.popular && (
                          <span className="rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                            Popular
                          </span>
                        )}
                        {med.rxRequired && (
                          <span className="rounded-md bg-rose-50 border border-rose-200 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                            {med.scheduleCategory ? `Schedule ${med.scheduleCategory}` : "Rx Required"}
                          </span>
                        )}
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                          {med.dosageForm}
                        </span>
                      </div>
                    </div>

                    <h3
                      onClick={() => setSelectedProductForModal(med)}
                      className="mt-3 text-base font-extrabold text-slate-900 group-hover:text-emerald-700 transition-colors cursor-pointer flex items-center justify-between"
                    >
                      <span>{med.name}</span>
                      <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-600 transition" />
                    </h3>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">
                      {med.composition || med.genericName}
                    </p>
                    <p className="mt-2 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {med.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-slate-500 truncate">
                        {med.brand} • {med.packSize}
                      </p>
                      <div className="mt-0.5 flex items-baseline gap-2 tabular-nums">
                        <span className="text-lg font-extrabold text-slate-900">₹{med.price}</span>
                        {med.mrp > med.price && (
                          <>
                            <span className="text-xs text-slate-400 line-through">₹{med.mrp}</span>
                            <span className="text-[11px] font-bold text-emerald-700">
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
                        className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-300 px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 active:scale-[0.95] transition cursor-pointer shadow-xs"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add
                      </button>
                    ) : (
                      <div className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-emerald-600 p-1 text-white shadow-xs transition">
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(med.id, -1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-emerald-700 active:scale-90 transition cursor-pointer"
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
                          className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-emerald-700 active:scale-90 transition cursor-pointer"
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
        <section className="rounded-3xl border border-emerald-200 bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 shadow-lg">
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
              All Medicines Available in Siliguri
            </p>
            <h3 className="text-lg sm:text-xl font-extrabold">
              Can&apos;t find a specific tablet, syrup, or prescription item?
            </h3>
            <p className="text-sm text-emerald-100 max-w-2xl">
              Type any medicine name or upload your prescription slip. We deliver within 12 hours across Siliguri with Cash on Delivery or Dynamic UPI QR.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto shrink-0">
            <button
              type="button"
              onClick={() => setIsRxModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-amber-300 transition cursor-pointer shadow-md"
            >
              <FileImage className="h-4 w-4" /> Upload Prescription
            </button>
            <button
              type="button"
              onClick={() => setIsCustomModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-900 shadow-md hover:bg-slate-100 transition cursor-pointer"
            >
              <FilePlus2 className="h-4 w-4 text-emerald-700" /> Request Custom Medicine
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer
        className={`border-t border-slate-200 bg-white pt-10 px-4 sm:px-6 ${
          cartCount > 0 ? "pb-24 sm:pb-10" : "pb-10"
        }`}
      >
        <div className="mx-auto max-w-7xl flex flex-col space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
            <div>
              <MedgharLogo size="sm" />
              <p className="text-xs text-slate-500 mt-2 max-w-md">
                Licensed local online pharmacy serving Siliguri, West Bengal. Registered pharmacist dispensing, verified batch medicines, and guaranteed delivery within 12 hours.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <ShieldCheck className="h-4 w-4 text-emerald-600" /> Licensed Siliguri Dispensing
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Clock className="h-4 w-4 text-emerald-600" /> Delivery Within 12 Hours
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Truck className="h-4 w-4 text-emerald-600" /> COD &amp; Dynamic UPI QR
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} MED GHAR (medghar.in). All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-4 font-medium">
              <Link href="/delivery-policy" className="hover:text-emerald-700 transition">
                12-Hour Delivery Policy
              </Link>
              <Link href="/terms" className="hover:text-emerald-700 transition">
                Terms &amp; Conditions
              </Link>
              <Link href="/privacy" className="hover:text-emerald-700 transition">
                Privacy Policy
              </Link>
              <Link href="/track" className="hover:text-emerald-700 transition">
                Track Order
              </Link>
              <Link href="/admin" className="hover:text-emerald-700 transition">
                Admin
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Mobile Cart Bar */}
      {cartCount > 0 && !isCartOpen && (
        <div className="fixed bottom-4 left-4 right-4 z-40 sm:hidden">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="flex w-full items-center justify-between rounded-2xl bg-emerald-600 px-5 py-3.5 text-white shadow-2xl shadow-emerald-900/40 cursor-pointer active:scale-98 transition"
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

      {/* Product Detail Modal */}
      {selectedProductForModal && (
        <ProductDetailModal
          medicine={selectedProductForModal}
          onClose={() => setSelectedProductForModal(null)}
          onAddToCart={(med) => {
            handleAddToCart(med);
            setSelectedProductForModal(null);
          }}
          inCartQty={cart[selectedProductForModal.id]?.quantity || 0}
        />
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
