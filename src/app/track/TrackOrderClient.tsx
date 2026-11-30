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
import { DELIVERY_PROMISE } from "@/lib/delivery-config";

const TIMELINE_STEPS: { status: OrderStatus; label: string; desc: string }[] = [
  { status: "Order Placed", label: "Order Placed", desc: "Order details received" },
  { status: "Prescription Under Review", label: "Prescription Review", desc: "Pharmacist verification" },
  { status: "Order Confirmed", label: "Order Confirmed", desc: "12-Hour SLA clock active" },
  { status: "Preparing Order", label: "Preparing Order", desc: "Batch picking & QC" },
  { status: "Packed", label: "Order Packed", desc: "Tamper-evident sealed" },
  { status: "Out for Delivery", label: "Out for Delivery", desc: "En route to Siliguri address" },
  { status: "Delivered", label: "Delivered", desc: "Safely handed over" },
];

function getTimelineIndex(status: OrderStatus): number {
  switch (status) {
    case "Order Placed":
      return 0;
    case "Prescription Pending":
    case "Prescription Under Review":
      return 1;
    case "Order Confirmed":
    case "Confirmed — Preparing 1-Day Dispatch":
      return 2;
    case "Preparing Order":
      return 3;
    case "Packed":
      return 4;
    case "Out for Delivery":
      return 5;
    case "Delivered":
      return 6;
    case "Cancelled":
    case "Rejected":
      return -1;
    default:
      return 0;
  }
}

