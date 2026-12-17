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
  FilePlus2,
  Pill,
  LocateFixed,
  Loader2,
  X,
  FileImage,
  PackageCheck,
  ChevronLeft,
  ChevronRight,
  Flame,
  User,
  Mail,
  MessageCircle,
  Phone,
  Home,
  LayoutGrid,
  Thermometer,
  Wind,
  HeartPulse,
  Droplets,
  Sparkles,
  Baby,
  ChevronsUp,
  Stethoscope,
  Menu,
  FlaskConical,
} from "lucide-react";
import {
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

const CATEGORY_CARDS: {
  category: MedicineCategory;
  bg: string;
  iconBg: string;
  iconColor: string;
  badge?: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    category: "Fever & Pain",
    bg: "bg-rose-50/70",
    iconBg: "bg-rose-100",
    iconColor: "text-rose-600",
    badge: "Popular",
    Icon: Thermometer,
  },
  {
    category: "Cold & Cough",
    bg: "bg-sky-50/70",
    iconBg: "bg-sky-100",
    iconColor: "text-sky-600",
    Icon: Wind,
  },
  {
    category: "Gastric & Digestion",
    bg: "bg-amber-50/70",
    iconBg: "bg-amber-100",
    iconColor: "text-amber-600",
    Icon: Droplets,
  },
  {
    category: "Diabetes Care",
    bg: "bg-teal-50/70",
    iconBg: "bg-teal-100",
    iconColor: "text-teal-700",
    Icon: Stethoscope,
  },
  {
    category: "Heart & BP",
    bg: "bg-red-50/70",
    iconBg: "bg-red-100",
    iconColor: "text-red-600",
    Icon: HeartPulse,
  },
  {
    category: "Vitamins & Wellness",
    bg: "bg-emerald-50/70",
    iconBg: "bg-emerald-100",
    iconColor: "text-emerald-600",
    badge: "Trending",
    Icon: Sparkles,
  },
  {
    category: "Antibiotics (Rx)",
    bg: "bg-indigo-50/70",
    iconBg: "bg-indigo-100",
    iconColor: "text-indigo-600",
    Icon: Pill,
  },
  {
    category: "Skin & First Aid",
    bg: "bg-orange-50/70",
    iconBg: "bg-orange-100",
    iconColor: "text-orange-600",
    Icon: ShieldCheck,
  },
  {
    category: "Baby & Mother Care",
    bg: "bg-pink-50/70",
    iconBg: "bg-pink-100",
    iconColor: "text-pink-600",
    Icon: Baby,
  },
];

