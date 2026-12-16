"use client";

import React, { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  PackageCheck,
  Clock,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Download,
  ExternalLink,
  ArrowLeft,
  RefreshCw,
  MapPin,
  Calendar,
  AlertTriangle,
} from "lucide-react";
import { MedgharLogo } from "@/components/MedgharLogo";
import { OrderRecord, OrderStatus } from "@/types/medicine";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useLanguage } from "@/components/LanguageContext";
import { CustomerAuthModal, LoggedInCustomer } from "@/components/CustomerAuthModal";
import { UpiManualPayActions } from "@/components/UpiManualPayActions";
import { DEFAULT_MERCHANT_UPI_ID } from "@/lib/upi-qr";

function getTimelineIndex(status: OrderStatus, hasPrescription: boolean): number {
  switch (status) {
    case "Order Placed":
      return 0;
    case "Prescription Pending":
    case "Prescription Under Review":
      return hasPrescription ? 1 : 0;
    case "Order Confirmed":
    case "Confirmed — Preparing 1-Day Dispatch":
    case "Preparing Order":
    case "Packed":
      return hasPrescription ? 2 : 1;
    case "Out for Delivery":
      return hasPrescription ? 3 : 2;
    case "Delivered":
      return hasPrescription ? 4 : 3;
    case "Cancelled":
    case "Rejected":
      return -1;
    default:
      return 0;
  }
}

