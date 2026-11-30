"use client";

import React, { useEffect, useState, useMemo } from "react";
import {
  X,
  Plus,
  Minus,
  ShoppingBag,
  CheckCircle2,
  ArrowRight,
  MapPin,
  Clock,
  ExternalLink,
  AlertCircle,
  Loader2,
  LocateFixed,
  FileImage,
  QrCode,
  Copy,
  Download,
  Check,
} from "lucide-react";
import {
  CartItem,
  CustomMedicineItem,
  GeoLocationData,
  OrderRecord,
  PaymentMethod,
  PrescriptionAttachment,
} from "@/types/medicine";
import {
  SILIGURI_DELIVERY_ZONES,
  isServiceableSiliguri,
  calculateDeliveryFee,
  DELIVERY_PROMISE,
  DELIVERY_PROMISE_FULL,
} from "@/lib/delivery-config";
import { detectBrowserLocation, DetectedLocationResult } from "@/lib/geolocation";
import { PrescriptionUploader } from "./PrescriptionUploader";
import { buildUpiPaymentUri } from "@/lib/upi-qr";
import QRCode from "qrcode";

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
      SILIGURI_DELIVERY_ZONES.find((z) => z.pincode === selectedPincode)?.area ||
      SILIGURI_DELIVERY_ZONES[0].area
  );
  const [pincode, setPincode] = useState(
    initialGeoSuggestion?.pincode || selectedPincode || SILIGURI_DELIVERY_ZONES[0].pincode
  );
  const [addressLine, setAddressLine] = useState(initialGeoSuggestion?.addressLine || "");
  const [landmark, setLandmark] = useState("");
  const [deliveryInstructions, setDeliveryInstructions] = useState("");
  const [geoLocation, setGeoLocation] = useState<GeoLocationData | null>(initialGeoLocation);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [locationMessage, setLocationMessage] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);

  // STRICTLY ONLY TWO PAYMENT METHODS
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Cash on Delivery");
  const [customerUtr, setCustomerUtr] = useState("");
  const [submittingUtr, setSubmittingUtr] = useState(false);
  const [utrSuccess, setUtrSuccess] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Dynamic preview QR during checkout
  const [checkoutQrUrl, setCheckoutQrUrl] = useState<string>("");
  const [merchantUpiId, setMerchantUpiId] = useState<string>("medghar@upi");
  const [customPaymentQrUrl, setCustomPaymentQrUrl] = useState<string | null>(null);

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

  // Fetch configured merchant UPI ID and custom payment barcode on mount
  useEffect(() => {
    async function loadUpi() {
      try {
        const res = await fetch("/api/settings/public");
        if (res.ok) {
          const data = await res.json();
          if (data.merchantUpiId) {
            setMerchantUpiId(data.merchantUpiId);
          }
          if (data.customPaymentQrUrl) {
            setCustomPaymentQrUrl(data.customPaymentQrUrl);
          }
        }
      } catch {
        // use default fallback
      }
    }
    loadUpi();
  }, []);

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.medicine.price * item.quantity,
    0
  );
  const totalCount =
    cartItems.reduce((sum, item) => sum + item.quantity, 0) +
    customMedicines.reduce((sum, item) => sum + item.quantity, 0) +
    prescriptions.length;

  const hasOnlyCustomOrRx =
    cartItems.length === 0 && (customMedicines.length > 0 || prescriptions.length > 0);

  const serviceCheck = useMemo(() => isServiceableSiliguri(pincode, locality), [pincode, locality]);
  const deliveryFee = calculateDeliveryFee(subtotal, serviceCheck.zone);
  const grandTotal = subtotal + deliveryFee;
  const hasRxItem = cartItems.some((item) => item.medicine.rxRequired);

  // Generate dynamic QR preview when UPI is selected
  useEffect(() => {
    if (paymentMethod === "UPI Dynamic QR Code" && grandTotal > 0) {
      const uri = buildUpiPaymentUri({
        merchantUpiId,
        amount: grandTotal,
        orderId: "TEMP-" + Date.now().toString().slice(-4),
        note: `MEDGHAR Medicines`,
      });
      QRCode.toDataURL(uri, {
        errorCorrectionLevel: "M",
        margin: 2,
        width: 220,
        color: { dark: "#064e3b", light: "#ffffff" },
      })
        .then(setCheckoutQrUrl)
        .catch(() => setCheckoutQrUrl(""));
    }
  }, [paymentMethod, grandTotal, merchantUpiId]);

  if (!isOpen) return null;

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
        setLocationMessage("GPS pin attached & address suggested — please confirm flat/house number.");
      } else {
        setLocationMessage("GPS pin attached — please add house/street address below.");
      }
    } catch (err) {
      setLocationError(
        err instanceof Error ? err.message : "Could not detect location."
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
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (!serviceCheck.serviceable) {
      setError(serviceCheck.reason || "Delivery address is outside active Siliguri 12-hour operational coverage.");
      return;
    }

    if (hasRxItem && prescriptions.length === 0 && !prescriptionNote.trim()) {
      setError("This order contains Rx-only medicines. Please upload prescription or provide doctor details.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        customerName: customerName.trim(),
        customerPhone: digitsOnly,
        customerEmail: customerEmail.trim() || undefined,
        locality,
        pincode,
        addressLine: addressLine.trim(),
        landmark: landmark.trim() || undefined,
        location: geoLocation || undefined,
        deliverySlot: "Delivery within 12 Hours (Siliguri Operational Area)",
        deliveryInstructions: deliveryInstructions.trim() || undefined,
        paymentMethod,
        prescriptionNote: prescriptionNote.trim() || undefined,
        prescriptions,
        items: cartItems.map((item) => ({
          id: item.medicine.id,
          name: item.medicine.name,
          brand: item.medicine.brand,
          packSize: item.medicine.packSize,
          price: item.medicine.price,
          quantity: item.quantity,
          rxRequired: item.medicine.rxRequired,
          scheduleCategory: item.medicine.scheduleCategory,
        })),
        customMedicines,
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to place order.");
      }

      setConfirmedOrder(data.order as OrderRecord);
      setStep("confirmed");
      onClearCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error while placing order.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCustomerSubmitUtr = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmedOrder || !customerUtr.trim()) return;
    setSubmittingUtr(true);
    try {
      const res = await fetch(`/api/orders/${confirmedOrder.orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ upiTransactionRef: customerUtr.trim() }),
      });
      if (res.ok) {
        const data = await res.json();
        setConfirmedOrder(data.order as OrderRecord);
        setUtrSuccess(true);
      }
    } finally {
      setSubmittingUtr(false);
    }
  };

  const handleCopyUpiId = () => {
    const upi = confirmedOrder?.merchantUpiId || merchantUpiId;
    navigator.clipboard.writeText(upi);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-md"
      onClick={handleCloseDrawer}
      role="dialog"
      aria-modal="true"
      aria-label="Medicine cart and checkout"
    >
      <div
        className="animate-slide-in-right flex h-[100dvh] max-h-[100dvh] w-full sm:max-w-lg flex-col bg-[#07130F] text-slate-100 shadow-2xl border-l border-emerald-500/20 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-emerald-500/20 px-5 py-4 bg-[#091D17]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold">
              {step === "confirmed" ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                <ShoppingBag className="h-5 w-5" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-extrabold text-white truncate">
                {step === "cart" && `Medicine Cart (${totalCount})`}
                {step === "checkout" && "Siliguri 12-Hour Checkout"}
                {step === "confirmed" && "Order Placed Successfully"}
              </h2>
              <p className="text-xs text-emerald-300 font-semibold truncate flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-emerald-400" />
                <span>{DELIVERY_PROMISE} (Free above ₹499)</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCloseDrawer}
            className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {step === "cart" && (
            <>
              {totalCount === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center px-4">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0B231B] border border-emerald-500/25 text-emerald-400">
                    <ShoppingBag className="h-8 w-8" />
                  </div>
                  <h3 className="text-base font-bold text-white">Your cart is empty</h3>
                  <p className="mt-1 max-w-xs text-xs text-slate-400 leading-relaxed">
                    Search medicines from our catalog, upload doctor prescription, or request any unlisted medicine.
                  </p>
                  <div className="mt-5 flex flex-col gap-2.5 w-full max-w-xs">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenRxModal();
                      }}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-400/40 bg-amber-400/15 px-4 py-2.5 text-xs font-bold text-amber-200 hover:bg-amber-400/25 transition cursor-pointer"
                    >
                      <FileImage className="h-4 w-4" /> Upload Prescription (Rx)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenCustomModal();
                      }}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 px-4 py-2.5 text-xs font-bold text-slate-950 transition cursor-pointer shadow-lg shadow-emerald-500/20"
                    >
                      <Plus className="h-4 w-4" /> Request Unlisted Medicine
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Strict 12-Hour Delivery SLA Bar */}
                  <div className="flex items-center gap-2.5 rounded-xl bg-[#09221B] border border-emerald-500/30 px-3.5 py-2.5 text-xs font-semibold text-emerald-200">
                    <Clock className="h-4 w-4 shrink-0 text-emerald-400" />
                    <span>
                      {subtotal >= 499 || hasOnlyCustomOrRx ? (
                        <strong>You unlocked FREE Delivery within 12 Hours!</strong>
                      ) : (
                        <span>
                          Add <strong className="tabular-nums text-white">₹{499 - subtotal}</strong> more for FREE delivery (₹40 standard local fee).
                        </span>
                      )}
                    </span>
                  </div>

                  {/* Catalog Cart Items */}
                  <div className="space-y-3">
                    {cartItems.map(({ medicine, quantity }) => (
                      <div
                        key={medicine.id}
                        className="flex items-start justify-between gap-3 rounded-2xl border border-emerald-500/15 p-3.5 bg-[#091B15] shadow-lg hover:border-emerald-400/40 transition"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-sm font-bold text-white">
                              {medicine.name}
                            </p>
                            {medicine.rxRequired && (
                              <span className="shrink-0 rounded bg-amber-400/20 border border-amber-400/30 text-amber-300 px-1.5 py-0.5 text-[10px] font-bold">
                                Rx
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5 truncate">
                            {medicine.brand} • {medicine.packSize}
                          </p>
                          <p className="text-sm font-extrabold text-emerald-400 mt-2 tabular-nums">
                            ₹{medicine.price * quantity}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="inline-flex items-center gap-1 rounded-xl bg-[#06130F] border border-emerald-500/25 p-1 text-white">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(medicine.id, -1)}
                              className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-white/10 active:scale-90 transition cursor-pointer"
                              aria-label={`Remove one ${medicine.name}`}
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-5 text-center text-xs font-extrabold tabular-nums">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(medicine.id, 1)}
                              className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-white/10 active:scale-90 transition cursor-pointer"
                              aria-label={`Add one more ${medicine.name}`}
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Custom Requested Medicines */}
                  {customMedicines.length > 0 && (
                    <div className="space-y-2 rounded-2xl border border-emerald-500/20 bg-[#0B2119] p-3.5">
                      <p className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
                        Unlisted Custom Medicines ({customMedicines.length})
                      </p>
                      {customMedicines.map((c, idx) => (
                        <div key={idx} className="flex items-center justify-between text-xs py-1 border-b border-white/5 last:border-0">
                          <div>
                            <p className="font-bold text-white">{c.name}</p>
                            <p className="text-[11px] text-slate-400">Qty: {c.quantity}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveCustom(idx)}
                            className="text-slate-400 hover:text-rose-400 cursor-pointer"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Prescription Uploaded Box */}
                  {prescriptions.length > 0 && (
                    <div className="space-y-2 rounded-2xl border border-amber-400/25 bg-[#211A0B] p-3.5">
                      <p className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                        Prescription Files Attached ({prescriptions.length})
                      </p>
                      {prescriptions.map((rx) => (
                        <div key={rx.id} className="flex items-center justify-between text-xs py-1 border-b border-white/5 last:border-0">
                          <span className="truncate max-w-[240px] text-slate-200">{rx.fileName}</span>
                          <button
                            type="button"
                            onClick={() => onRemovePrescription(rx.id)}
                            className="text-slate-400 hover:text-rose-400 cursor-pointer"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {step === "checkout" && (
            <form id="medghar-checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/15 p-3 text-xs text-rose-300">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
                  <span>{error}</span>
                </div>
              )}

              {/* 12-Hour SLA Notification Badge */}
              <div className="p-3.5 rounded-xl bg-[#09221B] border border-emerald-500/30 text-xs text-emerald-200 space-y-1">
                <p className="font-extrabold flex items-center gap-1.5 text-white">
                  <Clock className="h-4 w-4 text-emerald-400" /> {DELIVERY_PROMISE}
                </p>
                <p className="text-[11px] text-slate-300">
                  {DELIVERY_PROMISE_FULL} Note: The 12-hour delivery SLA timer begins immediately upon order confirmation and prescription verification.
                </p>
              </div>

              {hasRxItem && (
                <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-xs text-amber-200">
                  Your cart contains <strong>Rx (Prescription)</strong> drugs. Our registered Siliguri pharmacist will review your prescription before dispatch.
                </div>
              )}

              {/* Customer Contact */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full rounded-xl border border-emerald-500/25 bg-[#091C16] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Mobile / WhatsApp (10 digits) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="e.g. 9832012345"
                    className="w-full rounded-xl border border-emerald-500/25 bg-[#091C16] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Email (Optional, For Order Receipt)
                </label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-emerald-500/25 bg-[#091C16] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                />
              </div>

              {/* GPS Location Option */}
              <div className="rounded-xl border border-emerald-500/25 bg-[#09221B] p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-white">
                      GPS Delivery Pin (Recommended)
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Pinpoints your exact doorstep for local Siliguri riders.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleDetectLocation}
                    disabled={detectingLocation}
                    className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-3 py-1.5 text-xs font-bold cursor-pointer disabled:opacity-60"
                  >
                    {detectingLocation ? (
                      <>
                        <Loader2 className="h-3 w-3 animate-spin" /> Detecting...
                      </>
                    ) : (
                      <>
                        <LocateFixed className="h-3 w-3" /> Pin GPS
                      </>
                    )}
                  </button>
                </div>

                {locationMessage && (
                  <p className="text-xs font-semibold text-emerald-300">{locationMessage}</p>
                )}
                {locationError && (
                  <p className="text-xs text-rose-400">{locationError}</p>
                )}
                {geoLocation && (
                  <div className="flex items-center justify-between text-xs bg-[#061510] p-2 rounded-lg border border-emerald-500/20">
                    <span className="text-slate-300 font-medium truncate">
                      GPS: {geoLocation.lat.toFixed(5)}, {geoLocation.lng.toFixed(5)}
                    </span>
                    <a
                      href={geoLocation.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-400 font-bold hover:underline inline-flex items-center gap-1 shrink-0"
                    >
                      Map <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
              </div>

              {/* Siliguri Delivery Address & Pincode Serviceability */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Siliguri Area / Ward *
                  </label>
                  <select
                    value={pincode}
                    onChange={(e) => {
                      const z = SILIGURI_DELIVERY_ZONES.find((zone) => zone.pincode === e.target.value);
                      setPincode(e.target.value);
                      if (z) setLocality(z.area.split(",")[0]);
                    }}
                    className="w-full rounded-xl border border-emerald-500/25 bg-[#091C16] px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none cursor-pointer"
                  >
                    {SILIGURI_DELIVERY_ZONES.map((z) => (
                      <option key={z.pincode} value={z.pincode} className="bg-[#091A14]">
                        {z.area} ({z.pincode})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Pincode *
                  </label>
                  <input
                    type="text"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="734001"
                    className="w-full rounded-xl border border-emerald-500/25 bg-[#091C16] px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Complete House / Flat / Street Address *
                </label>
                <textarea
                  required
                  rows={2}
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                  placeholder="House/Flat No., Building, Lane / Ward..."
                  className="w-full rounded-xl border border-emerald-500/25 bg-[#091C16] px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Landmark (Optional)
                  </label>
                  <input
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="e.g. Near Vega Circle, City Centre"
                    className="w-full rounded-xl border border-emerald-500/25 bg-[#091C16] px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Delivery Instructions (Optional)
                  </label>
                  <input
                    type="text"
                    value={deliveryInstructions}
                    onChange={(e) => setDeliveryInstructions(e.target.value)}
                    placeholder="e.g. Call before arrival / leave at gate"
                    className="w-full rounded-xl border border-emerald-500/25 bg-[#091C16] px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* EXACTLY TWO PAYMENT METHODS */}
              <div className="pt-1">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-300 mb-2">
                  Select Payment Method (Exactly 2 Options)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("Cash on Delivery")}
                    className={`p-3.5 rounded-xl border-2 text-left transition cursor-pointer ${
                      paymentMethod === "Cash on Delivery"
                        ? "border-emerald-500 bg-[#0E2820] text-white font-bold shadow-lg"
                        : "border-white/10 bg-[#081813] text-slate-300 hover:border-emerald-500/30"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold">1. Cash on Delivery (COD)</span>
                      {paymentMethod === "Cash on Delivery" && (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      )}
                    </div>
                    <p className="text-xs text-slate-400 font-normal mt-1">
                      Pay cash when our executive delivers your order.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("UPI Dynamic QR Code")}
                    className={`p-3.5 rounded-xl border-2 text-left transition cursor-pointer ${
                      paymentMethod === "UPI Dynamic QR Code"
                        ? "border-emerald-500 bg-[#0E2820] text-white font-bold shadow-lg"
                        : "border-white/10 bg-[#081813] text-slate-300 hover:border-emerald-500/30"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold">2. UPI QR Code</span>
                      {paymentMethod === "UPI Dynamic QR Code" && (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      )}
                    </div>
                    <p className="text-xs text-slate-400 font-normal mt-1">
                      Scan QR with GPay, PhonePe, Paytm, BHIM.
                    </p>
                  </button>
                </div>

                {/* If UPI Dynamic QR is chosen, preview QR details right here */}
                {paymentMethod === "UPI Dynamic QR Code" && (
                  <div className="mt-3 p-4 rounded-2xl border border-emerald-500/30 bg-[#081D17] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <QrCode className="h-4 w-4 text-emerald-400" /> Exact Payable: ₹{grandTotal}
                      </span>
                      <span className="text-[11px] font-bold text-amber-300 bg-amber-400/15 border border-amber-400/30 px-2 py-0.5 rounded-full">
                        Pending Verification
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-3 bg-[#061510] p-3 rounded-xl border border-emerald-500/20">
                      {customPaymentQrUrl ? (
                        <div className="relative flex flex-col items-center">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={customPaymentQrUrl}
                            alt="MEDGHAR Payment Barcode QR"
                            className="h-32 w-32 shrink-0 object-contain rounded-xl border-2 border-emerald-500/40 bg-[#060D0B] p-1.5 shadow-lg"
                          />
                          <span className="mt-1 text-[10px] font-bold text-emerald-400">Scan via Any UPI App</span>
                        </div>
                      ) : checkoutQrUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={checkoutQrUrl}
                          alt="Dynamic UPI QR"
                          className="h-32 w-32 shrink-0 object-contain rounded-xl border-2 border-emerald-500/40 bg-white p-1 shadow-lg"
                        />
                      ) : (
                        <div className="h-32 w-32 shrink-0 rounded-xl bg-white/5 flex items-center justify-center text-xs text-slate-400">
                          Generating QR...
                        </div>
                      )}

                      <div className="min-w-0 flex-1 space-y-2 text-xs text-slate-300">
                        <p>
                          <strong className="text-white">Merchant UPI ID:</strong>{" "}
                          <code className="bg-white/10 px-1.5 py-0.5 rounded font-bold text-emerald-300">
                            {merchantUpiId}
                          </code>
                        </p>
                        <button
                          type="button"
                          onClick={handleCopyUpiId}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 hover:underline cursor-pointer"
                        >
                          {copiedUpi ? (
                            <>
                              <Check className="h-3 w-3" /> Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" /> Copy UPI ID
                            </>
                          )}
                        </button>

                        {/* Mobile Direct Pay Buttons */}
                        <div className="pt-1.5 space-y-1.5">
                          <p className="text-[11px] font-bold text-white flex items-center gap-1">
                            <span>Direct Pay via Mobile UPI App:</span>
                          </p>
                          <div className="grid grid-cols-2 gap-2">
                            <a
                              href={`upi://pay?pa=${encodeURIComponent(merchantUpiId)}&pn=${encodeURIComponent("VISHAL RAJ SINGH")}&am=${grandTotal.toFixed(2)}&cu=INR&tn=${encodeURIComponent("MEDGHAR Siliguri")}&mode=02&purpose=00`}
                              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 px-2.5 py-2 text-xs font-bold text-slate-950 shadow-md shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-400 cursor-pointer"
                            >
                              <span>⚡ Open UPI App (₹{grandTotal})</span>
                            </a>
                            <a
                              href={`upi://pay?pa=${encodeURIComponent(merchantUpiId)}&pn=${encodeURIComponent("VISHAL RAJ SINGH")}&am=${grandTotal.toFixed(2)}&cu=INR&tn=${encodeURIComponent("MEDGHAR Siliguri")}&mode=02&purpose=00`}
                              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#5f259f] border border-purple-400/40 px-2.5 py-2 text-xs font-bold text-white shadow-md hover:bg-[#6c2bb3] cursor-pointer"
                            >
                              <span>Open PhonePe</span>
                            </a>
                          </div>
                        </div>

                        <p className="text-[11px] text-slate-400 pt-0.5">
                          Tap button on mobile to pay directly, or scan the QR code from another device.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </form>
          )}

          {step === "confirmed" && confirmedOrder && (
            <div className="animate-fade-up space-y-4">
              <div className="rounded-2xl bg-[#081F18] border border-emerald-500/30 p-5 text-center space-y-2">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-slate-950 font-black shadow-lg">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  {DELIVERY_PROMISE}
                </p>
                <h3 className="text-xl font-extrabold text-white">
                  Order #{confirmedOrder.orderId}
                </h3>
                <p className="text-xs text-slate-300 max-w-sm mx-auto">
                  {DELIVERY_PROMISE_FULL}
                </p>
              </div>

              {/* UPI Dynamic QR & UTR Submission Card */}
              {confirmedOrder.paymentMethod === "UPI Dynamic QR Code" && (
                <div className="rounded-2xl border-2 border-emerald-500/40 bg-[#0A1F18] p-4 shadow-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <QrCode className="h-5 w-5 text-emerald-400" />
                      <span className="text-sm font-extrabold text-white">
                        Dynamic UPI Payment (₹{confirmedOrder.totalAmount})
                      </span>
                    </div>
                    <span className="rounded-full bg-amber-400/20 border border-amber-400/30 text-amber-300 px-2.5 py-0.5 text-xs font-bold">
                      {confirmedOrder.paymentStatus}
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-4 bg-[#061410] p-4 rounded-xl border border-emerald-500/20">
                    {(customPaymentQrUrl || confirmedOrder.upiQrDataUrl) && (
                      <div className="text-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={customPaymentQrUrl || confirmedOrder.upiQrDataUrl}
                          alt="Payment QR"
                          className="h-40 w-40 object-contain rounded-2xl border-2 border-emerald-500/40 bg-[#060D0B] p-2 shadow-2xl"
                        />
                        <a
                          href={customPaymentQrUrl || confirmedOrder.upiQrDataUrl}
                          download={`medghar-upi-${confirmedOrder.orderId}.png`}
                          className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25 transition cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" /> Save QR Code
                        </a>
                      </div>
                    )}

                      <div className="flex-1 space-y-2.5 text-xs text-slate-300">
                        <div>
                          <span className="text-slate-400 block font-medium">Merchant UPI ID:</span>
                          <div className="flex items-center gap-2 mt-0.5">
                            <code className="bg-[#09221B] px-2 py-1 rounded border border-emerald-500/30 font-bold text-emerald-300 text-xs">
                              {confirmedOrder.merchantUpiId || merchantUpiId}
                            </code>
                            <button
                              type="button"
                              onClick={handleCopyUpiId}
                              className="p-1 text-slate-400 hover:text-emerald-300 cursor-pointer"
                              title="Copy UPI ID"
                            >
                              {copiedUpi ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                            </button>
                          </div>
                        </div>

                        {/* Direct Mobile UPI Pay Link */}
                        <div className="p-3 rounded-xl bg-[#09221B] border border-emerald-500/30 space-y-2">
                          <p className="font-extrabold text-white text-xs flex items-center gap-1.5">
                            <span>Direct Pay ₹{confirmedOrder.totalAmount} on your Mobile:</span>
                          </p>
                          <div className="grid grid-cols-2 gap-2">
                            <a
                              href={`upi://pay?pa=${encodeURIComponent(confirmedOrder.merchantUpiId || merchantUpiId)}&pn=${encodeURIComponent("VISHAL RAJ SINGH")}&am=${confirmedOrder.totalAmount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(`Order ${confirmedOrder.orderId}`)}&mode=02&purpose=00`}
                              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 px-3 py-2 text-xs font-bold text-slate-950 shadow-md shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-400 cursor-pointer text-center"
                            >
                              ⚡ Pay in Any UPI App
                            </a>
                            <a
                              href={`upi://pay?pa=${encodeURIComponent(confirmedOrder.merchantUpiId || merchantUpiId)}&pn=${encodeURIComponent("VISHAL RAJ SINGH")}&am=${confirmedOrder.totalAmount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(`Order ${confirmedOrder.orderId}`)}&mode=02&purpose=00`}
                              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#5f259f] border border-purple-400/40 px-3 py-2 text-xs font-bold text-white shadow-md hover:bg-[#6c2bb3] cursor-pointer text-center"
                            >
                              Pay with PhonePe
                            </a>
                          </div>
                          <p className="text-[10px] text-slate-400">
                            Click above to open PhonePe / GPay with the exact ₹{confirmedOrder.totalAmount} amount prefilled automatically.
                          </p>
                        </div>

                        <div className="text-[11px] text-slate-400 leading-relaxed bg-amber-400/10 p-2.5 rounded-lg border border-amber-400/25 text-amber-200">
                          <strong>Verification Policy:</strong> After completing payment in your UPI app, submit the 12-digit UTR below so our admin can verify against bank records.
                        </div>
                      </div>
                  </div>

                  {/* UTR Submission Box */}
                  <form onSubmit={handleCustomerSubmitUtr} className="space-y-2 pt-1">
                    <label className="block text-xs font-bold text-white">
                      Submit 12-Digit UPI UTR / Transaction Reference Number
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        value={customerUtr}
                        onChange={(e) => setCustomerUtr(e.target.value)}
                        placeholder="e.g. 431289012345"
                        className="flex-1 rounded-xl border border-emerald-500/25 bg-[#061410] px-3 py-2 text-sm text-white font-mono focus:border-emerald-400 focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={submittingUtr || !customerUtr.trim()}
                        className="rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 px-4 py-2 text-xs font-bold transition cursor-pointer"
                      >
                        {submittingUtr ? "Submitting..." : "Submit UTR"}
                      </button>
                    </div>
                    {utrSuccess && (
                      <p className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" /> UTR reference submitted successfully! Admin will verify.
                      </p>
                    )}
                  </form>
                </div>
              )}

              {/* COD Instruction Card */}
              {confirmedOrder.paymentMethod === "Cash on Delivery" && (
                <div className="rounded-2xl border border-emerald-500/20 bg-[#081B15] p-4 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-white">Payment: Cash on Delivery</span>
                    <span className="rounded-full bg-amber-400/20 border border-amber-400/30 text-amber-300 px-2 py-0.5 text-[11px] font-bold">
                      {confirmedOrder.paymentStatus}
                    </span>
                  </div>
                  <p className="text-slate-300">
                    Keep exact cash of <strong className="text-white">₹{confirmedOrder.totalAmount}</strong> ready at your doorstep. Our executive will mark payment collected upon hand-off.
                  </p>
                </div>
              )}

              {/* Order Summary */}
              <div className="rounded-2xl border border-emerald-500/20 bg-[#081914] p-4 space-y-2 text-xs">
                <p className="font-bold uppercase tracking-wider text-slate-400">
                  Order Details
                </p>
                <ul className="space-y-1.5 text-slate-300">
                  {confirmedOrder.items.map((item) => (
                    <li key={item.id} className="flex justify-between gap-2">
                      <span>{item.name} × <strong className="text-white">{item.quantity}</strong></span>
                      <span className="font-bold text-white">₹{item.price * item.quantity}</span>
                    </li>
                  ))}
                  {confirmedOrder.customMedicines?.map((c, idx) => (
                    <li key={idx} className="flex justify-between gap-2 text-emerald-300 font-medium">
                      <span>{c.name} × {c.quantity} (Unlisted)</span>
                      <span>Quote TBD</span>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-white/10 pt-2 flex justify-between text-sm font-extrabold text-white">
                  <span>Total Amount</span>
                  <span className="text-emerald-400">₹{confirmedOrder.totalAmount}</span>
                </div>
                <div className="pt-2 text-slate-400 flex items-start gap-1.5">
                  <MapPin className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    {confirmedOrder.addressLine}, {confirmedOrder.locality} ({confirmedOrder.pincode})
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {step !== "confirmed" && totalCount > 0 && (
          <div className="border-t border-emerald-500/20 bg-[#061410] px-5 py-4 space-y-3">
            <div className="space-y-1 text-xs text-slate-300">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-bold text-white tabular-nums">
                  {hasOnlyCustomOrRx ? "Confirmed by Pharmacist" : `₹${subtotal}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Siliguri Delivery Fee (Within 12 Hours)</span>
                <span className="font-bold text-emerald-400 tabular-nums">
                  {deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-black text-white pt-1 border-t border-white/10">
                <span>Total Payable</span>
                <span className="text-emerald-400 tabular-nums">
                  {hasOnlyCustomOrRx ? "TBD" : `₹${grandTotal}`}
                </span>
              </div>
            </div>

            {step === "cart" ? (
              <button
                type="button"
                onClick={() => setStep("checkout")}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/30 transition cursor-pointer"
              >
                Proceed to 12-Hour Checkout <ArrowRight className="h-4 w-4" />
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
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/30 disabled:opacity-60 transition cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Placing Order...
                    </>
                  ) : (
                    <>
                      Place Order ({paymentMethod === "UPI Dynamic QR Code" ? "UPI QR" : "Cash on Delivery"})
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {step === "confirmed" && (
          <div className="border-t border-emerald-500/20 bg-[#061410] px-5 py-4">
            <button
              type="button"
              onClick={handleCloseDrawer}
              className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 py-2.5 text-sm font-bold text-slate-950 transition cursor-pointer shadow-lg"
            >
              Continue Browsing
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