export function MedicineStorefront({ initialMedicines }: MedicineStorefrontProps) {
  const { t, language } = useLanguage();
  const catalogMedicines = useMemo(
    () => (initialMedicines && initialMedicines.length > 0 ? initialMedicines : MEDICINES_CATALOG),
    [initialMedicines]
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<MedicineCategory>("All");
  const [onlyNonRx, setOnlyNonRx] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const medicineRowRef = React.useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 420);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const [selectedPincode, setSelectedPincode] = useState("");
  const [manualAddress, setManualAddress] = useState("");
  const [draftAddress, setDraftAddress] = useState("");
  const [draftPincode, setDraftPincode] = useState("");
  const [isEditingLocation, setIsEditingLocation] = useState(false);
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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedProductForModal, setSelectedProductForModal] = useState<Medicine | null>(null);
  const [preferredCartStep, setPreferredCartStep] = useState<"cart" | "checkout">("cart");
  const [geoLocation, setGeoLocation] = useState<GeoLocationData | null>(null);
  const [geoSuggestion, setGeoSuggestion] = useState<DetectedLocationResult["suggestion"]>(null);
  const [detectingGeo, setDetectingGeo] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [useGpsAsActive, setUseGpsAsActive] = useState(false);
  const [supportWhatsapp, setSupportWhatsapp] = useState("918250170240");
  const [supportPhone, setSupportPhone] = useState("8250170240");

  useEffect(() => {
    let active = true;
    fetch("/api/settings/public")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (typeof data.supportWhatsapp === "string" && data.supportWhatsapp.length >= 10) {
          setSupportWhatsapp(data.supportWhatsapp);
        }
        if (typeof data.supportPhone === "string" && data.supportPhone.length >= 10) {
          setSupportPhone(data.supportPhone);
        }
      })
      .catch(() => {
        // Keep defaults
      });
    return () => {
      active = false;
    };
  }, []);

  const handleDetectStorefrontLocation = async () => {
    setGeoError(null);
    setDetectingGeo(true);
    try {
      const result = await detectBrowserLocation();
      setGeoLocation(result.location);
      setGeoSuggestion(result.suggestion);
      setUseGpsAsActive(true);
      setIsEditingLocation(false);
      if (result.suggestion?.pincode) {
        setSelectedPincode(result.suggestion.pincode);
      }
    } catch (err) {
      setGeoError(err instanceof Error ? err.message : "Could not detect location.");
    } finally {
      setDetectingGeo(false);
    }
  };

  const handleSaveManualLocation = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedAddress = draftAddress.trim();
    const trimmedPin = draftPincode.trim();
    setManualAddress(trimmedAddress);
    setSelectedPincode(trimmedPin);
    setUseGpsAsActive(false);
    setGeoError(null);
    setIsEditingLocation(false);
  };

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

  const whatsappOrderHref = `https://wa.me/${supportWhatsapp}?text=${encodeURIComponent(
    "Hi MEDGHAR Siliguri, I want to order medicines."
  )}`;
  const callOrderHref = `tel:+91${supportPhone.slice(-10)}`;

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-[#F6FAF9] text-slate-900">
      {/* Clean White Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3.5 sm:px-6 py-2.5 sm:py-3 min-w-0">
          <Link href="/" className="min-w-0 shrink-0">
            <MedgharLogo size="sm" theme="light" hideTaglineOnMobile />
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 min-w-0">
            <LanguageSelector theme="light" />

            <Link
              href="/lab-tests"
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-emerald-400 hover:text-emerald-700 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <FlaskConical className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span>Lab Tests</span>
            </Link>

            <Link
              href="/track"
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-emerald-400 hover:text-emerald-700 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <PackageCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span>{t.nav.trackOrder}</span>
            </Link>

            <button
              type="button"
              onClick={() => setIsRxModalOpen(true)}
              className={`hidden md:inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
                prescriptions.length > 0
                  ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
                  : "border-emerald-200 bg-emerald-50 text-emerald-800 hover:border-emerald-400"
              }`}
            >
              <FileImage className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span>
                {prescriptions.length > 0
                  ? `${t.nav.rxAttached} (${prescriptions.length})`
                  : t.nav.uploadRx}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPreferredCartStep("cart");
                setIsCartOpen(true);
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-3 sm:px-3.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-emerald-700 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShoppingCart className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">{t.nav.cart}</span>
              <span className="rounded-md bg-white/20 px-1.5 py-0.5 text-xs font-extrabold tabular-nums">
                {cartCount}
              </span>
              {cartTotal > 0 && (
                <span className="hidden md:inline border-l border-white/25 pl-2 tabular-nums">
                  ₹{cartTotal}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((v) => !v)}
              className="sm:hidden inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
              aria-label="Open menu"
            >
              {isMobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* PharmEasy-style Sub-bar: Delivery to Select Location > */}
        <div className="border-t border-slate-100 bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3.5 sm:px-6 py-2">
            <div className="flex items-center gap-1.5 min-w-0 flex-1 text-xs sm:text-sm">
              <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span className="text-slate-500 font-medium shrink-0">{t.hero.deliveringTo}</span>
              {useGpsAsActive && geoSuggestion ? (
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="truncate font-bold text-slate-900">
                    {geoSuggestion.locality || geoSuggestion.displayName}
                    {geoSuggestion.pincode ? ` (${geoSuggestion.pincode})` : ""}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftAddress(geoSuggestion.addressLine || geoSuggestion.locality || "");
                      setDraftPincode(geoSuggestion.pincode || "");
                      setIsEditingLocation((prev) => !prev);
                    }}
                    className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer shrink-0"
                  >
                    {t.nav.change}
                  </button>
                </div>
              ) : manualAddress || selectedPincode ? (
                <button
                  type="button"
                  onClick={() => {
                    setDraftAddress(manualAddress);
                    setDraftPincode(selectedPincode);
                    setIsEditingLocation((prev) => !prev);
                  }}
                  aria-label={t.hero.deliveryAddressLabel}
                  className="inline-flex items-center gap-1 min-w-0 font-bold text-slate-900 hover:text-emerald-700 cursor-pointer"
                >
                  <span className="truncate">
                    {[manualAddress, selectedPincode].filter(Boolean).join(", ")}
                  </span>
                  <span className="text-[11px] font-bold text-emerald-700 shrink-0">
                    ({t.nav.change})
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setDraftAddress("");
                    setDraftPincode("");
                    setIsEditingLocation((prev) => !prev);
                  }}
                  aria-label={t.hero.deliveryAddressLabel}
                  className="inline-flex items-center gap-0.5 min-w-0 font-bold text-slate-900 hover:text-emerald-700 cursor-pointer"
                >
                  <span className="truncate">{t.hero.selectLocation}</span>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-600 shrink-0" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleDetectStorefrontLocation}
              disabled={detectingGeo}
              className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 disabled:opacity-60 transition cursor-pointer shrink-0"
            >
              {detectingGeo ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin" /> {t.hero.detectingLocation}
                </>
              ) : (
                <>
                  <LocateFixed className="h-3 w-3" /> {t.hero.useCurrentLocation}
                </>
              )}
            </button>
          </div>

          {isEditingLocation && (
            <form
              onSubmit={handleSaveManualLocation}
              className="mx-auto max-w-6xl border-t border-slate-100 bg-slate-50/80 px-3.5 sm:px-6 py-2.5 flex flex-wrap items-center gap-2"
            >
              <input
                type="text"
                autoFocus
                value={draftAddress}
                onChange={(e) => setDraftAddress(e.target.value)}
                placeholder={t.hero.enterAddressPlaceholder}
                className="min-w-[180px] flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
              />
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={draftPincode}
                onChange={(e) => setDraftPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder={t.hero.pincodePlaceholder}
                className="w-28 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none tabular-nums"
              />
              <button
                type="submit"
                disabled={!draftAddress.trim() && !draftPincode.trim()}
                className="rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 px-3.5 py-1.5 text-xs font-bold text-white transition cursor-pointer"
              >
                {t.hero.saveLocation}
              </button>
              <button
                type="button"
                onClick={() => setIsEditingLocation(false)}
                aria-label={t.productModal.close}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </form>
          )}

          {geoError && (
            <p className="mx-auto max-w-6xl px-3.5 sm:px-6 pb-2 text-[11px] text-rose-600">
              {geoError}
            </p>
          )}
        </div>
      {isMobileMenuOpen && (
        <div className="sm:hidden border-b border-slate-200 bg-white px-4 py-3 space-y-2.5 shadow-sm">
          <div className="grid grid-cols-3 gap-2 text-xs font-semibold">
            <Link
              href="/lab-tests"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 py-2 text-slate-700"
            >
              <FlaskConical className="h-3.5 w-3.5 text-emerald-600" /> Lab Tests
            </Link>
            <Link
              href="/track"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2 text-slate-700"
            >
              <PackageCheck className="h-3.5 w-3.5 text-emerald-600" /> {t.nav.trackOrder}
            </Link>
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsRxModalOpen(true);
              }}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2 text-slate-700 cursor-pointer"
            >
              <FileImage className="h-3.5 w-3.5 text-emerald-600" /> {t.nav.uploadRxShort}
            </button>
          </div>
        </div>
      )}
      </header>

      {/* PharmEasy-Style Soft Mint Hero + Floating Search & "You can also order via" Card */}
      <section className="relative bg-gradient-to-b from-[#DFF4F0] via-[#ECF9F6] to-[#F6FAF9] pt-6 sm:pt-9 pb-6 sm:pb-8">
        <div className="mx-auto max-w-4xl px-3.5 sm:px-6">
          {/* Hero Banner Title */}
          <div className="space-y-3 pb-5 sm:pb-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 sm:gap-5 min-w-0">
                <div className="flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/20">
                  <Truck className="h-7 w-7 sm:h-8 sm:w-8" />
                </div>
                <div className="min-w-0">
                  <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight text-emerald-800 leading-tight">
                    {t.hero.titlePrefix}
                  </h1>
                  <p className="text-sm sm:text-lg font-medium text-slate-700 mt-0.5">
                    {t.hero.titleHighlight}
                  </p>
                </div>
              </div>

              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-800 shadow-2xs shrink-0">
                <Clock className="h-3.5 w-3.5 text-emerald-600" /> {t.nav.hoursBadge}
              </span>
            </div>

            <div className="inline-flex w-full sm:w-auto items-center gap-2 rounded-xl sm:rounded-full bg-amber-50/95 border border-amber-200 px-3 py-1.5 text-[11px] sm:text-xs font-semibold text-amber-900">
              <Clock className="h-3.5 w-3.5 text-amber-600 shrink-0" />
              <span className="leading-snug">Orders at/after 8:00 PM → Delivered by 12:00 PM next day</span>
            </div>
          </div>

          {/* Signature Connected White Card: Search + "You can also order via" */}
          <div className="rounded-3xl bg-white border border-slate-200/90 shadow-xl shadow-emerald-950/5 overflow-hidden">
            {/* Search Input Top Half */}
            <div className="p-3 sm:p-4 border-b border-slate-100">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.hero.searchPlaceholder}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/60 pl-11 pr-10 py-3 sm:py-3.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-500/15 transition"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label={t.hero.clearSearchAria}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Bottom Half: "You can also order via" -> WhatsApp | Upload Prescription | Call */}
            <div className="bg-slate-50/60 px-3.5 sm:px-5 py-3.5 sm:py-4 space-y-3">
              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-xs sm:text-sm font-bold text-slate-700 whitespace-nowrap">
                  {t.hero.youCanAlsoOrderVia}
                </span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                <a
                  href={whatsappOrderHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 sm:gap-2 rounded-xl border border-slate-200 bg-white px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 shadow-2xs hover:border-emerald-400 hover:bg-emerald-50 transition whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>{t.hero.whatsappOrder}</span>
                </a>

                <button
                  type="button"
                  onClick={() => setIsRxModalOpen(true)}
                  className={`inline-flex items-center gap-1.5 sm:gap-2 rounded-xl border px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold shadow-2xs transition cursor-pointer whitespace-nowrap ${
                    prescriptions.length > 0
                      ? "border-emerald-400 bg-emerald-50 text-emerald-800"
                      : "border-slate-200 bg-white text-slate-800 hover:border-emerald-400 hover:bg-emerald-50"
                  }`}
                >
                  <FileImage className="h-4 w-4 text-sky-600 shrink-0" />
                  <span>
                    {prescriptions.length > 0
                      ? `${t.hero.uploadPrescription} (${prescriptions.length})`
                      : t.hero.uploadPrescription}
                  </span>
                </button>

                <a
                  href={callOrderHref}
                  className="inline-flex items-center gap-1.5 sm:gap-2 rounded-xl border border-slate-200 bg-white px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 shadow-2xs hover:border-emerald-400 hover:bg-emerald-50 transition whitespace-nowrap"
                >
                  <Phone className="h-4 w-4 text-slate-800 shrink-0" />
                  <span>{t.hero.callOrder}</span>
                </a>
              </div>

              <div className="text-center pt-0.5">
                <button
                  type="button"
                  onClick={() => setIsCustomModalOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:underline cursor-pointer"
                >
                  <FilePlus2 className="h-3.5 w-3.5 shrink-0" />
                  {t.hero.addUnlistedMedicine}
                  {customMedicines.length > 0 ? ` (${customMedicines.length})` : ""}
                </button>
              </div>
            </div>
          </div>

          {/* Instant Live Search Results */}
          {searchQuery.trim().length > 0 && (
            <div className="mt-3 animate-fade-up rounded-2xl border border-emerald-200 bg-white p-3.5 sm:p-4 shadow-xl space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
                  <Search className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {t.hero.instantMatchesFor} &ldquo;{searchQuery.trim()}&rdquo; (
                    {instantSearchMatches.length})
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  {instantSearchMatches.length > 0 && (
                    <a
                      href="#catalog"
                      className="font-semibold text-slate-600 hover:text-emerald-700"
                    >
                      {t.hero.viewInCatalog}
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="font-semibold text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {t.hero.clear}
                  </button>
                </div>
              </div>

              {instantSearchMatches.length === 0 ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-1">
                  <div className="text-xs">
                    <p className="font-bold text-slate-900">
                      {t.hero.notListedTitle} &ldquo;{searchQuery.trim()}&rdquo;
                    </p>
                    <p className="text-slate-500 mt-0.5">{t.hero.notListedDesc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsCustomModalOpen(true)}
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition cursor-pointer"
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
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 sm:p-3 hover:border-emerald-300 hover:bg-white transition"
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
                              <span className="rounded bg-rose-50 border border-rose-200 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                                {t.catalog.rxRequired}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 truncate mt-0.5">
                            {med.composition || med.genericName} • {med.packSize}
                          </p>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          <div className="text-right tabular-nums">
                            <p className="text-sm font-extrabold text-slate-900">₹{med.price}</p>
                            {med.mrp > med.price && (
                              <p className="text-[10px] text-slate-400 line-through">₹{med.mrp}</p>
                            )}
                          </div>

                          {inCartQty === 0 ? (
                            <button
                              type="button"
                              onClick={() => handleAddToCart(med)}
                              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 active:scale-95 transition cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" /> {t.catalog.add}
                            </button>
                          ) : (
                            <div className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 p-1 text-white">
                              <button
                                type="button"
                                onClick={() => handleUpdateQty(med.id, -1)}
                                className="flex h-6 w-6 items-center justify-center rounded-lg hover:bg-black/15 cursor-pointer"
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
                                className="flex h-6 w-6 items-center justify-center rounded-lg hover:bg-black/15 cursor-pointer"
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
                      + {instantSearchMatches.length - 6} {t.hero.moreMatchingBelow}
                    </a>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Clean Trust Strip */}
      <section className="border-y border-slate-200/80 bg-white py-3.5 px-3.5 sm:px-6">
        <div className="mx-auto max-w-6xl grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Clock className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="font-bold text-slate-900 truncate">{t.hero.slaTimeValue}</p>
              <p className="text-[11px] text-slate-500 truncate">{t.hero.step3Desc}</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Truck className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="font-bold text-slate-900 truncate">{t.footer.codAndUpi}</p>
              <p className="text-[11px] text-slate-500 truncate">{t.hero.step2Desc}</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="font-bold text-slate-900 truncate">{t.hero.genuineValue} {t.hero.genuineLabel}</p>
              <p className="text-[11px] text-slate-500 truncate">{t.footer.licensedDispensing}</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="font-bold text-slate-900 truncate">{t.hero.freeOrderLabel}</p>
              <p className="text-[11px] text-slate-500 truncate">{t.nav.freeDeliveryAbove}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Catalog Section */}
      <main id="catalog" className="mx-auto w-full max-w-6xl flex-1 px-3.5 sm:px-6 py-6 sm:py-8 space-y-6 min-w-0">
        {/* Generic Medicines Promotional Section */}
        <section
          aria-label="Generic Medicines"
          className="relative overflow-hidden rounded-3xl border border-emerald-200/90 bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/70 p-5 sm:p-7 shadow-sm"
        >
          {(() => {
            const gText = {
              en: {
                tag: "SMARTER MEDICINE CHOICES",
                badge: "Up to 40% Discount on Generic Medicines",
                heading: "Save More on Medicines!",
                descPrefix: "Get ",
                descBold: "Up to 40% Discount",
                descSuffix:
                  " on generic medicine options at MedGhar. Explore affordable alternatives for your prescribed medicines.",
                cta: "Explore Generic Medicines →",
                disclaimer:
                  "Availability and suitability are subject to pharmacist verification and prescription requirements.",
              },
              hi: {
                tag: "स्मार्ट दवाई विकल्प",
                badge: "जेनेरिक दवाइयों पर 40% तक की छूट",
                heading: "दवाइयों पर ज़्यादा बचत करें!",
                descPrefix: "MedGhar पर जेनेरिक दवाइयों पर ",
                descBold: "40% तक की छूट",
                descSuffix:
                  " पाएं। अपनी प्रिस्क्राइब्ड दवाइयों के किफायती विकल्प देखें।",
                cta: "जेनेरिक दवाइयाँ देखें →",
                disclaimer:
                  "उपलब्धता और उपयुक्तता फार्मासिस्ट सत्यापन और प्रिस्क्रिप्शन नियमों के अधीन है।",
              },
              bn: {
                tag: "স্মার্ট ওষুধের বিকল্প",
                badge: "জেনেরিক ওষুধে ৪০% পর্যন্ত ছাড়",
                heading: "ওষুধে আরও বেশি সাশ্রয় করুন!",
                descPrefix: "MedGhar-এ জেনেরিক ওষুধে ",
                descBold: "৪০% পর্যন্ত ছাড়",
                descSuffix:
                  " পান। আপনার প্রেসক্রাইব করা ওষুধের সাশ্রয়ী বিকল্প দেখুন।",
                cta: "জেনেরিক ওষুধ দেখুন →",
                disclaimer:
                  "উপলব্ধতা এবং উপযুক্ততা ফার্মাসিস্ট যাচাইকরণ এবং প্রেসক্রিপশন নিয়মের অধীন।",
              },
              ne: {
                tag: "स्मार्ट औषधि विकल्प",
                badge: "जेनेरिक औषधिमा ४०% सम्म छुट",
                heading: "औषधिमा अझ बढी बचत गर्नुहोस्!",
                descPrefix: "MedGhar मा जेनेरिक औषधिमा ",
                descBold: "४०% सम्म छुट",
                descSuffix:
                  " पाउनुहोस्। आफ्नो प्रिस्क्राइब्ड औषधिको किफायती विकल्प हेर्नुहोस्।",
                cta: "जेनेरिक औषधि हेर्नुहोस् →",
                disclaimer:
                  "उपलब्धता र उपयुक्तता फार्मासिस्ट जाँच र प्रिस्क्रिप्शन नियमको अधीनमा छ।",
              },
            }[language] || {
              tag: "SMARTER MEDICINE CHOICES",
              badge: "Up to 40% Discount on Generic Medicines",
              heading: "Save More on Medicines!",
              descPrefix: "Get ",
              descBold: "Up to 40% Discount",
              descSuffix:
                " on generic medicine options at MedGhar. Explore affordable alternatives for your prescribed medicines.",
              cta: "Explore Generic Medicines →",
              disclaimer:
                "Availability and suitability are subject to pharmacist verification and prescription requirements.",
            };

            return (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                <div className="md:col-span-8 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-full bg-emerald-100 border border-emerald-200 px-3 py-0.5 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">
                      {gText.tag}
                    </span>
                    <span className="inline-flex items-center rounded-full bg-amber-100 border border-amber-300 px-3 py-0.5 text-[11px] sm:text-xs font-black text-amber-900 shadow-2xs">
                      {gText.badge}
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                    {gText.heading}
                  </h2>
                  <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed max-w-xl">
                    {gText.descPrefix}
                    <strong className="text-emerald-800 font-extrabold">{gText.descBold}</strong>
                    {gText.descSuffix}
                  </p>
                  <div className="pt-1">
                    <Link
                      href="/generic-medicines"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm transition"
                    >
                      {gText.cta}
                    </Link>
                  </div>
                  <p className="text-[11px] text-slate-500 pt-1">{gText.disclaimer}</p>
                </div>

                <div className="md:col-span-4 flex justify-center md:justify-end">
                  <div className="relative w-full max-w-[260px] h-36 sm:h-40 rounded-2xl overflow-hidden border border-emerald-100 bg-white shadow-2xs">
                    <img
                      src="/images/generic-medicines.jpg"
                      alt="Generic medicines tablets, capsules and packaging"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            );
          })()}
        </section>

        {/* Prominent Lab Tests & Health Checkups Banner */}
        <Link
          href="/lab-tests"
          className="relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-gradient-to-r from-teal-50/95 via-emerald-50/90 to-white/95 p-4 shadow-2xs hover:border-emerald-400 transition group"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255, 255, 255, 0.93) 0%, rgba(240, 253, 250, 0.86) 55%, rgba(255, 255, 255, 0.35) 100%), url('/images/lab-tests-bg.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
              <FlaskConical className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                  Book Lab Tests &amp; Full Body Checkups
                </h2>
                <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-[10px] font-bold text-teal-800 whitespace-nowrap shrink-0">
                  Free Home Collection
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                CBC ₹299 • Thyroid ₹499 • Full Body Checkup ₹999
              </p>
            </div>
          </div>
          <span className="inline-flex items-center justify-center gap-1 rounded-xl bg-teal-600 group-hover:bg-teal-700 px-4 py-2 text-xs font-bold text-white shrink-0 whitespace-nowrap">
            Book Lab Test →
          </span>
        </Link>

        {/* PharmEasy-style Shop by Category Visual Grid */}
        <section aria-label="Shop by Category" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
              Shop by Category
            </h2>
            {selectedCategory !== "All" && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("All");
                }}
                className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
              >
                {t.catalog.resetFilters}
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2.5 sm:gap-3">
            {CATEGORY_CARDS.map(({ category, bg, iconBg, iconColor, badge, Icon }) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(active ? "All" : category);
                    document.getElementById("catalog-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className="group flex flex-col items-center gap-1.5 text-center cursor-pointer"
                >
                  <div
                    className={`relative w-full aspect-square rounded-2xl border p-3 flex items-center justify-center transition ${
                      active
                        ? "border-emerald-600 bg-[#ECF9F5] ring-2 ring-emerald-500/20 shadow-sm"
                        : `border-slate-200/80 ${bg} group-hover:border-emerald-300 group-hover:shadow-xs`
                    }`}
                  >
                    {badge && (
                      <span className="absolute top-1.5 left-1.5 right-1.5 mx-auto w-fit rounded-full bg-rose-500 px-1.5 py-0.5 text-[9px] font-bold text-white leading-none shadow-2xs">
                        {badge}
                      </span>
                    )}
                    <div className={`flex h-12 w-12 sm:h-11 sm:w-11 items-center justify-center rounded-2xl ${iconBg} ${iconColor} transition-transform group-hover:scale-105`}>
                      <Icon className="h-6 w-6" />
                    </div>
                  </div>
                  <span
                    className={`text-[11px] sm:text-xs font-bold leading-tight line-clamp-2 ${
                      active ? "text-emerald-700" : "text-slate-700 group-hover:text-slate-900"
                    }`}
                  >
                    {t.catalog.categories[category] || category}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Category Pills + Filter */}
        <div id="catalog-results" className="flex flex-col md:flex-row md:items-center justify-between gap-3 min-w-0 w-full scroll-mt-20">
          <div className="no-scrollbar flex w-full min-w-0 flex-1 items-center gap-2 overflow-x-auto pb-1">
            {MEDICINE_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(category);
                  }}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "bg-emerald-600 text-white font-bold shadow-sm"
                      : "border border-slate-200 bg-white text-slate-700 hover:border-emerald-400 hover:text-emerald-700"
                  }`}
                >
                  {t.catalog.categories[category] || category}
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
            {t.catalog.hideRxOnly}
          </label>
        </div>

        {/* Results Header + Easy Horizontal Scroll Hint */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
              {selectedCategory === "All"
                ? t.catalog.allAvailableMedicines
                : t.catalog.categories[selectedCategory] || selectedCategory}
              <span className="ml-2 text-sm font-semibold text-slate-400 tabular-nums">
                ({filteredMedicines.length})
              </span>
            </h2>
            {filteredMedicines.length > 1 && (
              <p className="text-xs font-semibold text-emerald-700 mt-0.5 flex items-center gap-1">
                <span>Swipe left or right to see more medicines</span>
                <ChevronRight className="h-3.5 w-3.5 shrink-0" />
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {filteredMedicines.length > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => medicineRowRef.current?.scrollBy({ left: -300, behavior: "smooth" })}
                  aria-label="Scroll medicines left"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 hover:border-emerald-400 hover:text-emerald-700 cursor-pointer shadow-2xs"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => medicineRowRef.current?.scrollBy({ left: 300, behavior: "smooth" })}
                  aria-label="Scroll medicines right"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 hover:border-emerald-400 hover:text-emerald-700 cursor-pointer shadow-2xs"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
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
                {t.catalog.resetFilters}
              </button>
            )}
          </div>
        </div>

        {/* Medicine Grid */}
        {filteredMedicines.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-10 text-center space-y-3 shadow-xs">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <Pill className="h-7 w-7" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              {t.catalog.emptyTitle}
            </h3>
            <p className="mx-auto max-w-md text-sm text-slate-500">
              {t.catalog.emptyDesc}
            </p>
            <button
              type="button"
              onClick={() => setIsCustomModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700 transition cursor-pointer shadow-sm"
            >
              <Plus className="h-4 w-4" />{" "}
              {searchQuery ? `${t.hero.requestCustomShort} "${searchQuery}"` : t.catalog.addCustomToOrder}
            </button>
          </div>
        ) : (
          <div
            ref={medicineRowRef}
            className="flex gap-3.5 sm:gap-4 overflow-x-auto snap-x snap-mandatory pb-3 scroll-smooth"
          >
            {filteredMedicines.map((med, idx) => {
              const inCartQty = cart[med.id]?.quantity || 0;
              const discountPct =
                med.mrp > med.price ? Math.round(((med.mrp - med.price) / med.mrp) * 100) : 0;

              return (
                <article
                  key={med.id}
                  style={{ animationDelay: `${Math.min(idx * 25, 200)}ms` }}
                  className="animate-fade-up w-[270px] sm:w-[300px] shrink-0 snap-start min-w-0 group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-1.5">
                      <span className="inline-flex items-center rounded-lg bg-emerald-50 border border-emerald-200/70 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        {med.category}
                      </span>
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        {med.popular && (
                          <span className="rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-700 inline-flex items-center gap-1">
                            <Flame className="h-3 w-3" /> {t.catalog.popular}
                          </span>
                        )}
                        {med.rxRequired && (
                          <span className="rounded-md bg-rose-50 border border-rose-200 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                            {med.scheduleCategory ? `Schedule ${med.scheduleCategory}` : t.catalog.rxRequired}
                          </span>
                        )}
                      </div>
                    </div>

                    <h3
                      onClick={() => setSelectedProductForModal(med)}
                      className="mt-3 text-base font-extrabold text-slate-900 group-hover:text-emerald-700 transition-colors cursor-pointer flex items-center justify-between gap-2"
                    >
                      <span className="truncate">{med.name}</span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-emerald-600 transition" />
                    </h3>
                    <p className="text-xs font-medium text-slate-500 mt-0.5 truncate">
                      {med.composition || med.genericName}
                    </p>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-end justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-medium text-slate-400 truncate">
                        {med.brand} • {med.packSize}
                      </p>
                      <div className="mt-0.5 flex items-baseline gap-2 tabular-nums">
                        <span className="text-lg font-extrabold text-slate-900">₹{med.price}</span>
                        {med.mrp > med.price && (
                          <>
                            <span className="text-xs text-slate-400 line-through">₹{med.mrp}</span>
                            <span className="text-[11px] font-bold text-emerald-600">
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
                        className="shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 rounded-xl border border-emerald-600 bg-white px-3.5 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-600 hover:text-white active:scale-[0.95] transition cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" /> {t.catalog.add}
                      </button>
                    ) : (
                      <div className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-emerald-600 p-1 text-white shadow-xs transition">
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(med.id, -1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-black/15 active:scale-90 transition cursor-pointer"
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
                          className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-black/15 active:scale-90 transition cursor-pointer"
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

        {/* Compact Helper Strip */}
        <section className="rounded-2xl border border-slate-200 bg-white px-5 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xs">
          <p className="text-sm font-bold text-slate-900">
            {t.catalog.bannerTitle}
          </p>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={whatsappOrderHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition"
            >
              <MessageCircle className="h-3.5 w-3.5 text-emerald-600" /> {t.hero.whatsappOrder}
            </a>
            <button
              type="button"
              onClick={() => setIsRxModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:border-emerald-400 transition cursor-pointer"
            >
              <FileImage className="h-3.5 w-3.5 text-sky-600" /> {t.hero.uploadPrescription}
            </button>
            <button
              type="button"
              onClick={() => setIsCustomModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition cursor-pointer"
            >
              <FilePlus2 className="h-3.5 w-3.5" /> {t.catalog.requestCustomBtn}
            </button>
          </div>
        </section>
      </main>

      {/* Clean Light Footer */}
      <footer
        className={`border-t border-slate-200 bg-white pt-8 px-4 sm:px-6 ${
          cartCount > 0 ? "pb-36 sm:pb-8" : "pb-20 sm:pb-8"
        }`}
      >
        <div className="mx-auto max-w-6xl flex flex-col space-y-5">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5 pb-5 border-b border-slate-100">
            <div className="space-y-2.5">
              <MedgharLogo size="sm" theme="light" />
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <User className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span className="text-slate-400">{t.footer.founderLabel}</span>
                  <strong className="text-slate-900 font-bold">Vishal Raj Singh</strong>
                </span>
                <a
                  href="mailto:rajsinghrathod95@gmail.com"
                  className="inline-flex items-center gap-1.5 text-slate-600 hover:text-emerald-700 transition break-all"
                >
                  <Mail className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span className="text-slate-400">{t.footer.emailLabel}</span>
                  <span className="font-semibold text-emerald-700 hover:underline">
                    rajsinghrathod95@gmail.com
                  </span>
                </a>
                <a
                  href={callOrderHref}
                  className="inline-flex items-center gap-1.5 text-slate-700 hover:text-emerald-700 transition"
                >
                  <Phone className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span className="font-bold">+91 {supportPhone}</span>
                </a>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <ShieldCheck className="h-4 w-4 text-emerald-600" /> {t.footer.licensedDispensing}
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Clock className="h-4 w-4 text-emerald-600" /> {t.footer.deliveryWithin12Hours}
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Truck className="h-4 w-4 text-emerald-600" /> {t.footer.codAndUpi}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <p className="text-center sm:text-left">© {new Date().getFullYear()} {t.footer.rightsReserved}</p>
            <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-5 gap-y-2 font-medium">
              <Link href="/delivery-policy" className="hover:text-emerald-700 transition">
                {t.footer.deliveryPolicy}
              </Link>
              <Link href="/terms" className="hover:text-emerald-700 transition">
                {t.footer.terms}
              </Link>
              <Link href="/privacy" className="hover:text-emerald-700 transition">
                {t.footer.privacy}
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Mobile Cart Bar (Above Bottom Nav) */}
      {cartCount > 0 && !isCartOpen && (
        <div className="fixed bottom-16 left-3.5 right-3.5 z-40 sm:hidden">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="flex w-full items-center justify-between rounded-2xl bg-emerald-600 px-5 py-3 text-white font-bold shadow-xl shadow-emerald-900/20 cursor-pointer active:scale-98 transition"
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

      {/* Clean Mobile Bottom App Bar (Matching PharmEasy Screenshot) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-30 sm:hidden border-t border-slate-200 bg-white/95 backdrop-blur-md px-2 py-1.5"
      >
        <div className="grid grid-cols-4 gap-1 text-[11px] font-semibold text-slate-600">
          <a
            href="#"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex flex-col items-center justify-center gap-0.5 py-1 text-emerald-700"
          >
            <Home className="h-4 w-4" />
            <span>Home</span>
          </a>
          <a
            href="#catalog"
            className="flex flex-col items-center justify-center gap-0.5 py-1 hover:text-emerald-700"
          >
            <LayoutGrid className="h-4 w-4" />
            <span>Medicines</span>
          </a>
          <button
            type="button"
            onClick={() => setIsRxModalOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 py-1 hover:text-emerald-700 cursor-pointer"
          >
            <FileImage className="h-4 w-4" />
            <span>{t.nav.uploadRxShort}</span>
          </button>
          <Link
            href="/track"
            className="flex flex-col items-center justify-center gap-0.5 py-1 hover:text-emerald-700"
          >
            <PackageCheck className="h-4 w-4" />
            <span>{t.nav.trackOrder}</span>
          </Link>
        </div>
      </nav>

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
        key={`${selectedPincode}-${manualAddress}-${geoLocation ? `${geoLocation.lat},${geoLocation.lng}` : "manual"}`}
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        initialStep={preferredCartStep}
        cartItems={cartItems}
        customMedicines={customMedicines}
        prescriptions={prescriptions}
        prescriptionNote={prescriptionNote}
        selectedPincode={selectedPincode}
        initialManualAddress={manualAddress}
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