export default function TrackOrderClient() {
  const { t } = useLanguage();
  const searchParams = useSearchParams();
  const initialOrderId = searchParams.get("id") || "";
  const [orderIdQuery, setOrderIdQuery] = useState(initialOrderId);
  const [searchedOrder, setSearchedOrder] = useState<OrderRecord | null>(null);
  const [matchedOrders, setMatchedOrders] = useState<OrderRecord[]>([]);
  const [recentOrderIds, setRecentOrderIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [utrInput, setUtrInput] = useState("");
  const [utrSuccess, setUtrSuccess] = useState<string | null>(null);
  const [utrError, setUtrError] = useState<string | null>(null);
  const [customerUser, setCustomerUser] = useState<LoggedInCustomer | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [quotationPayment, setQuotationPayment] = useState<"Cash on Delivery" | "UPI Dynamic QR Code">("Cash on Delivery");
  const [submittingQuotation, setSubmittingQuotation] = useState(false);
  const trackingSectionRef = React.useRef<HTMLDivElement | null>(null);
  const [submittingUtr, startUtrTransition] = useTransition();
  const [customPaymentQrUrl, setCustomPaymentQrUrl] = useState<string | null>("/payment-qr.png");

  useEffect(() => {
    async function loadPublicSettings() {
      try {
        const res = await fetch("/api/settings/public");
        if (res.ok) {
          const data = await res.json();
          if (data.customPaymentQrUrl) {
            setCustomPaymentQrUrl(data.customPaymentQrUrl);
          }
        }
      } catch {
        // ignore
      }
    }
    loadPublicSettings();
  }, []);

  const fetchOrder = async (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/orders/track?q=${encodeURIComponent(trimmed)}`);
      const data = await res.json();
      const ordersList: OrderRecord[] = Array.isArray(data.orders) ? data.orders : [];
      if (!res.ok || ordersList.length === 0) {
        throw new Error(data.error || "Order not found. Please check your Phone Number or Order ID.");
      }
      setMatchedOrders(ordersList);
      setSearchedOrder(ordersList[0]);
      if (ordersList[0].upiTransactionRef) {
        setUtrInput(ordersList[0].upiTransactionRef);
      }
    } catch (err) {
      setMatchedOrders([]);
      setSearchedOrder(null);
      setErrorMsg(err instanceof Error ? err.message : "Failed to load order.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    async function checkSessionAndLoad() {
      try {
        const res = await fetch("/api/customer/session", { cache: "no-store" });
        const data = await res.json();
        if (!cancelled && data.authenticated && data.customer?.phone) {
          setCustomerUser(data.customer as LoggedInCustomer);
          setAuthChecked(true);
          const target = initialOrderId || data.customer.phone;
          setOrderIdQuery(target);
          fetchOrder(target);
          return;
        }
      } catch {
        // ignore
      }
      if (!cancelled) {
        setAuthChecked(true);
      }
    }

    void checkSessionAndLoad();
    return () => {
      cancelled = true;
    };
  }, [initialOrderId]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchOrder(orderIdQuery);
  };

  const handleCopyUpi = () => {
    if (!searchedOrder?.merchantUpiId) return;
    navigator.clipboard.writeText(searchedOrder.merchantUpiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handleDownloadQr = () => {
    if (!searchedOrder?.upiQrDataUrl) return;
    const a = document.createElement("a");
    a.href = searchedOrder.upiQrDataUrl;
    a.download = `Medghar-UPI-Payment-${searchedOrder.orderId}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleSubmitUtr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchedOrder) return;
    const trimmed = utrInput.trim();
    if (!/^\d{12}$/.test(trimmed)) {
      setUtrError("Please enter a valid 12-digit numeric UTR / Reference number.");
      return;
    }
    setUtrError(null);
    setUtrSuccess(null);

    startUtrTransition(async () => {
      try {
        const res = await fetch(`/api/orders/${searchedOrder.orderId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ upiTransactionRef: trimmed }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to submit UTR.");
        setUtrSuccess("UTR submitted successfully! Status updated to Pending Verification.");
        setSearchedOrder(data.order);
      } catch (err) {
        setUtrError(err instanceof Error ? err.message : "Error submitting UTR.");
      }
    });
  };

  const getRemainingTime = () => {
    if (!searchedOrder?.slaDeadline) return null;
    const deadlineMs = new Date(searchedOrder.slaDeadline).getTime();
    const nowMs = Date.now();
    const diffMs = deadlineMs - nowMs;
    if (diffMs <= 0) {
      return { hours: 0, minutes: 0, isOverdue: true };
    }
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return { hours, minutes, isOverdue: false };
  };

  const hasPrescription = Boolean(
    searchedOrder &&
      ((searchedOrder.prescriptions && searchedOrder.prescriptions.length > 0) ||
        searchedOrder.items.some((i) => i.rxRequired) ||
        searchedOrder.status === "Prescription Pending" ||
        searchedOrder.status === "Prescription Under Review")
  );

  const isLabTestOrder = Boolean(
    searchedOrder &&
      (searchedOrder.deliveryInstructions?.startsWith("LAB TEST BOOKING") ||
        searchedOrder.customMedicines?.some((c) => c.name.startsWith("[Lab Test]")))
  );

  const timelineSteps = isLabTestOrder
    ? [
        {
          status: "Order Placed" as OrderStatus,
          label: "Order Placed",
          desc: "Lab test booking received",
        },
        {
          status: "Out for Delivery" as OrderStatus,
          label: "Lab Technician On The Way",
          desc: "Phlebotomist has left for sample collection",
        },
        {
          status: "Delivered" as OrderStatus,
          label: "Delivered",
          desc: "Sample collected & report delivered",
        },
      ]
    : [
        { status: "Order Placed" as OrderStatus, ...t.trackOrder.steps.placed },
        ...(hasPrescription
          ? [{ status: "Prescription Under Review" as OrderStatus, ...t.trackOrder.steps.review }]
          : []),
        { status: "Preparing Order" as OrderStatus, ...t.trackOrder.steps.preparing },
        { status: "Out for Delivery" as OrderStatus, ...t.trackOrder.steps.outForDelivery },
        { status: "Delivered" as OrderStatus, ...t.trackOrder.steps.delivered },
      ];

  const remaining = getRemainingTime();
  const currentStepIdx = searchedOrder
    ? isLabTestOrder
      ? searchedOrder.status === "Delivered"
        ? 2
        : ["Preparing Order", "Order Confirmed", "Packed", "Out for Delivery"].includes(
            searchedOrder.status
          )
        ? 1
        : 0
      : getTimelineIndex(searchedOrder.status, hasPrescription)
    : 0;
  const isCancelledOrRejected =
    searchedOrder?.status === "Cancelled" || searchedOrder?.status === "Rejected";

  return (
    <div className="min-h-screen bg-[#F6FAF9] text-slate-900 flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-200/80 bg-white sticky top-0 z-20">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 sm:px-4 py-3 min-w-0">
          <Link href="/" className="inline-flex items-center gap-2 min-w-0 shrink-0">
            <MedgharLogo size="sm" theme="light" />
          </Link>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <LanguageSelector theme="light" />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-emerald-700 transition whitespace-nowrap"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">{t.nav.backToStore}</span>
              <span className="sm:hidden">{t.nav.storeShort}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-7 sm:py-8 space-y-6">
        {!authChecked ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm font-semibold text-slate-500">
            Checking login status...
          </div>
        ) : !customerUser ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-10 text-center space-y-4 shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <PackageCheck className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-extrabold text-slate-900">Login Required to Track Orders</h1>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              Please log in with your mobile number &amp; free OTP to view your order history and live delivery tracking.
            </p>
            <button
              type="button"
              onClick={() => setIsAuthModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-6 py-3 text-sm font-bold text-white cursor-pointer shadow-sm"
            >
              Login with Free OTP
            </button>
          </div>
        ) : (
          <>
        {/* Search Box Card */}
        <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">
              <Clock className="h-3.5 w-3.5 text-emerald-600" />
              <span>{t.trackOrder.badge}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              {t.trackOrder.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              {t.trackOrder.subtitle}
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={orderIdQuery}
                onChange={(e) => setOrderIdQuery(e.target.value)}
                placeholder="Enter Phone Number or Order ID (e.g. MG-...)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !orderIdQuery.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50 transition cursor-pointer shadow-sm"
            >
              {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <PackageCheck className="h-4 w-4" />}
              <span>{t.trackOrder.trackBtn}</span>
            </button>
          </form>

          {recentOrderIds.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] font-bold text-slate-500">Recent Orders:</span>
              {recentOrderIds.slice(0, 5).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setOrderIdQuery(id);
                    fetchOrder(id);
                  }}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                    searchedOrder?.orderId === id
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-400"
                  }`}
                >
                  #{id}
                </button>
              ))}
            </div>
          )}

          {matchedOrders.length > 1 && (
            <div className="space-y-2 pt-2">
              <p className="text-xs font-bold text-slate-600">
                Your Orders ({matchedOrders.length}) — Click &quot;Track Order&quot; to see live progress:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {matchedOrders.map((o) => {
                  const isSelected = searchedOrder?.orderId === o.orderId;
                  const medNames = [
                    ...o.items.map((i) => `${i.name} × ${i.quantity}`),
                    ...(o.customMedicines?.map((c) => `${c.name} × ${c.quantity}`) || []),
                  ];
                  return (
                    <div
                      key={o.orderId}
                      className={`rounded-xl border p-3 transition flex flex-col justify-between gap-2 ${
                        isSelected
                          ? "border-emerald-600 bg-[#ECF9F5]"
                          : "border-slate-200 bg-white hover:border-emerald-300"
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-slate-900">#{o.orderId}</span>
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                            {o.status}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 line-clamp-2">
                          {medNames.length > 0 ? medNames.join(", ") : "Prescription Order"}
                        </p>
                        <p className="text-xs font-bold text-slate-800">Total: ₹{o.totalAmount}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchedOrder(o);
                          if (o.upiTransactionRef) setUtrInput(o.upiTransactionRef);
                          trackingSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                        }}
                        className={`w-full rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                          isSelected
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-900 text-white hover:bg-emerald-600"
                        }`}
                      >
                        {isSelected ? "Tracking Now" : "Track Order"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Order Details Result */}
        {searchedOrder && (
          <div ref={trackingSectionRef} className="space-y-6 animate-fade-up">
            {/* Top Status Banner */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-extrabold text-slate-900">
                      {t.trackOrder.orderHash}{searchedOrder.orderId}
                    </h2>
                    <span className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-xs font-bold text-emerald-700 uppercase">
                      {searchedOrder.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" /> {t.trackOrder.placedOn}{" "}
                    {new Date(searchedOrder.createdAt).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:block sm:text-right rounded-xl sm:rounded-none bg-slate-50 sm:bg-transparent px-3.5 py-2.5 sm:p-0 border border-slate-100 sm:border-0">
                  <div>
                    <p className="text-xs text-slate-500">{t.trackOrder.totalPayable}</p>
                    <p className="text-[11px] font-semibold text-slate-600 sm:hidden">
                      {searchedOrder.paymentMethod}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-extrabold text-emerald-700 tabular-nums">₹{searchedOrder.totalAmount}</p>
                    <p className="hidden sm:block text-[11px] font-semibold text-slate-600">
                      {searchedOrder.paymentMethod}
                    </p>
                  </div>
                </div>
              </div>

              {/* 1-Hour SLA Countdown Card */}
              {searchedOrder.status !== "Delivered" && !isCancelledOrRejected && (
                <div className="rounded-2xl border border-emerald-200 bg-[#ECF9F5] p-4 sm:p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-emerald-600" />
                        <h3 className="text-sm font-bold text-slate-900">
                          {t.trackOrder.slaTitle}
                        </h3>
                      </div>
                      {searchedOrder.confirmedAt && searchedOrder.slaDeadline ? (
                        <p className="text-xs text-slate-600">
                          {t.trackOrder.confirmedOn}{" "}
                          <strong className="text-slate-900">
                            {new Date(searchedOrder.confirmedAt).toLocaleTimeString("en-IN", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </strong>
                          . {t.trackOrder.promisedDeliveryBefore}{" "}
                          <strong className="text-emerald-700">
                            {new Date(searchedOrder.slaDeadline).toLocaleTimeString("en-IN", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                            ,{" "}
                            {new Date(searchedOrder.slaDeadline).toLocaleDateString("en-IN", {
                              month: "short",
                              day: "numeric",
                            })}
                          </strong>
                          .
                        </p>
                      ) : (
                        <p className="text-xs text-slate-600">
                          {t.trackOrder.pendingReviewMsg}
                        </p>
                      )}
                    </div>

                    {remaining && (
                      <div className="rounded-xl bg-white border border-emerald-200 px-4 py-2 text-center shrink-0 shadow-2xs">
                        {remaining.isOverdue ? (
                          <div className="text-amber-700 font-bold text-xs flex items-center gap-1">
                            <AlertTriangle className="h-3.5 w-3.5" /> {t.trackOrder.overdueMsg}
                          </div>
                        ) : (
                          <>
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                              {t.trackOrder.timeRemaining}
                            </p>
                            <p className="text-lg font-black text-emerald-700 tabular-nums">
                              {remaining.hours}h {remaining.minutes}m
                            </p>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Customer Quotation & Approval Card */}
              {searchedOrder.quotation &&
                (searchedOrder.status === "Quotation Ready" ||
                  searchedOrder.status === "Awaiting Customer Approval") && (
                  <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50/60 p-4 sm:p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200 pb-3">
                      <div>
                        <h3 className="text-sm sm:text-base font-extrabold text-emerald-950">
                          Pharmacist Quotation Ready
                        </h3>
                        <p className="text-xs text-emerald-800">
                          Review medicines &amp; prices below, then Accept or Reject to proceed.
                        </p>
                      </div>
                      <span className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-extrabold text-white">
                        Payable: ₹{searchedOrder.quotation.totalAmount}
                      </span>
                    </div>

                    <div className="rounded-xl bg-white border border-emerald-100 overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-600 border-b border-slate-100">
                          <tr>
                            <th className="px-3 py-2 font-bold">Medicine</th>
                            <th className="px-3 py-2 font-bold">Qty</th>
                            <th className="px-3 py-2 font-bold">Unit</th>
                            <th className="px-3 py-2 font-bold text-right">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {searchedOrder.quotation.items.map((it, idx) => (
                            <tr key={idx}>
                              <td className="px-3 py-2 font-semibold text-slate-900">
                                {it.name} {it.strength ? `(${it.strength})` : ""}
                                {!it.inStock && (
                                  <span className="ml-1.5 text-[10px] font-bold text-rose-600">
                                    [Out of Stock]
                                  </span>
                                )}
                              </td>
                              <td className="px-3 py-2">{it.quantity}</td>
                              <td className="px-3 py-2">₹{it.unitPrice}</td>
                              <td className="px-3 py-2 text-right font-bold">₹{it.total}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="space-y-1 text-xs text-slate-700 bg-white rounded-xl p-3 border border-emerald-100">
                      <div className="flex justify-between">
                        <span>Medicine Subtotal</span>
                        <span className="font-bold">₹{searchedOrder.quotation.subtotal}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Delivery Charges</span>
                        <span className="font-bold">
                          {searchedOrder.quotation.deliveryFee === 0
                            ? "FREE"
                            : `₹${searchedOrder.quotation.deliveryFee}`}
                        </span>
                      </div>
                      <div className="flex justify-between pt-1.5 border-t border-slate-100 text-sm font-extrabold text-emerald-900">
                        <span>Final Payable Amount</span>
                        <span>₹{searchedOrder.quotation.totalAmount}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-slate-700">Payment Method:</span>
                      <button
                        type="button"
                        onClick={() => setQuotationPayment("Cash on Delivery")}
                        className={`rounded-lg px-3 py-1.5 font-bold border cursor-pointer ${
                          quotationPayment === "Cash on Delivery"
                            ? "bg-emerald-600 text-white border-emerald-600"
                            : "bg-white text-slate-700 border-slate-200"
                        }`}
                      >
                        Cash on Delivery (COD)
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuotationPayment("UPI Dynamic QR Code")}
                        className={`rounded-lg px-3 py-1.5 font-bold border cursor-pointer ${
                          quotationPayment === "UPI Dynamic QR Code"
                            ? "bg-emerald-600 text-white border-emerald-600"
                            : "bg-white text-slate-700 border-slate-200"
                        }`}
                      >
                        UPI QR Code
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        disabled={submittingQuotation}
                        onClick={async () => {
                          setSubmittingQuotation(true);
                          try {
                            const res = await fetch(
                              `/api/orders/${searchedOrder.orderId}/quotation`,
                              {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  action: "accept",
                                  paymentMethod: quotationPayment,
                                }),
                              }
                            );
                            const data = await res.json();
                            if (res.ok && data.order) {
                              setSearchedOrder(data.order);
                            }
                          } finally {
                            setSubmittingQuotation(false);
                          }
                        }}
                        className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 py-2.5 text-xs font-extrabold text-white cursor-pointer"
                      >
                        {submittingQuotation ? "Confirming..." : "Accept Quotation & Confirm Order"}
                      </button>
                      <button
                        type="button"
                        disabled={submittingQuotation}
                        onClick={async () => {
                          setSubmittingQuotation(true);
                          try {
                            const res = await fetch(
                              `/api/orders/${searchedOrder.orderId}/quotation`,
                              {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ action: "reject" }),
                              }
                            );
                            const data = await res.json();
                            if (res.ok && data.order) {
                              setSearchedOrder(data.order);
                            }
                          } finally {
                            setSubmittingQuotation(false);
                          }
                        }}
                        className="w-full rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 py-2.5 text-xs font-extrabold text-white cursor-pointer"
                      >
                        Reject Quotation
                      </button>
                    </div>
                  </div>
                )}

              {/* Clean Vertical Lifecycle Timeline */}
              {searchedOrder.status === "Delivered" ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5 flex items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm">
                    <Check className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-base font-extrabold text-emerald-950">Delivery Completed</p>
                    <p className="text-xs text-emerald-800 mt-0.5">
                      Your medicine order has been safely delivered.
                    </p>
                  </div>
                </div>
              ) : !isCancelledOrRejected ? (
                <div className="pt-1">
                  <div className="space-y-0">
                    {timelineSteps.map((step, idx) => {
                      const isDone = currentStepIdx >= idx;
                      const isCurrent = currentStepIdx === idx;
                      const isLast = idx === timelineSteps.length - 1;
                      return (
                        <div key={step.status} className="relative flex gap-3.5 pb-5 last:pb-0">
                          {!isLast && (
                            <span
                              className={`absolute left-3.5 top-7 bottom-0 w-0.5 -translate-x-1/2 ${
                                currentStepIdx > idx ? "bg-emerald-500" : "bg-slate-200"
                              }`}
                              aria-hidden="true"
                            />
                          )}
                          <div className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center">
                            <span
                              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition ${
                                isCurrent
                                  ? "bg-emerald-600 text-white ring-4 ring-emerald-100"
                                  : isDone
                                  ? "bg-emerald-600 text-white"
                                  : "bg-slate-100 border border-slate-200 text-slate-400"
                              }`}
                            >
                              {isDone ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                            </span>
                          </div>
                          <div
                            className={`flex-1 rounded-xl px-3.5 py-2.5 border transition ${
                              isCurrent
                                ? "border-emerald-300 bg-[#ECF9F5]"
                                : isDone
                                ? "border-slate-200 bg-white"
                                : "border-slate-100 bg-slate-50/70"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p
                                className={`text-sm font-bold leading-snug ${
                                  isDone ? "text-slate-900" : "text-slate-400"
                                }`}
                              >
                                {step.label}
                              </p>
                              {isCurrent && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white shrink-0">
                                  <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                                  Live
                                </span>
                              )}
                            </div>
                            <p className={`text-xs mt-0.5 ${isDone ? "text-slate-600" : "text-slate-400"}`}>
                              {step.desc}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700 space-y-1">
                  <p className="font-bold">
                    Order {searchedOrder.status}
                  </p>
                  <p>
                    {searchedOrder.cancellationReason ||
                      searchedOrder.prescriptionRejectionReason ||
                      "This order cannot be fulfilled. Please contact Medghar support for details."}
                  </p>
                </div>
              )}
            </div>

            {/* Payment & UTR Section for UPI */}
            {searchedOrder.paymentMethod === "UPI Dynamic QR Code" && (
              <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">
                      UPI Dynamic QR Payment Details
                    </h3>
                    <p className="text-xs text-slate-500">
                      Payment Status:{" "}
                      <span
                        className={`font-bold ${
                          searchedOrder.paymentStatus === "Verified / Paid"
                            ? "text-emerald-700"
                            : "text-amber-600"
                        }`}
                      >
                        {searchedOrder.paymentStatus}
                      </span>
                    </p>
                  </div>
                  {searchedOrder.paymentStatus === "Verified / Paid" && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Payment Confirmed
                    </span>
                  )}
                </div>

                {searchedOrder.paymentStatus !== "Verified / Paid" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                    {/* QR Display */}
                    {(customPaymentQrUrl || searchedOrder.upiQrDataUrl) && (
                      <div className="flex flex-col items-center p-4 rounded-2xl bg-slate-50 border border-slate-200">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={customPaymentQrUrl || searchedOrder.upiQrDataUrl}
                          alt="Order UPI Payment QR Code"
                          className="h-48 w-48 rounded-2xl shadow-sm border border-slate-200 bg-white p-2 object-contain"
                        />
                        <p className="text-xs font-bold text-slate-900 mt-2.5">
                          Exact Amount: ₹{searchedOrder.totalAmount}
                        </p>
                        <div className="flex items-center gap-2 mt-3">
                          <button
                            type="button"
                            onClick={handleCopyUpi}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                          >
                            {copiedUpi ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                            <span>{copiedUpi ? "Copied" : "Copy UPI"}</span>
                          </button>
                          <a
                            href={customPaymentQrUrl || searchedOrder.upiQrDataUrl}
                            download={`medghar-upi-${searchedOrder.orderId}.png`}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 transition cursor-pointer"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>Save QR</span>
                          </a>
                        </div>
                      </div>
                    )}

                    {/* Manual Mobile No. / UPI ID & UTR Input Form */}
                    <div className="space-y-3">
                      <UpiManualPayActions
                        theme="light"
                        amount={searchedOrder.totalAmount}
                        merchantUpiId={searchedOrder.merchantUpiId || DEFAULT_MERCHANT_UPI_ID}
                      />

                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-900 block">
                          Submit 12-Digit UTR / Transaction Reference Number
                        </label>
                        <p className="text-[11px] text-slate-500">
                          After completing your UPI payment on GPay, PhonePe, or Paytm, enter the 12-digit UTR below so our admin can verify it against our bank records.
                        </p>
                      </div>

                      <form onSubmit={handleSubmitUtr} className="space-y-2">
                        <input
                          type="text"
                          maxLength={12}
                          value={utrInput}
                          onChange={(e) => setUtrInput(e.target.value.replace(/\D/g, ""))}
                          placeholder="e.g. 412345678901"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-mono font-bold text-slate-900 tracking-wider focus:border-emerald-500 focus:bg-white focus:outline-none"
                        />
                        {utrError && <p className="text-[11px] text-rose-600 font-semibold">{utrError}</p>}
                        {utrSuccess && <p className="text-[11px] text-emerald-700 font-semibold">{utrSuccess}</p>}
                        <button
                          type="submit"
                          disabled={submittingUtr || utrInput.length !== 12}
                          className="w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50 transition cursor-pointer shadow-sm"
                        >
                          {submittingUtr ? "Submitting..." : "Submit UTR for Verification"}
                        </button>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Delivery Address & Items */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Delivery Address */}
              <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-3">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-emerald-600" />
                  <h3 className="text-sm font-bold text-slate-900">{t.trackOrder.deliveryAddress}</h3>
                </div>
                <div className="text-xs text-slate-600 space-y-1">
                  <p className="font-bold text-slate-900">{searchedOrder.customerName}</p>
                  <p>Phone: {searchedOrder.customerPhone}</p>
                  <p>{searchedOrder.addressLine} {searchedOrder.landmark ? `(Near ${searchedOrder.landmark})` : ""}</p>
                  <p className="text-emerald-700 font-semibold">
                    {searchedOrder.locality}, Siliguri — {searchedOrder.pincode}
                  </p>
                  {searchedOrder.location?.googleMapsUrl && (
                    <a
                      href={searchedOrder.location.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:underline pt-1"
                    >
                      View GPS Pin on Google Maps <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>

              {/* Order Items */}
              <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">{t.trackOrder.orderedMedicines}</h3>
                  <span className="text-xs text-slate-500">
                    {searchedOrder.items.length + (searchedOrder.customMedicines?.length || 0)} {t.catalog.items}
                  </span>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {searchedOrder.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 last:border-0"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">{item.name}</p>
                        <p className="text-[11px] text-slate-500">
                          Qty: {item.quantity} • ₹{item.price} each
                        </p>
                      </div>
                      <p className="font-bold text-emerald-700 tabular-nums">
                        ₹{item.price * item.quantity}
                      </p>
                    </div>
                  ))}
                  {searchedOrder.customMedicines?.map((custom, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 last:border-0"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">
                          {custom.name} <span className="text-[10px] text-amber-700">(Custom)</span>
                        </p>
                        <p className="text-[11px] text-slate-500">Qty: {custom.quantity}</p>
                      </div>
                      <p className="font-bold text-slate-500">Pharmacist Quote</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
          </>
        )}
      </main>

      <CustomerAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={(c) => {
          setCustomerUser(c);
          const target = initialOrderId || c.phone;
          setOrderIdQuery(target);
          fetchOrder(target);
        }}
      />
    </div>
  );
}
