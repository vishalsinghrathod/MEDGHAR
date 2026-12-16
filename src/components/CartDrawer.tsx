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
  Download,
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
  isServiceableSiliguri,
  calculateDeliveryFee,
} from "@/lib/delivery-config";
import { detectBrowserLocation, DetectedLocationResult } from "@/lib/geolocation";
import { buildUpiPaymentUri, DEFAULT_MERCHANT_UPI_ID } from "@/lib/upi-qr";
import { PrescriptionUploader } from "./PrescriptionUploader";
import QRCode from "qrcode";
import { useLanguage } from "./LanguageContext";
import { UpiManualPayActions } from "./UpiManualPayActions";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialStep?: "cart" | "checkout";
  cartItems: CartItem[];
  customMedicines: CustomMedicineItem[];
  prescriptions: PrescriptionAttachment[];
  prescriptionNote: string;
  selectedPincode: string;
  initialManualAddress?: string;
  initialGeoLocation?: GeoLocationData | null;
  initialGeoSuggestion?: DetectedLocationResult["suggestion"];
  initialCustomerName?: string;
  initialCustomerPhone?: string;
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
  initialManualAddress = "",
  initialGeoLocation = null,
  initialGeoSuggestion = null,
  initialCustomerName = "",
  initialCustomerPhone = "",
  onUpdateQty,
  onRemoveCustom,
  onAddPrescriptions,
  onRemovePrescription,
  onChangePrescriptionNote,
  onClearCart,
  onOpenCustomModal,
  onOpenRxModal,
}: CartDrawerProps) {
  const { t } = useLanguage();
  const [step, setStep] = useState<"cart" | "checkout" | "confirmed">(initialStep);
  const [customerName, setCustomerName] = useState(initialCustomerName);
  const [customerPhone, setCustomerPhone] = useState(initialCustomerPhone);
  const [customerEmail, setCustomerEmail] = useState("");
  const [locality, setLocality] = useState(
    initialGeoSuggestion?.locality || initialManualAddress || ""
  );
  const [pincode, setPincode] = useState(
    initialGeoSuggestion?.pincode || selectedPincode || ""
  );
  const [addressLine, setAddressLine] = useState(
    initialGeoSuggestion?.addressLine || initialManualAddress || ""
  );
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

  // Dynamic preview QR during checkout
  const [checkoutQrUrl, setCheckoutQrUrl] = useState<string>("");
  const [merchantUpiId, setMerchantUpiId] = useState<string>(DEFAULT_MERCHANT_UPI_ID);
  const [customPaymentQrUrl, setCustomPaymentQrUrl] = useState<string | null>("/payment-qr.png");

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
      setError(serviceCheck.reason || "Delivery address is outside active Siliguri 1-hour operational coverage.");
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
        deliverySlot: "Delivery within 1 Hours (Siliguri Operational Area)",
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

      const createdOrder = data.order as OrderRecord;
      const rawWaUrl = createdOrder.notifications?.whatsapp?.whatsappUrl;
      if (rawWaUrl) {
        const waUrl = rawWaUrl.replace(/https:\/\/wa\.me\/\d+/, "https://wa.me/918250170240");
        window.open(waUrl, "_blank", "noopener,noreferrer");
      }
      try {
        const raw = localStorage.getItem("medghar_recent_orders");
        const prev = raw ? (JSON.parse(raw) as { orderId: string; customerPhone: string; totalAmount: number; createdAt: string }[]) : [];
        const next = [
          {
            orderId: createdOrder.orderId,
            customerPhone: createdOrder.customerPhone,
            totalAmount: createdOrder.totalAmount,
            createdAt: createdOrder.createdAt,
          },
          ...prev.filter((o) => o.orderId !== createdOrder.orderId),
        ].slice(0, 10);
        localStorage.setItem("medghar_recent_orders", JSON.stringify(next));
      } catch {
        // ignore localStorage errors
      }
      setConfirmedOrder(createdOrder);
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

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs"
      onClick={handleCloseDrawer}
      role="dialog"
      aria-modal="true"
      aria-label="Medicine cart and checkout"
    >
      <div
        className="animate-slide-in-right flex h-[100dvh] max-h-[100dvh] w-full sm:max-w-lg flex-col bg-white text-slate-900 shadow-2xl border-l border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 sm:px-5 py-4 bg-[#ECF9F5]">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 border border-emerald-200 text-emerald-700 font-bold">
              {step === "confirmed" ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                <ShoppingBag className="h-5 w-5" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-extrabold text-slate-900 truncate">
                {step === "cart" && `${t.cartDrawer.medicineCart} (${totalCount})`}
                {step === "checkout" && t.cartDrawer.checkoutTitle}
                {step === "confirmed" && t.cartDrawer.orderPlacedTitle}
              </h2>
              <p className="text-xs text-emerald-700 font-semibold truncate flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span className="truncate">{t.nav.deliveryPromise} ({t.cartDrawer.freeAbove})</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCloseDrawer}
            className="rounded-lg p-2 text-slate-500 hover:bg-emerald-100/70 hover:text-slate-900 cursor-pointer shrink-0"
            aria-label={t.productModal.close}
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
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#ECF9F5] border border-emerald-200 text-emerald-600">
                    <ShoppingBag className="h-8 w-8" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{t.cartDrawer.emptyTitle}</h3>
                  <p className="mt-1 max-w-xs text-xs text-slate-500 leading-relaxed">
                    {t.cartDrawer.emptyDesc}
                  </p>
                  <div className="mt-5 flex flex-col gap-2.5 w-full max-w-xs">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenRxModal();
                      }}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-bold text-amber-800 hover:bg-amber-100 transition cursor-pointer"
                    >
                      <FileImage className="h-4 w-4 text-amber-600" /> {t.cartDrawer.uploadRxBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenCustomModal();
                      }}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white transition cursor-pointer shadow-xs"
                    >
                      <Plus className="h-4 w-4" /> {t.cartDrawer.requestUnlistedBtn}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Strict 1-Hour Delivery SLA Bar */}
                  <div className="flex items-center gap-2.5 rounded-xl bg-[#ECF9F5] border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
                    <Clock className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      {subtotal >= 499 || hasOnlyCustomOrRx ? (
                        <strong>{t.cartDrawer.unlockedFreeDelivery}</strong>
                      ) : (
                        <span>
                          {t.cartDrawer.addMoreForFree}{" "}
                          <strong className="tabular-nums text-slate-900">₹{499 - subtotal}</strong>{" "}
                          {t.cartDrawer.moreForFreeEnd}
                        </span>
                      )}
                    </span>
                  </div>

                  {/* Catalog Cart Items */}
                  <div className="space-y-3">
                    {cartItems.map(({ medicine, quantity }) => (
                      <div
                        key={medicine.id}
                        className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 p-3.5 bg-white shadow-xs hover:border-emerald-300 transition"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-sm font-bold text-slate-900">
                              {medicine.name}
                            </p>
                            {medicine.rxRequired && (
                              <span className="shrink-0 rounded bg-amber-50 border border-amber-200 text-amber-800 px-1.5 py-0.5 text-[10px] font-bold">
                                Rx
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5 truncate">
                            {medicine.brand} • {medicine.packSize}
                          </p>
                          <p className="text-sm font-extrabold text-emerald-700 mt-2 tabular-nums">
                            ₹{medicine.price * quantity}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="inline-flex items-center gap-1 rounded-xl bg-slate-50 border border-slate-200 p-1 text-slate-900">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(medicine.id, -1)}
                              className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-emerald-100 hover:text-emerald-800 active:scale-90 transition cursor-pointer"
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
                              className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-emerald-100 hover:text-emerald-800 active:scale-90 transition cursor-pointer"
                              aria-label={`Add one more ${medicine.name}`}
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Custom Requested Medicines (names stay in English) */}
                  {customMedicines.length > 0 && (
                    <div className="space-y-2 rounded-2xl border border-emerald-200 bg-[#ECF9F5] p-3.5">
                      <p className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                        {t.cartDrawer.unlistedCustomHeader} ({customMedicines.length})
                      </p>
                      {customMedicines.map((c, idx) => (
                        <div key={idx} className="flex items-center justify-between text-xs py-1 border-b border-emerald-200/60 last:border-0">
                          <div>
                            <p className="font-bold text-slate-900">{c.name}</p>
                            <p className="text-[11px] text-slate-600">{t.cartDrawer.qty}: {c.quantity}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveCustom(idx)}
                            className="text-slate-500 hover:text-rose-600 cursor-pointer"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Prescription Upload (only when cart contains Rx medicine) */}
                  {hasRxItem && (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-2">
                      <p className="text-xs font-bold text-amber-900">
                        {t.cartDrawer.rxWarningCheckout}
                      </p>
                      <PrescriptionUploader
                        prescriptions={prescriptions}
                        onAddPrescriptions={onAddPrescriptions}
                        onRemovePrescription={onRemovePrescription}
                        compact
                        recommended
                      />
                    </div>
                  )}

                  {/* Prescription Uploaded Box (for standalone uploaded Rx without Rx cart items) */}
                  {!hasRxItem && prescriptions.length > 0 && (
                    <div className="space-y-2 rounded-2xl border border-amber-200 bg-amber-50 p-3.5">
                      <p className="text-xs font-bold text-amber-900 uppercase tracking-wider">
                        {t.cartDrawer.rxFilesHeader} ({prescriptions.length})
                      </p>
                      {prescriptions.map((rx) => (
                        <div key={rx.id} className="flex items-center justify-between text-xs py-1 border-b border-amber-200/60 last:border-0">
                          <span className="truncate max-w-[240px] text-slate-800">{rx.fileName}</span>
                          <button
                            type="button"
                            onClick={() => onRemovePrescription(rx.id)}
                            className="text-slate-500 hover:text-rose-600 cursor-pointer"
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
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
                  <span>{error}</span>
                </div>
              )}

              {/* 1-Hour SLA Notification Badge */}
              <div className="p-3.5 rounded-xl bg-[#ECF9F5] border border-emerald-200 text-xs text-emerald-900 space-y-1">
                <p className="font-extrabold flex items-center gap-1.5 text-slate-900">
                  <Clock className="h-4 w-4 text-emerald-600" /> {t.nav.deliveryPromise}
                </p>
                <p className="text-[11px] text-slate-600">
                  {t.cartDrawer.slaNote}
                </p>
              </div>

              {hasRxItem && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 space-y-2.5">
                  <p className="font-semibold">{t.cartDrawer.rxWarningCheckout}</p>
                  <PrescriptionUploader
                    prescriptions={prescriptions}
                    onAddPrescriptions={onAddPrescriptions}
                    onRemovePrescription={onRemovePrescription}
                    compact
                    recommended
                  />
                </div>
              )}

              {/* Customer Contact */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.cartDrawer.customerNameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={t.cartDrawer.customerNamePlaceholder}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.cartDrawer.phoneLabel}
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder={t.cartDrawer.phonePlaceholder}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t.cartDrawer.emailLabel}
                </label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>

              {/* GPS Location Option */}
              <div className="rounded-xl border border-emerald-200 bg-[#ECF9F5] p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      {t.cartDrawer.gpsTitle}
                    </p>
                    <p className="text-[11px] text-slate-600">
                      {t.cartDrawer.gpsDesc}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleDetectLocation}
                    disabled={detectingLocation}
                    className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 text-xs font-bold cursor-pointer disabled:opacity-60"
                  >
                    {detectingLocation ? (
                      <>
                        <Loader2 className="h-3 w-3 animate-spin" /> {t.cartDrawer.detecting}
                      </>
                    ) : (
                      <>
                        <LocateFixed className="h-3 w-3" /> {t.cartDrawer.pinGps}
                      </>
                    )}
                  </button>
                </div>

                {locationMessage && (
                  <p className="text-xs font-semibold text-emerald-700">{locationMessage}</p>
                )}
                {locationError && (
                  <p className="text-xs text-rose-600">{locationError}</p>
                )}
                {geoLocation && (
                  <div className="flex items-center justify-between text-xs bg-white p-2 rounded-lg border border-emerald-200">
                    <span className="text-slate-700 font-medium truncate">
                      GPS: {geoLocation.lat.toFixed(5)}, {geoLocation.lng.toFixed(5)}
                    </span>
                    <a
                      href={geoLocation.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-700 font-bold hover:underline inline-flex items-center gap-1 shrink-0"
                    >
                      {t.cartDrawer.map} <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
              </div>

              {/* Siliguri Delivery Address & Pincode Serviceability */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.cartDrawer.areaLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    placeholder="e.g. Sevoke Road, Hakim Para, Matigara"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.cartDrawer.pincodeLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="734001"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t.cartDrawer.addressLabel}
                </label>
                <textarea
                  required
                  rows={2}
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                  placeholder={t.cartDrawer.addressPlaceholder}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.cartDrawer.landmarkLabel}
                  </label>
                  <input
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder={t.cartDrawer.landmarkPlaceholder}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.cartDrawer.instructionsLabel}
                  </label>
                  <input
                    type="text"
                    value={deliveryInstructions}
                    onChange={(e) => setDeliveryInstructions(e.target.value)}
                    placeholder={t.cartDrawer.instructionsPlaceholder}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* EXACTLY TWO PAYMENT METHODS */}
              <div className="pt-1">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                  {t.cartDrawer.paymentHeading}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("Cash on Delivery")}
                    className={`p-3.5 rounded-xl border-2 text-left transition cursor-pointer ${
                      paymentMethod === "Cash on Delivery"
                        ? "border-emerald-600 bg-[#ECF9F5] text-slate-900 font-bold shadow-xs"
                        : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold">{t.cartDrawer.codTitle}</span>
                      {paymentMethod === "Cash on Delivery" && (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      )}
                    </div>
                    <p className="text-xs text-slate-500 font-normal mt-1">
                      {t.cartDrawer.codDesc}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("UPI Dynamic QR Code")}
                    className={`p-3.5 rounded-xl border-2 text-left transition cursor-pointer ${
                      paymentMethod === "UPI Dynamic QR Code"
                        ? "border-emerald-600 bg-[#ECF9F5] text-slate-900 font-bold shadow-xs"
                        : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold">{t.cartDrawer.upiTitle}</span>
                      {paymentMethod === "UPI Dynamic QR Code" && (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      )}
                    </div>
                    <p className="text-xs text-slate-500 font-normal mt-1">
                      {t.cartDrawer.upiDesc}
                    </p>
                  </button>
                </div>

                {/* If UPI Dynamic QR is chosen, preview QR details right here */}
                {paymentMethod === "UPI Dynamic QR Code" && (
                  <div className="mt-3 p-4 rounded-2xl border border-emerald-200 bg-[#ECF9F5] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <QrCode className="h-4 w-4 text-emerald-600" /> {t.cartDrawer.exactPayable} ₹{grandTotal}
                      </span>
                      <span className="text-[11px] font-bold text-amber-800 bg-amber-100 border border-amber-200 px-2 py-0.5 rounded-full">
                        {t.cartDrawer.pendingVerification}
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3 bg-white p-3 rounded-xl border border-emerald-200">
                      {customPaymentQrUrl ? (
                        <div className="relative flex flex-col items-center shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={customPaymentQrUrl}
                            alt="MEDGHAR Payment Barcode QR"
                            className="h-32 w-32 shrink-0 object-contain rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs"
                          />
                          <a
                            href={customPaymentQrUrl}
                            download="medghar-upi-qr.png"
                            className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 hover:underline"
                          >
                            <Download className="h-3 w-3" /> {t.cartDrawer.saveQrCode}
                          </a>
                        </div>
                      ) : checkoutQrUrl ? (
                        <div className="flex flex-col items-center shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={checkoutQrUrl}
                            alt="Dynamic UPI QR"
                            className="h-32 w-32 shrink-0 object-contain rounded-xl border border-slate-200 bg-white p-1 shadow-xs"
                          />
                          <span className="mt-1 text-[10px] font-bold text-emerald-700">{t.cartDrawer.scanAnyUpi}</span>
                        </div>
                      ) : (
                        <div className="h-32 w-32 shrink-0 rounded-xl bg-slate-100 flex items-center justify-center text-xs text-slate-500">
                          {t.cartDrawer.generatingQr}
                        </div>
                      )}

                      <UpiManualPayActions theme="light" amount={grandTotal} merchantUpiId={merchantUpiId} />
                    </div>
                  </div>
                )}
              </div>
            </form>
          )}

          {step === "confirmed" && confirmedOrder && (
            <div className="animate-fade-up space-y-4">
              {confirmedOrder.notifications?.whatsapp?.whatsappUrl && (
                <a
                  href={confirmedOrder.notifications.whatsapp.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] hover:bg-[#1ebe5d] py-3 px-4 text-sm font-extrabold text-white shadow-sm transition"
                >
                  Send Order Details on WhatsApp <ExternalLink className="h-4 w-4" />
                </a>
              )}
              <div className="rounded-2xl bg-[#ECF9F5] border border-emerald-200 p-5 text-center space-y-2">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white font-black shadow-sm">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  {t.nav.deliveryPromise}
                </p>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {t.cartDrawer.orderHeadingPrefix}{confirmedOrder.orderId}
                </h3>
                <p className="text-xs text-slate-600 max-w-sm mx-auto">
                  {t.cartDrawer.slaNote}
                </p>
              </div>

                  {/* UPI Dynamic QR & UTR Submission Card */}
              {confirmedOrder.paymentMethod === "UPI Dynamic QR Code" && (
                <div className="rounded-2xl border border-emerald-200 bg-white p-3.5 sm:p-4 shadow-sm space-y-3 overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <QrCode className="h-5 w-5 text-emerald-600 shrink-0" />
                      <span className="text-sm font-extrabold text-slate-900">
                        {t.cartDrawer.dynamicUpiPayment} (₹{confirmedOrder.totalAmount})
                      </span>
                    </div>
                    <span className="rounded-full bg-amber-100 border border-amber-200 text-amber-800 px-2.5 py-0.5 text-xs font-bold shrink-0">
                      {confirmedOrder.paymentStatus}
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 bg-slate-50 p-3 sm:p-4 rounded-xl border border-slate-200">
                    {(customPaymentQrUrl || confirmedOrder.upiQrDataUrl) && (
                      <div className="text-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={customPaymentQrUrl || confirmedOrder.upiQrDataUrl}
                          alt="Payment QR"
                          className="h-40 w-40 object-contain rounded-2xl border border-slate-200 bg-white p-2 shadow-xs"
                        />
                        <a
                          href={customPaymentQrUrl || confirmedOrder.upiQrDataUrl}
                          download={`medghar-upi-${confirmedOrder.orderId}.png`}
                          className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[#ECF9F5] border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700 hover:bg-emerald-100 transition cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" /> {t.cartDrawer.saveQrCode}
                        </a>
                      </div>
                    )}

                      <div className="flex-1 space-y-2.5 text-xs text-slate-700 min-w-0 w-full">
                        <UpiManualPayActions
                          theme="light"
                          amount={confirmedOrder.totalAmount}
                          merchantUpiId={confirmedOrder.merchantUpiId || merchantUpiId}
                        />

                        <div className="text-[11px] leading-relaxed bg-amber-50 p-2.5 rounded-lg border border-amber-200 text-amber-900">
                          <strong>{t.cartDrawer.verificationPolicyTitle}</strong> {t.cartDrawer.verificationPolicyBody}
                        </div>
                      </div>
                  </div>

                  {/* UTR Submission Box */}
                  <form onSubmit={handleCustomerSubmitUtr} className="space-y-2 pt-1">
                    <label className="block text-xs font-bold text-slate-700">
                      {t.cartDrawer.submitUtrLabel}
                    </label>
                    <div className="flex gap-2 min-w-0">
                      <input
                        type="text"
                        required
                        value={customerUtr}
                        onChange={(e) => setCustomerUtr(e.target.value)}
                        placeholder="e.g. 431289012345"
                        className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 font-mono placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={submittingUtr || !customerUtr.trim()}
                        className="shrink-0 whitespace-nowrap rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-3.5 sm:px-4 py-2 text-xs font-bold transition cursor-pointer"
                      >
                        {submittingUtr ? t.cartDrawer.submitting : t.cartDrawer.submitUtrBtn}
                      </button>
                    </div>
                    {utrSuccess && (
                      <p className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" /> {t.cartDrawer.utrSuccessMsg}
                      </p>
                    )}
                  </form>
                </div>
              )}

              {/* COD Instruction Card */}
              {confirmedOrder.paymentMethod === "Cash on Delivery" && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-slate-900">{t.cartDrawer.paymentCodPrefix}</span>
                    <span className="rounded-full bg-amber-100 border border-amber-200 text-amber-800 px-2 py-0.5 text-[11px] font-bold">
                      {confirmedOrder.paymentStatus}
                    </span>
                  </div>
                  <p className="text-slate-600">
                    {t.cartDrawer.codReadyNote} (<strong className="text-slate-900">₹{confirmedOrder.totalAmount}</strong>)
                  </p>
                </div>
              )}

              {/* Order Summary — Medicine names stay strictly in English */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs">
                <p className="font-bold uppercase tracking-wider text-slate-500">
                  {t.cartDrawer.orderDetails}
                </p>
                <ul className="space-y-1.5 text-slate-700">
                  {confirmedOrder.items.map((item) => (
                    <li key={item.id} className="flex justify-between gap-2">
                      <span>{item.name} × <strong className="text-slate-900">{item.quantity}</strong></span>
                      <span className="font-bold text-slate-900">₹{item.price * item.quantity}</span>
                    </li>
                  ))}
                  {confirmedOrder.customMedicines?.map((c, idx) => (
                    <li key={idx} className="flex justify-between gap-2 text-emerald-700 font-medium">
                      <span>{c.name} × {c.quantity} {t.cartDrawer.unlistedTag}</span>
                      <span>{t.cartDrawer.quoteTbd}</span>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-slate-200 pt-2 flex justify-between text-sm font-extrabold text-slate-900">
                  <span>{t.cartDrawer.totalAmount}</span>
                  <span className="text-emerald-700">₹{confirmedOrder.totalAmount}</span>
                </div>
                <div className="pt-2 text-slate-600 flex items-start gap-1.5">
                  <MapPin className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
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
          <div className="border-t border-slate-200 bg-slate-50 px-5 py-4 space-y-3">
            <div className="space-y-1 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>{t.cartDrawer.subtotal}</span>
                <span className="font-bold text-slate-900 tabular-nums">
                  {hasOnlyCustomOrRx ? t.cartDrawer.confirmedByPharmacist : `₹${subtotal}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span>{t.cartDrawer.deliveryFeeLabel}</span>
                <span className="font-bold text-emerald-700 tabular-nums">
                  {deliveryFee === 0 ? t.cartDrawer.free : `₹${deliveryFee}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-black text-slate-900 pt-1 border-t border-slate-200">
                <span>{t.cartDrawer.totalPayable}</span>
                <span className="text-emerald-700 tabular-nums">
                  {hasOnlyCustomOrRx ? t.cartDrawer.tbd : `₹${grandTotal}`}
                </span>
              </div>
            </div>

            {step === "cart" ? (
              <button
                type="button"
                onClick={() => setStep("checkout")}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 py-3 text-sm font-bold text-white shadow-sm transition cursor-pointer"
              >
                {t.cartDrawer.proceedCheckout} <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep("cart")}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  {t.cartDrawer.back}
                </button>
                <button
                  type="submit"
                  form="medghar-checkout-form"
                  disabled={submitting}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 py-3 text-sm font-bold text-white shadow-sm disabled:opacity-60 transition cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> {t.cartDrawer.placingOrder}
                    </>
                  ) : (
                    <>
                      {hasOnlyCustomOrRx
                        ? "Submit Prescription for Verification"
                        : `${t.cartDrawer.placeOrder} (${paymentMethod === "UPI Dynamic QR Code" ? "UPI QR" : "COD"})`}
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {step === "confirmed" && (
          <div className="border-t border-slate-200 bg-slate-50 px-5 py-4">
            <button
              type="button"
              onClick={handleCloseDrawer}
              className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 py-2.5 text-sm font-bold text-white transition cursor-pointer shadow-sm"
            >
              {t.cartDrawer.continueBrowsing}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