export default function TrackOrderClient() {
  const searchParams = useSearchParams();
  const initialOrderId = searchParams.get("id") || "";
  const [orderIdQuery, setOrderIdQuery] = useState(initialOrderId);
  const [searchedOrder, setSearchedOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [utrInput, setUtrInput] = useState("");
  const [utrSuccess, setUtrSuccess] = useState<string | null>(null);
  const [utrError, setUtrError] = useState<string | null>(null);
  const [submittingUtr, startUtrTransition] = useTransition();
  const [customPaymentQrUrl, setCustomPaymentQrUrl] = useState<string | null>(null);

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

  const fetchOrder = async (id: string) => {
    if (!id.trim()) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(id.trim())}`);
      const data = await res.json();
      if (!res.ok || !data.order) {
        throw new Error(data.error || "Order not found. Please check the Order ID.");
      }
      setSearchedOrder(data.order);
      if (data.order.upiTransactionRef) {
        setUtrInput(data.order.upiTransactionRef);
      }
    } catch (err) {
      setSearchedOrder(null);
      setErrorMsg(err instanceof Error ? err.message : "Failed to load order.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderId) {
      fetchOrder(initialOrderId);
    }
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

  const remaining = getRemainingTime();
  const currentStepIdx = searchedOrder ? getTimelineIndex(searchedOrder.status) : 0;
  const isCancelledOrRejected =
    searchedOrder?.status === "Cancelled" || searchedOrder?.status === "Rejected";

  return (
    <div className="min-h-screen bg-[#060D0B] text-slate-100 flex flex-col">
      {/* Header */}
      <header className="border-b border-emerald-500/20 bg-[#081512]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link href="/" className="inline-flex items-center gap-2">
            <MedgharLogo size="sm" theme="dark" />
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-emerald-400 transition"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Store
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 space-y-6">
        {/* Search Box Card */}
        <div className="rounded-3xl border border-emerald-500/25 bg-[#091B16] p-6 shadow-2xl space-y-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300 border border-emerald-500/30">
              <Clock className="h-3.5 w-3.5 text-emerald-400" />
              <span>{DELIVERY_PROMISE} Siliguri Delivery Tracking</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">
              Track Your Medicine Delivery
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Enter your Order ID (found in your order receipt or confirmation message) to view live status and delivery countdown.
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={orderIdQuery}
                onChange={(e) => setOrderIdQuery(e.target.value)}
                placeholder="e.g. MED-82910"
                className="w-full rounded-xl border border-emerald-500/25 bg-[#061510] pl-10 pr-4 py-2.5 text-sm font-semibold text-white uppercase focus:border-emerald-400 focus:bg-[#081B15] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !orderIdQuery.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-2.5 text-sm font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 disabled:opacity-50 transition cursor-pointer shadow-lg shadow-emerald-500/20"
            >
              {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <PackageCheck className="h-4 w-4" />}
              <span>Track Order</span>
            </button>
          </form>

          {errorMsg && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/15 p-3 text-xs text-rose-300 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Order Details Result */}
        {searchedOrder && (
          <div className="space-y-6 animate-fade-up">
            {/* Top Status Banner */}
            <div className="rounded-3xl border border-emerald-500/25 bg-[#091B16] p-6 shadow-2xl space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-extrabold text-white">
                      Order #{searchedOrder.orderId}
                    </h2>
                    <span className="rounded-md bg-emerald-500/20 border border-emerald-500/30 px-2 py-0.5 text-xs font-bold text-emerald-300 uppercase">
                      {searchedOrder.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" /> Placed on{" "}
                    {new Date(searchedOrder.createdAt).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xs text-slate-400">Total Payable</p>
                  <p className="text-xl font-extrabold text-emerald-400">₹{searchedOrder.totalAmount}</p>
                  <p className="text-[11px] font-semibold text-slate-300">
                    {searchedOrder.paymentMethod}
                  </p>
                </div>
              </div>

              {/* 12-Hour SLA Countdown Card */}
              {searchedOrder.status !== "Delivered" && !isCancelledOrRejected && (
                <div className="rounded-2xl border border-emerald-500/30 bg-[#0B251E] p-4 sm:p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-emerald-400" />
                        <h3 className="text-sm font-bold text-white">
                          12-Hour Siliguri Delivery SLA Commitment
                        </h3>
                      </div>
                      {searchedOrder.confirmedAt && searchedOrder.slaDeadline ? (
                        <p className="text-xs text-slate-300">
                          Order confirmed on{" "}
                          <strong className="text-white">
                            {new Date(searchedOrder.confirmedAt).toLocaleTimeString("en-IN", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </strong>
                          . Expected doorstep delivery by{" "}
                          <strong className="text-emerald-300">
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
                        <p className="text-xs text-slate-300">
                          {searchedOrder.prescriptions && searchedOrder.prescriptions.length > 0 && searchedOrder.prescriptionStatus !== "Approved"
                            ? "Awaiting pharmacist prescription verification. 12-Hour delivery timer starts immediately once approved & confirmed."
                            : "Order is pending pharmacist confirmation. 12-Hour countdown activates upon confirmation."}
                        </p>
                      )}
                    </div>

                    {remaining && (
                      <div className="rounded-xl bg-[#071712] border border-emerald-500/30 px-4 py-2 text-center shrink-0 shadow-lg">
                        {remaining.isOverdue ? (
                          <div className="text-amber-300 font-bold text-xs flex items-center gap-1">
                            <AlertTriangle className="h-3.5 w-3.5" /> Delayed / Prioritized
                          </div>
                        ) : (
                          <>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                              Time Remaining
                            </p>
                            <p className="text-lg font-black text-emerald-400 tabular-nums">
                              {remaining.hours}h {remaining.minutes}m
                            </p>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Visual Lifecycle Progress Bar */}
              {!isCancelledOrRejected ? (
                <div className="space-y-4 pt-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Delivery Lifecycle
                  </h4>
                  <div className="relative">
                    <div className="grid grid-cols-2 md:grid-cols-7 gap-3">
                      {TIMELINE_STEPS.map((step, idx) => {
                        const isDone = currentStepIdx >= idx;
                        const isCurrent = currentStepIdx === idx;
                        return (
                          <div
                            key={step.status}
                            className={`rounded-2xl border p-3 flex flex-col justify-between space-y-2 transition ${
                              isCurrent
                                ? "border-emerald-500 bg-[#0C2B22] text-white shadow-lg ring-2 ring-emerald-500/30"
                                : isDone
                                ? "border-emerald-500/30 bg-[#091D17] text-slate-200"
                                : "border-white/5 bg-[#061410] text-slate-500"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span
                                className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                                  isDone
                                    ? "bg-emerald-500 text-slate-950 font-black"
                                    : "bg-white/10 text-slate-400"
                                }`}
                              >
                                {isDone ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                              </span>
                              {isCurrent && (
                                <span className="relative flex h-2 w-2">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                                </span>
                              )}
                            </div>
                            <div>
                              <p className="text-xs font-bold leading-tight">{step.label}</p>
                              <p className="text-[10px] text-slate-400 mt-0.5">{step.desc}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-rose-500/30 bg-rose-500/15 p-4 text-xs text-rose-300 space-y-1">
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
              <div className="rounded-3xl border border-emerald-500/25 bg-[#091B16] p-6 shadow-2xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                  <div>
                    <h3 className="text-sm font-extrabold text-white">
                      UPI Dynamic QR Payment Details
                    </h3>
                    <p className="text-xs text-slate-400">
                      Payment Status:{" "}
                      <span
                        className={`font-bold ${
                          searchedOrder.paymentStatus === "Verified / Paid"
                            ? "text-emerald-400"
                            : "text-amber-300"
                        }`}
                      >
                        {searchedOrder.paymentStatus}
                      </span>
                    </p>
                  </div>
                  {searchedOrder.paymentStatus === "Verified / Paid" && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300 bg-emerald-500/20 px-2.5 py-1 rounded-full border border-emerald-500/30">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Payment Confirmed
                    </span>
                  )}
                </div>

                {searchedOrder.paymentStatus !== "Verified / Paid" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                    {/* QR Display */}
                    {(customPaymentQrUrl || searchedOrder.upiQrDataUrl) && (
                      <div className="flex flex-col items-center p-4 rounded-2xl bg-[#061510] border border-emerald-500/20">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={customPaymentQrUrl || searchedOrder.upiQrDataUrl}
                          alt="Order UPI Payment QR Code"
                          className="h-48 w-48 rounded-2xl shadow-2xl border-2 border-emerald-500/40 bg-[#060D0B] p-2 object-contain"
                        />
                        <p className="text-xs font-bold text-white mt-2.5">
                          Exact Amount: ₹{searchedOrder.totalAmount}
                        </p>
                        <div className="flex items-center gap-2 mt-3">
                          <button
                            type="button"
                            onClick={handleCopyUpi}
                            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/20 transition cursor-pointer"
                          >
                            {copiedUpi ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                            <span>{copiedUpi ? "Copied" : "Copy UPI"}</span>
                          </button>
                          <a
                            href={customPaymentQrUrl || searchedOrder.upiQrDataUrl}
                            download={`medghar-upi-${searchedOrder.orderId}.png`}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-3 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25 transition cursor-pointer"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>Save QR</span>
                          </a>
                        </div>
                      </div>
                    )}

                    {/* UTR Input Form */}
                    <div className="space-y-3">
                      {/* Direct Mobile Pay CTA */}
                      <div className="p-3.5 rounded-2xl bg-[#061510] border border-emerald-500/25 space-y-2">
                        <p className="text-xs font-extrabold text-white">
                          Pay Directly Using Mobile UPI App:
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          <a
                            href={`upi://pay?pa=${encodeURIComponent(searchedOrder.merchantUpiId || "8250170240@ybl")}&pn=${encodeURIComponent("VISHAL RAJ SINGH")}&am=${searchedOrder.totalAmount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(`Order ${searchedOrder.orderId}`)}&mode=02&purpose=00`}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-3 py-2 text-xs font-bold text-slate-950 shadow-md shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-400 cursor-pointer text-center"
                          >
                            ⚡ Pay in UPI App (₹{searchedOrder.totalAmount})
                          </a>
                          <a
                            href={`upi://pay?pa=${encodeURIComponent(searchedOrder.merchantUpiId || "8250170240@ybl")}&pn=${encodeURIComponent("VISHAL RAJ SINGH")}&am=${searchedOrder.totalAmount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(`Order ${searchedOrder.orderId}`)}&mode=02&purpose=00`}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#5f259f] border border-purple-400/40 px-3 py-2 text-xs font-bold text-white shadow-md hover:bg-[#6c2bb3] cursor-pointer text-center"
                          >
                            Pay with PhonePe
                          </a>
                        </div>
                        <p className="text-[10px] text-slate-400">
                          Opens your UPI app with exact amount ₹{searchedOrder.totalAmount} ready to pay.
                        </p>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-bold text-white block">
                          Submit 12-Digit UTR / Transaction Reference Number
                        </label>
                        <p className="text-[11px] text-slate-400">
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
                          className="w-full rounded-xl border border-emerald-500/25 bg-[#061510] px-3 py-2 text-sm font-mono font-bold text-white tracking-wider focus:border-emerald-400 focus:outline-none"
                        />
                        {utrError && <p className="text-[11px] text-rose-400">{utrError}</p>}
                        {utrSuccess && <p className="text-[11px] text-emerald-400">{utrSuccess}</p>}
                        <button
                          type="submit"
                          disabled={submittingUtr || utrInput.length !== 12}
                          className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 py-2.5 text-xs font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 disabled:opacity-50 transition cursor-pointer shadow-md"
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
              <div className="rounded-3xl border border-emerald-500/25 bg-[#091B16] p-6 shadow-2xl space-y-3">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-emerald-400" />
                  <h3 className="text-sm font-bold text-white">Delivery Address</h3>
                </div>
                <div className="text-xs text-slate-300 space-y-1">
                  <p className="font-bold text-white">{searchedOrder.customerName}</p>
                  <p>Phone: {searchedOrder.customerPhone}</p>
                  <p>{searchedOrder.addressLine} {searchedOrder.landmark ? `(Near ${searchedOrder.landmark})` : ""}</p>
                  <p className="text-emerald-300 font-semibold">
                    {searchedOrder.locality}, Siliguri — {searchedOrder.pincode}
                  </p>
                  {searchedOrder.location?.googleMapsUrl && (
                    <a
                      href={searchedOrder.location.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 hover:underline pt-1"
                    >
                      View GPS Pin on Google Maps <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>

              {/* Order Items */}
              <div className="rounded-3xl border border-emerald-500/25 bg-[#091B16] p-6 shadow-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white">Ordered Items</h3>
                  <span className="text-xs text-slate-400">
                    {searchedOrder.items.length + (searchedOrder.customMedicines?.length || 0)} items
                  </span>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {searchedOrder.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between text-xs py-1 border-b border-white/5 last:border-0"
                    >
                      <div>
                        <p className="font-semibold text-white">{item.name}</p>
                        <p className="text-[11px] text-slate-400">
                          Qty: {item.quantity} • ₹{item.price} each
                        </p>
                      </div>
                      <p className="font-bold text-emerald-400 tabular-nums">
                        ₹{item.price * item.quantity}
                      </p>
                    </div>
                  ))}
                  {searchedOrder.customMedicines?.map((custom, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-xs py-1 border-b border-white/5 last:border-0"
                    >
                      <div>
                        <p className="font-semibold text-white">
                          {custom.name} <span className="text-[10px] text-amber-300">(Custom)</span>
                        </p>
                        <p className="text-[11px] text-slate-400">Qty: {custom.quantity}</p>
                      </div>
                      <p className="font-bold text-slate-400">Pharmacist Quote</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
