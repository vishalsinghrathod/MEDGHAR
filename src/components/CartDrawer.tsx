"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  Truck,
  CheckCircle2,
  MessageCircle,
  Mail,
  ArrowRight,
  MapPin,
  Clock,
  ExternalLink,
  AlertCircle,
  Loader2,
  LocateFixed,
  FileImage,
} from "lucide-react";
import {
  CartItem,
  CustomMedicineItem,
  DeliverySlot,
  GeoLocationData,
  OrderRecord,
  PaymentMethod,
  PrescriptionAttachment,
} from "@/types/medicine";
import { LOCAL_DELIVERY_ZONES } from "@/data/medicines";
import { detectBrowserLocation, DetectedLocationResult } from "@/lib/geolocation";
import { PrescriptionUploader } from "./PrescriptionUploader";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialStep?: "cart" | "checkout";
  cartItems: CartItem[];
  customMedicines: CustomMedicineItem[];
  prescriptions: PrescriptionAttachment[];
  prescriptionNote: string;
  selectedPincode: string;
  initialGeoLocation?: GeoLocationData | null;
  initialGeoSuggestion?: DetectedLocationResult["suggestion"];
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveCustom: (index: number) => void;
  onAddPrescriptions: (items: PrescriptionAttachment[]) => void;
  onRemovePrescription: (id: string) => void;
  onChangePrescriptionNote: (value: string) => void;
  onClearCart: () => void;
  onOpenCustomModal: () => void;
  onOpenRxModal: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  initialStep = "cart",
  cartItems,
  customMedicines,
  prescriptions,
  prescriptionNote,
  selectedPincode,
  initialGeoLocation = null,
  initialGeoSuggestion = null,
  onUpdateQty,
  onRemoveCustom,
  onAddPrescriptions,
  onRemovePrescription,
  onChangePrescriptionNote,
  onClearCart,
  onOpenCustomModal,
  onOpenRxModal,
}: CartDrawerProps) {
  const [step, setStep] = useState<"cart" | "checkout" | "confirmed">(initialStep);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [locality, setLocality] = useState(
    initialGeoSuggestion?.locality ||
      LOCAL_DELIVERY_ZONES.find((z) => z.pincode === selectedPincode)?.area ||
      LOCAL_DELIVERY_ZONES[0].area
  );
  const [pincode, setPincode] = useState(
    initialGeoSuggestion?.pincode || selectedPincode || LOCAL_DELIVERY_ZONES[0].pincode
  );
  const [addressLine, setAddressLine] = useState(initialGeoSuggestion?.addressLine || "");
  const [landmark, setLandmark] = useState("");
  const [geoLocation, setGeoLocation] = useState<GeoLocationData | null>(initialGeoLocation);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [locationMessage, setLocationMessage] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [deliverySlot, setDeliverySlot] = useState<DeliverySlot>(
    "Express 4-Hour Delivery (Today)"
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Cash on Delivery");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const prevOpenRef = React.useRef(false);

  useEffect(() => {
    if (isOpen && !prevOpenRef.current) {
      setStep(initialStep);
    }
    prevOpenRef.current = isOpen;
  }, [isOpen, initialStep]);

  const handleCloseDrawer = React.useCallback(() => {
    if (step === "confirmed") {
      setStep("cart");
      setConfirmedOrder(null);
    }
    setError(null);
    onClose();
  }, [step, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleCloseDrawer();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleCloseDrawer]);

  if (!isOpen) return null;

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.medicine.price * item.quantity,
    0
  );
  const totalCount =
    cartItems.reduce((sum, item) => sum + item.quantity, 0) +
    customMedicines.reduce((sum, item) => sum + item.quantity, 0) +
    prescriptions.length;
  const hasOnlyCustomItems =
    cartItems.length === 0 && (customMedicines.length > 0 || prescriptions.length > 0);
  const deliveryFee = subtotal === 0 || subtotal >= 499 ? 0 : 40;
  const grandTotal = subtotal + deliveryFee;
  const hasRxItem = cartItems.some((item) => item.medicine.rxRequired);

  const handleDetectLocation = async () => {
    setLocationError(null);
    setLocationMessage(null);
    setDetectingLocation(true);
    try {
      const result = await detectBrowserLocation();
      setGeoLocation(result.location);
      if (result.suggestion) {
        if (result.suggestion.locality) setLocality(result.suggestion.locality);
        if (result.suggestion.pincode) setPincode(result.suggestion.pincode);
        if (result.suggestion.addressLine && !addressLine.trim()) {
          setAddressLine(result.suggestion.addressLine);
        }
        setLocationMessage("GPS pin attached & address suggested — add flat/house no. if needed.");
      } else {
        setLocationMessage("GPS pin attached — please type your house/street address below.");
      }
    } catch (err) {
      setLocationError(
        err instanceof Error ? err.message : "Could not detect current location."
      );
    } finally {
      setDetectingLocation(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const digitsOnly = customerPhone.replace(/[^\d]/g, "");
    if (digitsOnly.length < 10) {
      setError("Please enter a valid 10-digit mobile / WhatsApp number.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail: customerEmail.trim() || undefined,
          locality,
          pincode,
          addressLine,
          landmark: landmark.trim() || undefined,
          location: geoLocation || undefined,
          deliverySlot,
          paymentMethod,
          prescriptionNote: prescriptionNote.trim() || undefined,
          prescriptions: prescriptions.length > 0 ? prescriptions : undefined,
          items: cartItems.map((c) => ({
            id: c.medicine.id,
            name: c.medicine.name,
            brand: c.medicine.brand,
            packSize: c.medicine.packSize,
            price: c.medicine.price,
            quantity: c.quantity,
            rxRequired: c.medicine.rxRequired,
          })),
          customMedicines,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Unable to place your order. Please verify details.");
        setSubmitting(false);
        return;
      }

      setConfirmedOrder(data.order as OrderRecord);
      setStep("confirmed");
      onClearCart();
    } catch {
      setError("Network error while placing order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs"
      onClick={handleCloseDrawer}
      role="dialog"
      aria-modal="true"
      aria-label="Medicine cart and checkout"
    >
      <div
        className="animate-slide-in-right flex h-[100dvh] max-h-[100dvh] w-full sm:max-w-lg flex-col bg-[#0B1513] text-slate-100 shadow-2xl border-l border-white/10 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 sm:px-5 py-4 bg-gradient-to-r from-[#0D1C18] to-[#0B1513]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
              {step === "confirmed" ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                <ShoppingBag className="h-5 w-5" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-white truncate">
                {step === "cart" && `Your Medicine Cart (${totalCount})`}
                {step === "checkout" && "1-Day Local Delivery Details"}
                {step === "confirmed" && "Order Confirmed"}
              </h2>
              <p className="text-xs text-slate-400 truncate">
                {step === "confirmed"
                  ? "WhatsApp & Email notification triggered for shop owner"
                  : "Free 1-day local delivery on orders ₹499+"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCloseDrawer}
            className="rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4">
          {step === "cart" && (
            <>
              {totalCount === 0 ? (
                <div className="flex flex-col items-center justify-center py-14 text-center px-4">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15 border border-emerald-400/25 text-emerald-300">
                    <ShoppingBag className="h-8 w-8" />
                  </div>
                  <h3 className="text-base font-bold text-white">Your cart is empty</h3>
                  <p className="mt-1 max-w-xs text-sm text-slate-400">
                    Search medicines from our catalog, upload your doctor&apos;s prescription, or
                    request any unlisted medicine.
                  </p>
                  <div className="mt-5 flex flex-col gap-2.5 w-full max-w-xs">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenRxModal();
                      }}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-400/40 bg-amber-400/15 px-4 py-2.5 text-sm font-semibold text-amber-200 hover:bg-amber-400/25 transition cursor-pointer"
                    >
                      <FileImage className="h-4 w-4" /> Upload Prescription (Rx)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenCustomModal();
                      }}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-2.5 text-sm font-semibold text-emerald-300 hover:bg-emerald-500/25 transition cursor-pointer"
                    >
                      <Plus className="h-4 w-4" /> Request Any Unlisted Medicine
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Delivery promise bar */}
                  <div className="flex items-center gap-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-3.5 py-2.5 text-xs font-medium text-emerald-200">
                    <Truck className="h-4 w-4 shrink-0 text-emerald-400" />
                    {subtotal >= 499 || hasOnlyCustomItems ? (
                      <span>
                        {hasOnlyCustomItems
                          ? "1-Day Local Delivery — final bill confirmed by pharmacist on WhatsApp."
                          : "You unlocked FREE 1-Day Local Delivery!"}
                      </span>
                    ) : (
                      <span>
                        Add <strong className="tabular-nums text-white">₹{499 - subtotal}</strong>{" "}
                        more for FREE 1-day delivery (₹40 standard local fee).
                      </span>
                    )}
                  </div>

                  {/* Catalog Cart Items */}
                  <div className="space-y-3">
                    {cartItems.map(({ medicine, quantity }) => (
                      <div
                        key={medicine.id}
                        className="flex items-start justify-between gap-3 rounded-2xl border border-white/10 p-3.5 bg-[#101F1C]"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-sm font-bold text-white">
                              {medicine.name}
                            </p>
                            {medicine.rxRequired && (
                              <span className="shrink-0 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                                Rx
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5 truncate">
                            {medicine.brand} • {medicine.packSize}
                          </p>
                          <p className="mt-1.5 text-sm font-bold text-white tabular-nums">
                            ₹{medicine.price * quantity}{" "}
                            <span className="text-xs font-normal text-slate-400">
                              (₹{medicine.price} each)
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#081210] p-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(medicine.id, -1)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            {quantity === 1 ? (
                              <Trash2 className="h-3.5 w-3.5 text-rose-400" />
                            ) : (
                              <Minus className="h-3.5 w-3.5" />
                            )}
                          </button>
                          <span className="w-6 text-center text-xs font-bold text-white tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(medicine.id, 1)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Custom Medicine Requests */}
                  {customMedicines.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Custom Requested Medicines
                      </p>
                      {customMedicines.map((item, idx) => (
                        <div
                          key={`${item.name}-${idx}`}
                          className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-2.5"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-white truncate">
                              {item.name} × {item.quantity}
                            </p>
                            {item.note && (
                              <p className="text-xs text-slate-400 truncate">Note: {item.note}</p>
                            )}
                            <p className="text-[11px] font-medium text-emerald-300">
                              Price confirmed by pharmacist on WhatsApp
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveCustom(idx)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-rose-400 cursor-pointer shrink-0"
                            aria-label="Remove custom medicine"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="space-y-2 pt-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Doctor Prescription (Optional)
                    </p>
                    <PrescriptionUploader
                      compact
                      recommended={hasRxItem && prescriptions.length === 0}
                      prescriptions={prescriptions}
                      onAddPrescriptions={onAddPrescriptions}
                      onRemovePrescription={onRemovePrescription}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={onOpenCustomModal}
                    className="w-full rounded-xl border border-dashed border-emerald-400/35 bg-emerald-500/5 py-2.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/15 transition cursor-pointer"
                  >
                    + Add another unlisted medicine
                  </button>
                </div>
              )}
            </>
          )}

          {step === "checkout" && (
            <form id="medghar-checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {hasRxItem && (
                <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-xs text-amber-200">
                  Your cart contains <strong>Rx (Prescription)</strong> medicines. Our local
                  pharmacist may verify your doctor&apos;s prescription on WhatsApp before dispatch.
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full rounded-xl border border-white/15 bg-[#07100E] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-3 focus:ring-emerald-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Mobile / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full rounded-xl border border-white/15 bg-[#07100E] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-3 focus:ring-emerald-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Email (For Order Receipt Copy)
                </label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="name@example.com (optional)"
                  className="w-full rounded-xl border border-white/15 bg-[#07100E] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-3 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 mb-3">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white">
                      Current GPS Location (Optional)
                    </p>
                    <p className="text-[11px] text-slate-300">
                      Attach live GPS pin or type your delivery address below.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleDetectLocation}
                    disabled={detectingLocation}
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-60 transition cursor-pointer"
                  >
                    {detectingLocation ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Detecting...
                      </>
                    ) : (
                      <>
                        <LocateFixed className="h-3.5 w-3.5" /> Detect GPS
                      </>
                    )}
                  </button>
                </div>

                {locationMessage && (
                  <p className="mb-2 text-xs font-medium text-emerald-300">{locationMessage}</p>
                )}

                {locationError && (
                  <p className="mb-2 text-xs text-rose-400">{locationError}</p>
                )}

                {geoLocation && (
                  <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-emerald-400/30 bg-[#101F1C] px-3 py-2 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-emerald-300 truncate tabular-nums">
                        GPS Pin Attached ({geoLocation.lat.toFixed(5)}, {geoLocation.lng.toFixed(5)})
                      </p>
                      <a
                        href={geoLocation.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 hover:underline"
                      >
                        Verify on Google Maps <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setGeoLocation(null);
                        setLocationMessage(null);
                      }}
                      className="text-[11px] font-semibold text-slate-400 hover:text-rose-400 cursor-pointer shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Siliguri Area / Para *
                  </label>
                  <input
                    type="text"
                    required
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    placeholder="e.g. Sevoke Road, Hakim Para, Pradhan Nagar"
                    className="w-full rounded-xl border border-white/15 bg-[#07100E] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-3 focus:ring-emerald-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Pincode *
                  </label>
                  <input
                    type="text"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="734001"
                    className="w-full rounded-xl border border-white/15 bg-[#07100E] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-3 focus:ring-emerald-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Complete House / Flat / Street Address *
                </label>
                <textarea
                  required
                  rows={2}
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                  placeholder="House No., Ward / Lane, Floor..."
                  className="w-full rounded-xl border border-white/15 bg-[#07100E] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-3 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Landmark (Optional)
                </label>
                <input
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="Near Vega Circle, City Centre, Bidhan Market..."
                  className="w-full rounded-xl border border-white/15 bg-[#07100E] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-3 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  1-Day Delivery Window
                </label>
                <div className="space-y-2">
                  {(
                    [
                      "Express 4-Hour Delivery (Today)",
                      "Evening Slot (5 PM - 9 PM Today)",
                      "Next Morning (8 AM - 12 PM, Within 24h)",
                    ] as DeliverySlot[]
                  ).map((slot) => (
                    <label
                      key={slot}
                      className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold cursor-pointer transition ${
                        deliverySlot === slot
                          ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                          : "border-white/10 bg-[#07100E] text-slate-300 hover:bg-white/5"
                      }`}
                    >
                      <input
                        type="radio"
                        name="deliverySlot"
                        checked={deliverySlot === slot}
                        onChange={() => setDeliverySlot(slot)}
                        className="accent-emerald-400"
                      />
                      <Clock className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span>{slot}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Payment Method
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {(["Cash on Delivery", "UPI on Delivery"] as PaymentMethod[]).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition cursor-pointer ${
                        paymentMethod === method
                          ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-300"
                          : "border-white/10 bg-[#07100E] text-slate-300 hover:bg-white/5"
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Upload Doctor Prescription (Optional)
                </label>
                <PrescriptionUploader
                  compact
                  recommended={hasRxItem && prescriptions.length === 0}
                  prescriptions={prescriptions}
                  onAddPrescriptions={onAddPrescriptions}
                  onRemovePrescription={onRemovePrescription}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Pharmacist / Prescription Note (Optional)
                </label>
                <input
                  type="text"
                  value={prescriptionNote}
                  onChange={(e) => onChangePrescriptionNote(e.target.value)}
                  placeholder="Call before arriving / Doctor Rx reference..."
                  className="w-full rounded-xl border border-white/15 bg-[#07100E] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-3 focus:ring-emerald-500/20"
                />
              </div>
            </form>
          )}

          {step === "confirmed" && confirmedOrder && (
            <div className="animate-fade-up space-y-4">
              <div className="rounded-2xl bg-gradient-to-b from-emerald-500/15 to-[#101F1C] border border-emerald-400/30 p-4 text-center">
                <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500 text-slate-950">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  1-Day Delivery Confirmed
                </p>
                <h3 className="mt-0.5 text-lg font-extrabold text-white">
                  Order #{confirmedOrder.orderId}
                </h3>
                <p className="mt-1 text-xs text-slate-300">
                  Slot: <strong className="text-white">{confirmedOrder.deliverySlot}</strong>
                </p>
              </div>

              {/* Notification Status Cards */}
              <div className="space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Shop Owner Notification Dispatch
                </p>

                {/* WhatsApp Notification Status */}
                <div className="rounded-xl border border-white/10 p-3.5 bg-[#101F1C] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-white">
                      <MessageCircle className="h-4 w-4 text-emerald-400" />
                      WhatsApp Alert
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        confirmedOrder.notifications.whatsapp.status === "sent"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : confirmedOrder.notifications.whatsapp.status === "preview_ready"
                          ? "bg-sky-500/20 text-sky-300"
                          : "bg-rose-500/20 text-rose-300"
                      }`}
                    >
                      {confirmedOrder.notifications.whatsapp.status === "sent"
                        ? "Auto-Sent"
                        : confirmedOrder.notifications.whatsapp.status === "preview_ready"
                        ? "Ready to Send"
                        : "Retry via Link"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">
                    {confirmedOrder.notifications.whatsapp.detail}
                  </p>
                  {confirmedOrder.notifications.whatsapp.whatsappUrl && (
                    <a
                      href={confirmedOrder.notifications.whatsapp.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-lg bg-[#25D366] px-3 py-2 text-xs font-bold text-slate-950 hover:bg-[#1fb857] transition text-center"
                    >
                      <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>Send / View Medicine List on WhatsApp</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  )}
                </div>

                {/* Email Notification Status */}
                <div className="rounded-xl border border-white/10 p-3.5 bg-[#101F1C] space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-white">
                      <Mail className="h-4 w-4 text-emerald-400" />
                      Email Alert
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        confirmedOrder.notifications.email.status === "sent"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : confirmedOrder.notifications.email.status === "preview_ready"
                          ? "bg-sky-500/20 text-sky-300"
                          : "bg-rose-500/20 text-rose-300"
                      }`}
                    >
                      {confirmedOrder.notifications.email.status === "sent"
                        ? "Email Sent"
                        : confirmedOrder.notifications.email.status === "preview_ready"
                        ? "Order Recorded"
                        : "Pending Verification"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">
                    {confirmedOrder.notifications.email.detail}
                  </p>
                  <p className="text-[11px] text-slate-400 break-all">
                    Recipient: {confirmedOrder.notifications.email.recipient}
                  </p>
                </div>
              </div>

              {/* Ordered Medicine Summary */}
              <div className="rounded-xl border border-white/10 bg-[#081210] p-3.5 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Ordered Medicine List
                </p>
                <ul className="space-y-1.5 text-xs text-slate-200">
                  {confirmedOrder.items.map((item) => (
                    <li key={item.id} className="flex justify-between gap-2">
                      <span>
                        {item.name} × <strong>{item.quantity}</strong>
                      </span>
                      <span className="font-semibold tabular-nums shrink-0 text-white">
                        ₹{item.price * item.quantity}
                      </span>
                    </li>
                  ))}
                  {confirmedOrder.customMedicines?.map((c, idx) => (
                    <li key={idx} className="flex justify-between gap-2 text-emerald-300">
                      <span>
                        {c.name} × <strong>{c.quantity}</strong> (Requested)
                      </span>
                      <span className="font-medium shrink-0">TBD</span>
                    </li>
                  ))}
                  {confirmedOrder.prescriptions && confirmedOrder.prescriptions.length > 0 && (
                    <li className="flex justify-between gap-2 text-amber-200 pt-1">
                      <span className="truncate">
                        Prescription Attached:{" "}
                        <strong>
                          {confirmedOrder.prescriptions.map((rx) => rx.fileName).join(", ")}
                        </strong>
                      </span>
                      <span className="font-medium shrink-0">
                        ({confirmedOrder.prescriptions.length} Rx)
                      </span>
                    </li>
                  )}
                </ul>
                <div className="border-t border-white/10 pt-2 flex justify-between text-sm font-bold text-white">
                  <span>Total ({confirmedOrder.paymentMethod})</span>
                  <span className="tabular-nums text-emerald-400">
                    {confirmedOrder.totalAmount > 0 ? `₹${confirmedOrder.totalAmount}` : "TBD"}
                  </span>
                </div>
                <div className="flex items-start gap-1.5 text-[11px] text-slate-300 pt-1">
                  <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5 text-emerald-400" />
                  <div>
                    <span>
                      {confirmedOrder.addressLine}, {confirmedOrder.locality} (
                      {confirmedOrder.pincode})
                    </span>
                    {confirmedOrder.location?.googleMapsUrl && (
                      <div className="mt-1">
                        <a
                          href={confirmedOrder.location.googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-emerald-300 hover:underline"
                        >
                          GPS Delivery Pin Attached <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {step !== "confirmed" && totalCount > 0 && (
          <div className="border-t border-white/10 bg-[#081210] px-4 sm:px-5 py-4 space-y-3">
            <div className="space-y-1 text-xs text-slate-300">
              <div className="flex justify-between">
                <span>Medicines Subtotal</span>
                <span className="font-semibold text-white tabular-nums">
                  {hasOnlyCustomItems ? "Confirmed by Pharmacist" : `₹${subtotal}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span>1-Day Local Delivery</span>
                <span className="font-semibold text-emerald-400 tabular-nums">
                  {deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}
                </span>
              </div>
              <div className="flex justify-between text-sm font-extrabold text-white pt-1 border-t border-white/10">
                <span>Total Payable</span>
                <span className="tabular-nums text-emerald-400">
                  {hasOnlyCustomItems ? "TBD" : `₹${grandTotal}`}
                </span>
              </div>
            </div>

            {step === "cart" ? (
              <button
                type="button"
                onClick={() => setStep("checkout")}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 py-3 text-sm font-bold text-slate-950 shadow-sm hover:from-emerald-400 hover:to-teal-500 transition cursor-pointer"
              >
                Proceed to 1-Day Checkout <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep("cart")}
                  className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-200 hover:bg-white/10 cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="medghar-checkout-form"
                  disabled={submitting}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 py-3 text-sm font-bold text-slate-950 shadow-sm hover:from-emerald-400 hover:to-teal-500 disabled:opacity-60 transition cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Placing Order...
                    </>
                  ) : (
                    <>
                      {hasOnlyCustomItems
                        ? prescriptions.length > 0 && customMedicines.length === 0
                          ? "Place Prescription Order"
                          : "Place Custom Order"
                        : `Place Order (₹${grandTotal})`}{" "}
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {step === "confirmed" && (
          <div className="border-t border-white/10 bg-[#081210] px-4 sm:px-5 py-4">
            <button
              type="button"
              onClick={handleCloseDrawer}
              className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 py-2.5 text-sm font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-500 transition cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
