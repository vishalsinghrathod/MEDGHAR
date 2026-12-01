"use client";

import React, { useEffect, useMemo, useState } from "react";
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
  PackageCheck,
  ChevronRight,
  Flame,
  User,
  Mail,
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
import { ProductDetailModal } from "./ProductDetailModal";
import { LanguageSelector } from "./LanguageSelector";
import { useLanguage } from "./LanguageContext";

interface MedicineStorefrontProps {
  initialMedicines?: Medicine[];
}

export function MedicineStorefront({ initialMedicines }: MedicineStorefrontProps) {
  const { t } = useLanguage();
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
  const [cartHydrated, setCartHydrated] = useState(false);

  // Restore cart and custom items from localStorage on first load
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("medghar_cart_items");
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (parsed && typeof parsed === "object") {
          setCart(parsed);
        }
      }
      const savedCustom = localStorage.getItem("medghar_custom_medicines");
      if (savedCustom) {
        const parsedCustom = JSON.parse(savedCustom);
        if (Array.isArray(parsedCustom)) {
          setCustomMedicines(parsedCustom);
        }
      }
      const savedNote = localStorage.getItem("medghar_rx_note");
      if (savedNote) {
        setPrescriptionNote(savedNote);
      }
    } catch {
      // Ignore localStorage errors
    } finally {
      setCartHydrated(true);
    }
  }, []);

  // Save cart to localStorage whenever it changes (after initial hydration)
  useEffect(() => {
    if (!cartHydrated) return;
    try {
      if (Object.keys(cart).length === 0) {
        localStorage.removeItem("medghar_cart_items");
      } else {
        localStorage.setItem("medghar_cart_items", JSON.stringify(cart));
      }
    } catch {
      // Ignore storage quota/permission issues
    }
  }, [cart, cartHydrated]);

  // Save custom medicines to localStorage
  useEffect(() => {
    if (!cartHydrated) return;
    try {
      if (customMedicines.length === 0) {
        localStorage.removeItem("medghar_custom_medicines");
      } else {
        localStorage.setItem("medghar_custom_medicines", JSON.stringify(customMedicines));
      }
    } catch {
      // Ignore
    }
  }, [customMedicines, cartHydrated]);

  // Save prescription note
  useEffect(() => {
    if (!cartHydrated) return;
    try {
      if (!prescriptionNote) {
        localStorage.removeItem("medghar_rx_note");
      } else {
        localStorage.setItem("medghar_rx_note", prescriptionNote);
      }
    } catch {
      // Ignore
    }
  }, [prescriptionNote, cartHydrated]);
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
    try {
      localStorage.removeItem("medghar_cart_items");
      localStorage.removeItem("medghar_custom_medicines");
      localStorage.removeItem("medghar_rx_note");
    } catch {
      // ignore
    }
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
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-[#060D0B] text-slate-100">
      {/* Top Announcement Strip */}
      <div className="border-b border-emerald-500/20 bg-gradient-to-r from-[#031E16] via-[#063326] to-[#031E16] text-emerald-200 text-[11px] sm:text-xs py-2 px-3 sm:px-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 font-medium min-w-0">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            <span className="leading-snug">
              <strong className="text-white font-bold">{t.nav.deliveryPromise}</strong>{" "}
              {t.nav.acrossSiliguri} • {t.nav.freeDeliveryAbove}
            </span>
          </div>
          <div className="flex items-center gap-4 text-emerald-300">
            <Link
              href="/track"
              className="inline-flex items-center gap-1.5 font-bold hover:text-white underline underline-offset-2 transition whitespace-nowrap"
            >
              <PackageCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" /> {t.nav.trackMyOrder}
            </Link>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-emerald-200/80 whitespace-nowrap">
              <BellRing className="h-3.5 w-3.5 text-amber-300 shrink-0" /> {t.nav.whatsappEmailUpdates}
            </span>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-emerald-950/60 bg-[#081512]/90 backdrop-blur-md shadow-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-3 px-3 sm:px-5 lg:px-6 py-2.5 sm:py-3.5 min-w-0">
          <Link href="/" className="min-w-0 shrink-0">
            <MedgharLogo size="sm" theme="dark" />
          </Link>

          {/* Local Area Selector Pill (Desktop) */}
          <div className="hidden lg:flex items-center gap-1.5 xl:gap-2 rounded-full border border-emerald-500/30 bg-[#0B211A] px-3 py-1.5 text-xs shadow-inner min-w-0 max-w-[230px] xl:max-w-[330px] shrink">
            <MapPin className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
            <span className="hidden xl:inline font-semibold text-slate-300 shrink-0 whitespace-nowrap">
              {t.nav.siliguriArea}
            </span>
            {useGpsAsActive && geoSuggestion ? (
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="max-w-[130px] xl:max-w-[175px] truncate font-bold text-emerald-200">
                  {geoSuggestion.locality || geoSuggestion.displayName}
                </span>
                <button
                  type="button"
                  onClick={() => setUseGpsAsActive(false)}
                  className="text-[10px] text-emerald-400 underline font-semibold hover:text-emerald-300 cursor-pointer shrink-0"
                >
                  {t.nav.change}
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
                className="bg-transparent font-bold text-white focus:outline-none cursor-pointer min-w-0 max-w-[140px] xl:max-w-[190px] truncate"
              >
                {LOCAL_DELIVERY_ZONES.map((zone) => (
                  <option key={zone.pincode} value={zone.pincode} className="bg-[#091A14] text-white">
                    {zone.area} ({zone.pincode})
                  </option>
                ))}
              </select>
            )}
            <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-extrabold text-slate-950 shadow-md shrink-0 whitespace-nowrap">
              {t.nav.hoursBadge}
            </span>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <LanguageSelector />

            <Link
              href="/track"
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-[#0C1D18] px-2.5 lg:px-3 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-400/50 hover:bg-[#122A22] transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <PackageCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              <span>{t.nav.trackOrder}</span>
            </Link>

            <button
              type="button"
              onClick={() => setIsRxModalOpen(true)}
              className={`inline-flex items-center gap-1 sm:gap-1.5 rounded-xl border px-2 sm:px-3 py-2 text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
                prescriptions.length > 0
                  ? "border-amber-400/50 bg-amber-400/15 text-amber-200 hover:bg-amber-400/25"
                  : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:border-emerald-400/60 hover:bg-emerald-500/20"
              }`}
            >
              <FileImage className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              <span className="sm:hidden">
                {prescriptions.length > 0
                  ? `${t.nav.rxShortCount} (${prescriptions.length})`
                  : t.nav.uploadRxShort}
              </span>
              <span className="hidden sm:inline max-w-[125px] truncate">
                {prescriptions.length > 0
                  ? `${t.nav.rxAttached} (${prescriptions.length})`
                  : t.nav.uploadRx}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsCustomModalOpen(true)}
              className="hidden xl:inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/20 bg-[#0C1D18] px-3 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-400/50 hover:bg-[#122A22] transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <FilePlus2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              <span>{t.nav.requestMedicine}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPreferredCartStep("cart");
                setIsCartOpen(true);
              }}
              className="inline-flex items-center gap-1 sm:gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-2.5 sm:px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/25 hover:from-emerald-400 hover:to-teal-400 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShoppingCart className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">{t.nav.cart}</span>
              <span className="rounded-lg bg-slate-950/25 px-1.5 sm:px-2 py-0.5 text-xs font-extrabold tabular-nums">
                {cartCount}
              </span>
              {cartTotal > 0 && (
                <span className="hidden lg:inline border-l border-slate-950/20 pl-2 tabular-nums">
                  ₹{cartTotal}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-emerald-950/60 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,_var(--tw-gradient-stops))] from-emerald-900/35 via-[#081512] to-[#060D0B]">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 py-8 sm:py-12 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            <div className="animate-fade-up lg:col-span-7 min-w-0 space-y-4 sm:space-y-5">
              <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-[11px] sm:text-xs font-semibold text-emerald-300 shadow-inner">
                <Sparkles className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                <span className="truncate">{t.hero.badge}</span>
              </div>

              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.16]">
                {t.hero.titlePrefix}{" "}
                <span className="text-emerald-400 drop-shadow-[0_0_25px_rgba(16,185,129,0.35)]">
                  {t.hero.titleHighlight}
                </span>
              </h1>

              <p className="max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed">
                {t.hero.subtitle}
              </p>

              {/* Search Bar in Hero */}
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.hero.searchPlaceholder}
                    className="w-full rounded-2xl border border-emerald-500/25 bg-[#0A1B16] pl-10 pr-10 py-3.5 text-sm text-white shadow-xl placeholder:text-slate-500 focus:border-emerald-400 focus:bg-[#0D241E] focus:outline-none focus:ring-4 focus:ring-emerald-500/20 transition"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label={t.hero.clearSearchAria}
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
                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-amber-400/40 bg-amber-400/15 px-4 py-3.5 text-sm font-bold text-amber-200 hover:bg-amber-400/25 shadow-lg shadow-amber-950/40 transition cursor-pointer shrink-0"
                  >
                    <FileImage className="h-4 w-4 text-amber-300" />
                    {prescriptions.length > 0
                      ? `${t.nav.rxShortCount} (${prescriptions.length})`
                      : t.hero.uploadPrescription}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCustomModalOpen(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-emerald-500/30 bg-[#0C1E19] px-4 py-3.5 text-sm font-bold text-emerald-300 hover:border-emerald-400/60 hover:bg-[#122E26] shadow-lg shadow-black/40 transition cursor-pointer shrink-0"
                  >
                    <FilePlus2 className="h-4 w-4 text-emerald-400" />
                    {t.hero.addUnlistedMedicine}
                  </button>
                </div>
              </div>

              {/* Instant Live Search Results */}
              {searchQuery.trim().length > 0 && (
                <div className="animate-fade-up rounded-2xl border border-emerald-500/35 bg-[#0B1E19] p-3.5 sm:p-4 shadow-2xl space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                      <Search className="h-3.5 w-3.5 text-emerald-400" />
                      <span>
                        {t.hero.instantMatchesFor} &ldquo;{searchQuery.trim()}&rdquo; (
                        {instantSearchMatches.length})
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      {instantSearchMatches.length > 0 && (
                        <a
                          href="#catalog"
                          className="font-semibold text-slate-300 hover:text-emerald-300"
                        >
                          {t.hero.viewInCatalog}
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        className="font-semibold text-slate-400 hover:text-white cursor-pointer"
                      >
                        {t.hero.clear}
                      </button>
                    </div>
                  </div>

                  {instantSearchMatches.length === 0 ? (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-1">
                      <div className="text-xs">
                        <p className="font-bold text-white">
                          {t.hero.notListedTitle} &ldquo;{searchQuery.trim()}&rdquo;
                        </p>
                        <p className="text-slate-400 mt-0.5">
                          {t.hero.notListedDesc}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsCustomModalOpen(true)}
                        className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition cursor-pointer shadow-md"
                      >
                        <Plus className="h-3.5 w-3.5" /> {t.hero.requestCustomShort} &ldquo;{searchQuery.trim()}&rdquo;
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-80 overflow-y-auto pr-0.5">
                      {instantSearchMatches.slice(0, 6).map((med) => {
                        const inCartQty = cart[med.id]?.quantity || 0;
                        return (
                          <div
                            key={med.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#071511] p-2.5 sm:p-3 hover:border-emerald-400/40 hover:bg-[#0A1F19] transition"
                          >
                            <div
                              className="min-w-0 flex-1 cursor-pointer"
                              onClick={() => setSelectedProductForModal(med)}
                            >
                              <div className="flex flex-wrap items-center gap-1.5">
                                <p className="text-xs sm:text-sm font-bold text-white truncate hover:text-emerald-300">
                                  {med.name}
                                </p>
                                {med.rxRequired && (
                                  <span className="rounded bg-rose-500/20 border border-rose-500/30 px-1.5 py-0.5 text-[10px] font-bold text-rose-300">
                                    {t.catalog.rxRequired}
                                  </span>
                                )}
                                <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-medium text-slate-300">
                                  {med.category}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-400 truncate mt-0.5">
                                {med.composition || med.genericName} • {med.packSize}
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
                                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 active:scale-95 transition cursor-pointer shadow-md"
                                >
                                  <Plus className="h-3.5 w-3.5" /> {t.catalog.add}
                                </button>
                              ) : (
                                <div className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 p-1 text-slate-950 shadow-md">
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateQty(med.id, -1)}
                                    className="flex h-6 w-6 items-center justify-center rounded-lg hover:bg-slate-950/20 cursor-pointer"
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
                                    className="flex h-6 w-6 items-center justify-center rounded-lg hover:bg-slate-950/20 cursor-pointer"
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
                          className="block text-center pt-1 text-xs font-bold text-emerald-400 hover:underline"
                        >
                          + {instantSearchMatches.length - 6} {t.hero.moreMatchingBelow}
                        </a>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* 3-Step Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-500/20 bg-[#0A1A15] px-3.5 py-2.5 shadow-md transition hover:border-emerald-400/40">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-xs font-extrabold text-emerald-400">
                    1
                  </span>
                  <div className="text-xs">
                    <p className="font-bold text-white">{t.hero.step1Title}</p>
                    <p className="text-[11px] text-slate-400">{t.hero.step1Desc}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-500/20 bg-[#0A1A15] px-3.5 py-2.5 shadow-md transition hover:border-emerald-400/40">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-xs font-extrabold text-emerald-400">
                    2
                  </span>
                  <div className="text-xs">
                    <p className="font-bold text-white">{t.hero.step2Title}</p>
                    <p className="text-[11px] text-slate-400">{t.hero.step2Desc}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-500/40 bg-[#0F2D24] px-3.5 py-2.5 shadow-md transition hover:border-emerald-400/60">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500 text-xs font-extrabold text-slate-950">
                    3
                  </span>
                  <div className="text-xs">
                    <p className="font-bold text-white">{t.hero.step3Title}</p>
                    <p className="text-[11px] text-emerald-300">{t.hero.step3Desc}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Promise & GPS Card */}
            <div className="animate-fade-up lg:col-span-5 min-w-0" style={{ animationDelay: "100ms" }}>
              <div className="rounded-3xl border border-emerald-500/30 bg-[#0A1914] p-5 sm:p-6 shadow-2xl space-y-4 sm:space-y-5 min-w-0">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                      {t.hero.coverageOverline}
                    </p>
                    <h2 className="text-lg font-extrabold text-white mt-0.5">
                      {t.hero.slaCheckerTitle}
                    </h2>
                  </div>
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                    <Clock className="h-5 w-5" />
                  </div>
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <label className="block text-xs font-semibold text-slate-300">
                      {t.hero.deliveryAddressLabel}
                    </label>
                    <button
                      type="button"
                      onClick={handleDetectStorefrontLocation}
                      disabled={detectingGeo}
                      className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 hover:text-emerald-300 hover:underline disabled:opacity-60 cursor-pointer"
                    >
                      {detectingGeo ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" /> {t.hero.detectingLocation}
                        </>
                      ) : (
                        <>
                          <LocateFixed className="h-3.5 w-3.5" /> {t.hero.useCurrentLocation}
                        </>
                      )}
                    </button>
                  </div>

                  {geoLocation && useGpsAsActive ? (
                    <div className="rounded-2xl border-2 border-emerald-500 bg-[#0D261F] p-3.5 space-y-2 shadow-xl animate-fade-up">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2 min-w-0">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-slate-950 mt-0.5">
                            <MapPin className="h-3.5 w-3.5" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                              {t.hero.detectedLocationOverline}
                            </p>
                            <p className="text-xs sm:text-sm font-extrabold text-white leading-snug break-words">
                              {geoSuggestion?.displayName ||
                                geoSuggestion?.addressLine ||
                                `${geoLocation.lat.toFixed(4)}, ${geoLocation.lng.toFixed(4)}`}
                            </p>
                            {geoSuggestion?.locality && (
                              <p className="text-[11px] text-emerald-300 font-semibold mt-0.5">
                                {geoSuggestion.locality} {geoSuggestion.pincode ? `— ${geoSuggestion.pincode}` : ""}
                              </p>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setUseGpsAsActive(false)}
                          className="shrink-0 text-[11px] font-bold text-emerald-400 hover:text-white underline cursor-pointer"
                        >
                          {t.nav.change}
                        </button>
                      </div>

                      <div className="flex items-center justify-between border-t border-emerald-500/20 pt-2 text-[11px]">
                        <span className="text-emerald-300/80 font-medium">
                          GPS: {geoLocation.lat.toFixed(4)}, {geoLocation.lng.toFixed(4)}
                        </span>
                        <a
                          href={geoLocation.googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-emerald-400 hover:underline"
                        >
                          {t.cartDrawer.map} <ExternalLink className="h-3 w-3" />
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
                        className="w-full max-w-full min-w-0 truncate rounded-xl border border-emerald-500/25 bg-[#071612] px-3 sm:px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-white focus:border-emerald-400 focus:bg-[#0B211A] focus:outline-none"
                      >
                        {LOCAL_DELIVERY_ZONES.map((zone) => (
                          <option
                            key={zone.pincode}
                            value={zone.pincode}
                            className="bg-[#091A14] text-white"
                          >
                            {zone.area} — {zone.pincode}
                          </option>
                        ))}
                      </select>

                      {geoLocation && (
                        <button
                          type="button"
                          onClick={() => setUseGpsAsActive(true)}
                          className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-400 hover:underline cursor-pointer"
                        >
                          <MapPin className="h-3 w-3" /> {t.hero.switchBackGps}
                        </button>
                      )}
                    </div>
                  )}

                  {geoError && (
                    <p className="mt-1.5 text-[11px] text-rose-400">{geoError}</p>
                  )}
                </div>

                <div className="rounded-2xl bg-[#0C221C] border border-emerald-500/25 p-3.5 sm:p-4 flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-white">
                      {t.hero.serviceableHeadline}
                    </p>
                    {useGpsAsActive && geoSuggestion ? (
                      <p className="text-xs text-emerald-300 font-semibold mt-0.5">
                        {t.hero.deliveringDirectlyTo}{" "}
                        <strong className="text-white">{geoSuggestion.locality || geoSuggestion.displayName}</strong>.
                      </p>
                    ) : (
                      <p className="text-xs text-slate-300 mt-0.5">
                        {t.hero.deliveringTo} <strong className="text-white">{activeZone.area} ({activeZone.pincode})</strong>.
                      </p>
                    )}
                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                      {t.hero.countdownNote}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-0.5 text-center">
                  <div className="rounded-xl bg-[#081713] border border-emerald-500/20 py-2.5 px-2">
                    <p className="text-sm font-extrabold text-white">{t.hero.slaTimeValue}</p>
                    <p className="text-[11px] text-slate-400">{t.hero.slaLabel}</p>
                  </div>
                  <div className="rounded-xl bg-[#081713] border border-emerald-500/20 py-2.5 px-2">
                    <p className="text-sm font-extrabold text-white">{t.hero.genuineValue}</p>
                    <p className="text-[11px] text-slate-400">{t.hero.genuineLabel}</p>
                  </div>
                  <div className="rounded-xl bg-[#0F2E24] border border-emerald-500/35 py-2.5 px-2">
                    <p className="text-sm font-extrabold text-emerald-400 tabular-nums">₹0</p>
                    <p className="text-[11px] text-emerald-200">{t.hero.freeOrderLabel}</p>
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
                      ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold shadow-lg shadow-emerald-500/25"
                      : "border border-emerald-500/20 bg-[#0A1A15] text-slate-300 hover:border-emerald-400/50 hover:text-white"
                  }`}
                >
                  {t.catalog.categories[category] || category}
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
            {t.catalog.hideRxOnly}
          </label>
        </div>

        {/* Results Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg sm:text-xl font-extrabold text-white">
            {selectedCategory === "All"
              ? t.catalog.allAvailableMedicines
              : t.catalog.categories[selectedCategory] || selectedCategory}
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
              {t.catalog.resetFilters}
            </button>
          )}
        </div>

        {/* Medicine Grid */}
        {filteredMedicines.length === 0 ? (
          <div className="rounded-3xl border border-emerald-500/20 bg-[#0A1A15] p-8 sm:p-10 text-center space-y-3 shadow-xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
              <Pill className="h-7 w-7" />
            </div>
            <h3 className="text-lg font-bold text-white">
              {t.catalog.emptyTitle}
            </h3>
            <p className="mx-auto max-w-md text-sm text-slate-400">
              {t.catalog.emptyDesc}
            </p>
            <button
              type="button"
              onClick={() => setIsCustomModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-3 text-sm font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 transition cursor-pointer shadow-lg"
            >
              <Plus className="h-4 w-4" />{" "}
              {searchQuery ? `${t.hero.requestCustomShort} "${searchQuery}"` : t.catalog.addCustomToOrder}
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
                  className="animate-fade-up min-w-0 group flex flex-col justify-between rounded-2xl border border-emerald-500/20 bg-[#091713] p-4 sm:p-5 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400/50 hover:bg-[#0C201A] hover:shadow-2xl hover:shadow-emerald-950/40"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-1.5">
                      <span className="inline-flex items-center rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                        {med.category}
                      </span>
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        {med.popular && (
                          <span className="rounded-md bg-amber-400/15 border border-amber-400/30 px-2 py-0.5 text-[10px] font-bold text-amber-300 inline-flex items-center gap-1">
                            <Flame className="h-3 w-3" /> {t.catalog.popular}
                          </span>
                        )}
                        {med.rxRequired && (
                          <span className="rounded-md bg-rose-500/20 border border-rose-500/30 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                            {med.scheduleCategory ? `Schedule ${med.scheduleCategory}` : t.catalog.rxRequired}
                          </span>
                        )}
                        <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                          {med.dosageForm}
                        </span>
                      </div>
                    </div>

                    <h3
                      onClick={() => setSelectedProductForModal(med)}
                      className="mt-3 text-base font-extrabold text-white group-hover:text-emerald-400 transition-colors cursor-pointer flex items-center justify-between"
                    >
                      <span>{med.name}</span>
                      <ChevronRight className="h-4 w-4 text-slate-500 group-hover:text-emerald-400 transition" />
                    </h3>
                    <p className="text-xs font-medium text-slate-400 mt-0.5">
                      {med.composition || med.genericName}
                    </p>
                    <p className="mt-2 text-xs text-slate-300/80 line-clamp-2 leading-relaxed">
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
                              {discountPct}% {t.catalog.off}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {inCartQty === 0 ? (
                      <button
                        type="button"
                        onClick={() => handleAddToCart(med)}
                        className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 px-3.5 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 hover:border-emerald-400 active:scale-[0.95] transition cursor-pointer shadow-sm"
                      >
                        <Plus className="h-3.5 w-3.5" /> {t.catalog.add}
                      </button>
                    ) : (
                      <div className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-emerald-500 p-1 text-slate-950 shadow-md transition">
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(med.id, -1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-slate-950/20 active:scale-90 transition cursor-pointer"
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
                          className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-slate-950/20 active:scale-90 transition cursor-pointer"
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
        <section className="rounded-3xl border border-emerald-500/30 bg-gradient-to-r from-[#07241C] via-[#0A3328] to-[#061F18] p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 shadow-2xl">
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
              {t.catalog.bannerOverline}
            </p>
            <h3 className="text-lg sm:text-xl font-extrabold">
              {t.catalog.bannerTitle}
            </h3>
            <p className="text-sm text-slate-300 max-w-2xl">
              {t.catalog.bannerDesc}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto shrink-0">
            <button
              type="button"
              onClick={() => setIsRxModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-400/40 bg-amber-400/20 px-5 py-3 text-sm font-bold text-amber-200 hover:bg-amber-400/30 transition cursor-pointer shadow-lg"
            >
              <FileImage className="h-4 w-4 text-amber-300" /> {t.hero.uploadPrescription}
            </button>
            <button
              type="button"
              onClick={() => setIsCustomModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg hover:from-emerald-400 hover:to-teal-400 transition cursor-pointer"
            >
              <FilePlus2 className="h-4 w-4" /> {t.catalog.requestCustomBtn}
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer
        className={`border-t border-emerald-950/60 bg-[#040908] pt-10 px-4 sm:px-6 ${
          cartCount > 0 ? "pb-24 sm:pb-10" : "pb-10"
        }`}
      >
        <div className="mx-auto max-w-7xl flex flex-col space-y-6">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-6 border-b border-white/10">
            <div className="space-y-3">
              <MedgharLogo size="sm" theme="dark" />
              <p className="text-xs text-slate-400 max-w-md leading-relaxed">
                {t.footer.desc}
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs">
                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  <User className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span className="text-slate-400">{t.footer.founderLabel}</span>
                  <strong className="text-white font-bold">Vishal Raj Singh</strong>
                </span>
                <a
                  href="mailto:rajsinghrathod95@gmail.com"
                  className="inline-flex items-center gap-1.5 text-slate-300 hover:text-emerald-400 transition break-all"
                >
                  <Mail className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span className="text-slate-400">{t.footer.emailLabel}</span>
                  <span className="font-semibold text-emerald-300 hover:underline">
                    rajsinghrathod95@gmail.com
                  </span>
                </a>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <ShieldCheck className="h-4 w-4 text-emerald-400" /> {t.footer.licensedDispensing}
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Clock className="h-4 w-4 text-emerald-400" /> {t.footer.deliveryWithin12Hours}
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Truck className="h-4 w-4 text-emerald-400" /> {t.footer.codAndUpi}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} {t.footer.rightsReserved}</p>
            <div className="flex flex-wrap items-center justify-center sm:justify-end gap-4 font-medium">
              <Link href="/delivery-policy" className="hover:text-emerald-400 transition">
                {t.footer.deliveryPolicy}
              </Link>
              <Link href="/terms" className="hover:text-emerald-400 transition">
                {t.footer.terms}
              </Link>
              <Link href="/privacy" className="hover:text-emerald-400 transition">
                {t.footer.privacy}
              </Link>
              <Link href="/track" className="hover:text-emerald-400 transition">
                {t.footer.trackOrder}
              </Link>
              <Link href="/admin" className="hover:text-emerald-400 transition">
                {t.footer.admin}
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
            className="flex w-full items-center justify-between rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-3.5 text-slate-950 font-bold shadow-2xl shadow-emerald-500/40 cursor-pointer active:scale-98 transition"
          >
            <span className="text-sm font-bold tabular-nums">
              {cartCount} {cartCount === 1 ? t.catalog.item : t.catalog.items}
              {cartTotal > 0 ? ` • ₹${cartTotal}` : ""}
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm font-extrabold">
              {t.catalog.viewCartAndOrder} <ShoppingCart className="h-4 w-4" />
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
