"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BellRing,
  CheckCircle2,
  Clock,
  Database,
  Download,
  ExternalLink,
  Eye,
  FileImage,
  IndianRupee,
  Lock,
  LogOut,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Search,
  Settings2,
  ShieldCheck,
  Trash2,
  Truck,
  Upload,
  X,
  QrCode,
  Check,
} from "lucide-react";
import { MedgharLogo } from "@/components/MedgharLogo";
import { NotificationSettingsPanel } from "@/components/NotificationSettingsPanel";
import { BulkMedicineManager } from "@/components/BulkMedicineManager";
import { OrderRecord, OrderStatus, PrescriptionAttachment } from "@/types/medicine";

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: "Order Placed", label: "1. Placed (New)" },
  { value: "Prescription Under Review", label: "2. Prescription Under Review" },
  { value: "Order Confirmed", label: "3. Confirmed (Starts 12-Hour SLA)" },
  { value: "Preparing Order", label: "4. Preparing Order" },
  { value: "Packed", label: "5. Packed & Sealed" },
  { value: "Out for Delivery", label: "6. Out for Delivery" },
  { value: "Delivered", label: "7. Delivered (Doorstep Drop)" },
  { value: "Cancelled", label: "X. Cancelled" },
  { value: "Rejected", label: "X. Rejected" },
];

type AdminTab = "tracker" | "bulk" | "settings";

function escapeCsvCell(value: string | number | undefined): string {
  const str = String(value ?? "").replace(/"/g, '""');
  return `"${str}"`;
}

export default function AdminPanelPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>("tracker");
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [storageBackend, setStorageBackend] = useState<"supabase" | "local">("local");
  const [loading, setLoading] = useState(true);
  const [liveSync, setLiveSync] = useState(true);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>("");

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [resendingId, setResendingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [rejectingOrder, setRejectingOrder] = useState<OrderRecord | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [previewRx, setPreviewRx] = useState<{
    orderId: string;
    attachment: PrescriptionAttachment;
  } | null>(null);

  const fetchOrders = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      const data = await res.json();
      setOrders(Array.isArray(data.orders) ? data.orders : []);
      if (data.storage === "supabase" || data.storage === "local") {
        setStorageBackend(data.storage);
      }
      setLastSyncedAt(
        new Date().toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    } catch {
      if (!silent) setOrders([]);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function initAdmin() {
      try {
        const authRes = await fetch("/api/admin/auth", { cache: "no-store" });
        const authData = (await authRes.json()) as { authenticated: boolean };
        if (cancelled) return;
        setAuthenticated(Boolean(authData.authenticated));
        setAuthChecked(true);
        if (authData.authenticated) {
          await fetchOrders(false);
        } else {
          setLoading(false);
        }
      } catch {
        if (!cancelled) {
          setAuthChecked(true);
          setAuthenticated(false);
          setLoading(false);
        }
      }
    }
    initAdmin();
    return () => {
      cancelled = true;
    };
  }, [fetchOrders]);

  useEffect(() => {
    if (!authenticated || !liveSync) return;
    const interval = setInterval(() => {
      fetchOrders(true);
    }, 15000);
    return () => clearInterval(interval);
  }, [authenticated, liveSync, fetchOrders]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSigningIn(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Invalid passcode.");
        return;
      }
      setAuthenticated(true);
      setPasscodeInput("");
      await fetchOrders(false);
    } catch {
      setAuthError("Unable to verify passcode.");
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
  };

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        const data = await res.json();
        setOrders((prev) =>
          prev.map((o) => (o.orderId === orderId ? (data.order as OrderRecord) : o))
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handlePrescriptionReview = async (orderId: string, reviewStatus: "Approved" | "Rejected", reason?: string) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prescriptionStatus: reviewStatus,
          prescriptionRejectionReason: reason || null,
          prescriptionReviewedBy: "Medghar Pharmacist",
          status: reviewStatus === "Approved" ? "Order Confirmed" : "Rejected",
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setOrders((prev) =>
          prev.map((o) => (o.orderId === orderId ? (data.order as OrderRecord) : o))
        );
        setRejectingOrder(null);
        setRejectionReason("");
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handlePaymentStatusChange = async (orderId: string, paymentStatus: OrderRecord["paymentStatus"]) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentStatus,
          paymentVerifiedBy: "Medghar Admin",
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setOrders((prev) =>
          prev.map((o) => (o.orderId === orderId ? (data.order as OrderRecord) : o))
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleResendNotifications = async (orderId: string) => {
    setResendingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}/resend`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setOrders((prev) =>
          prev.map((o) => (o.orderId === orderId ? (data.order as OrderRecord) : o))
        );
      }
    } finally {
      setResendingId(null);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    setDeletingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, { method: "DELETE" });
      if (res.ok) {
        setOrders((prev) => prev.filter((o) => o.orderId !== orderId));
        setConfirmDeleteId(null);
      }
    } finally {
      setDeletingId(null);
    }
  };

  const metrics = useMemo(() => {
    const todayStr = new Date().toDateString();
    let todayCount = 0;
    let pendingRxCount = 0;
    let confirmedCount = 0;
    let deliveringCount = 0;
    let deliveredCount = 0;
    let verifiedRevenue = 0;
    let pendingUpiCount = 0;
    let pendingCodAmount = 0;
    let delayedCount = 0;

    for (const order of orders) {
      if (new Date(order.createdAt).toDateString() === todayStr) todayCount += 1;
      if (order.prescriptionStatus === "Pending Review") pendingRxCount += 1;
      if (order.status === "Order Confirmed" || order.status === "Preparing Order") confirmedCount += 1;
      if (order.status === "Out for Delivery") deliveringCount += 1;
      if (order.status === "Delivered") deliveredCount += 1;

      if (order.paymentStatus === "Verified / Paid") {
        verifiedRevenue += order.totalAmount || 0;
      }
      if (order.paymentMethod === "UPI Dynamic QR Code" && order.paymentStatus === "Pending UPI Verification") {
        pendingUpiCount += 1;
      }
      if (order.paymentMethod === "Cash on Delivery" && order.paymentStatus === "Pending Cash Collection") {
        pendingCodAmount += order.totalAmount || 0;
      }
      if (order.isDelayed) {
        delayedCount += 1;
      }
    }

    return {
      totalCount: orders.length,
      todayCount,
      pendingRxCount,
      confirmedCount,
      deliveringCount,
      deliveredCount,
      verifiedRevenue,
      pendingUpiCount,
      pendingCodAmount,
      delayedCount,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "All" && order.status !== statusFilter) return false;
      if (!q) return true;

      const medText = [
        ...order.items.map((i) => `${i.name} ${i.brand}`),
        ...(order.customMedicines || []).map((c) => c.name),
        ...(order.prescriptions || []).map((rx) => `rx prescription ${rx.fileName}`),
      ]
        .join(" ")
        .toLowerCase();

      return (
        order.orderId.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.customerPhone.toLowerCase().includes(q) ||
        order.addressLine.toLowerCase().includes(q) ||
        order.pincode.toLowerCase().includes(q) ||
        (order.upiTransactionRef && order.upiTransactionRef.toLowerCase().includes(q)) ||
        medText.includes(q)
      );
    });
  }, [orders, searchQuery, statusFilter]);

  const handleExportCsv = () => {
    const headers = [
      "Order ID",
      "Created At",
      "Status",
      "12-Hour SLA Deadline",
      "Customer Name",
      "Phone",
      "Address",
      "Pincode",
      "GPS Google Maps",
      "Total Payable",
      "Payment Method",
      "Payment Status",
      "UPI UTR Ref",
      "Prescription Status",
      "Medicines Count",
    ];

    const rows = filteredOrders.map((order) => {
      return [
        order.orderId,
        new Date(order.createdAt).toLocaleString("en-IN"),
        order.status,
        order.slaDeadline ? new Date(order.slaDeadline).toLocaleString("en-IN") : "N/A",
        order.customerName,
        order.customerPhone,
        order.addressLine,
        order.pincode,
        order.location?.googleMapsUrl || "",
        order.totalAmount,
        order.paymentMethod,
        order.paymentStatus,
        order.upiTransactionRef || "",
        order.prescriptionStatus || "No Rx Required",
        order.items.length + (order.customMedicines?.length || 0),
      ]
        .map(escapeCsvCell)
        .join(",");
    });

    const csv = [headers.map(escapeCsvCell).join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `medghar-siliguri-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm font-semibold text-slate-500">
        Loading MEDGHAR Admin Panel...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-7 shadow-xl space-y-5">
          <div className="flex flex-col items-center text-center space-y-2">
            <MedgharLogo size="md" />
            <div className="mt-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="text-lg font-extrabold text-slate-900">MEDGHAR Admin Access</h1>
            <p className="text-xs text-slate-500">
              Enter your owner passcode to manage Siliguri orders, prescriptions &amp; payments.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-3.5">
            {authError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                {authError}
              </div>
            )}
            <input
              type="password"
              inputMode="numeric"
              required
              autoFocus
              value={passcodeInput}
              onChange={(e) => setPasscodeInput(e.target.value)}
              placeholder="Enter admin passcode"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={signingIn}
              className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white hover:bg-emerald-500 disabled:opacity-60 cursor-pointer shadow-xs"
            >
              {signingIn ? "Verifying..." : "Unlock Admin Dashboard"}
            </button>
          </form>

          <Link
            href="/"
            className="block text-center text-xs font-semibold text-emerald-700 hover:underline"
          >
            ← Back to MEDGHAR Storefront
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-slate-50 text-slate-800">
      {/* Admin Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white shadow-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-3.5 sm:px-6 py-3 min-w-0">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="shrink-0">
              <MedgharLogo size="sm" showTagline={false} />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-slate-900 truncate">
                  Admin Control Panel
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-100 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                  Siliguri 12-Hour SLA
                </span>
                <span
                  className={`hidden md:inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                    storageBackend === "supabase"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                      : "bg-amber-50 border-amber-200 text-amber-800"
                  }`}
                >
                  <Database className="h-3 w-3" />
                  {storageBackend === "supabase" ? "Supabase Connected" : "Local JSON Fallback"}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 truncate">
                Manage 12-Hour SLA, Prescriptions, COD Collection &amp; Dynamic UPI Verification
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setLiveSync((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                liveSync
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 bg-white text-slate-600"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  liveSync ? "bg-emerald-600 animate-pulse" : "bg-slate-400"
                }`}
              />
              <span>Live Sync {liveSync ? "ON" : "OFF"}</span>
            </button>

            <button
              type="button"
              onClick={() => fetchOrders(false)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer shadow-xs"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer shadow-xs"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Lock</span>
            </button>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500 shadow-xs"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Storefront
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-3.5 sm:px-6 py-6 sm:py-8 space-y-6 min-w-0">
        {/* Top Tab Switcher + Export */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="no-scrollbar flex max-w-full overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1 self-start shadow-xs">
            <button
              type="button"
              onClick={() => setActiveTab("tracker")}
              className={`shrink-0 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                activeTab === "tracker"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Package className="h-3.5 w-3.5" />
              Order Tracker
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] tabular-nums ${
                  activeTab === "tracker"
                    ? "bg-emerald-800 text-white"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                {orders.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("bulk")}
              className={`shrink-0 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                activeTab === "bulk"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Upload className="h-3.5 w-3.5" />
              Bulk List Medicines
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("settings")}
              className={`shrink-0 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                activeTab === "settings"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Settings2 className="h-3.5 w-3.5" />
              UPI &amp; Alert Settings
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {lastSyncedAt && (
              <span className="text-[11px] font-medium text-slate-500">
                Last synced: {lastSyncedAt}
              </span>
            )}
            {activeTab === "tracker" && (
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={filteredOrders.length === 0}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50 transition cursor-pointer shadow-xs"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV ({filteredOrders.length})
              </button>
            )}
          </div>
        </div>

        {activeTab === "bulk" ? (
          <BulkMedicineManager />
        ) : activeTab === "settings" ? (
          <div className="space-y-4">
            <NotificationSettingsPanel defaultOpen />
            <div className="rounded-2xl border border-slate-200 bg-white p-4 flex items-start gap-3 text-xs text-slate-600 shadow-xs">
              <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600" />
              <div>
                <strong className="text-slate-900">Owner Access Protected:</strong> This dashboard is protected by your secret owner passcode on{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-emerald-700">/admin</code>.
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* KPI Metrics Grid */}
            <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Total Orders</span>
                  <Package className="h-4 w-4 text-emerald-600" />
                </div>
                <p className="mt-2 text-2xl font-extrabold text-slate-900 tabular-nums">
                  {metrics.totalCount}
                </p>
                <p className="mt-0.5 text-[11px] font-semibold text-emerald-700">
                  {metrics.todayCount} today
                </p>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold text-amber-900">
                  <span>Rx Review</span>
                  <FileImage className="h-4 w-4 text-amber-700" />
                </div>
                <p className="mt-2 text-2xl font-extrabold text-amber-950 tabular-nums">
                  {metrics.pendingRxCount}
                </p>
                <p className="mt-0.5 text-[11px] text-amber-800">Awaiting approval</p>
              </div>

              <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-4 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold text-sky-900">
                  <span>Active 12h SLA</span>
                  <Clock className="h-4 w-4 text-sky-700" />
                </div>
                <p className="mt-2 text-2xl font-extrabold text-sky-950 tabular-nums">
                  {metrics.confirmedCount + metrics.deliveringCount}
                </p>
                <p className="mt-0.5 text-[11px] text-sky-800">
                  {metrics.delayedCount > 0 ? `${metrics.delayedCount} Delayed!` : "On schedule"}
                </p>
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold text-emerald-900">
                  <span>Delivered</span>
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                </div>
                <p className="mt-2 text-2xl font-extrabold text-emerald-950 tabular-nums">
                  {metrics.deliveredCount}
                </p>
                <p className="mt-0.5 text-[11px] text-emerald-800">Completed drops</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Verified Revenue</span>
                  <IndianRupee className="h-4 w-4 text-emerald-600" />
                </div>
                <p className="mt-2 text-2xl font-extrabold text-slate-900 tabular-nums">
                  ₹{metrics.verifiedRevenue}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">Paid &amp; verified</p>
              </div>

              <div className="rounded-2xl border border-purple-200 bg-purple-50/60 p-4 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold text-purple-900">
                  <span>Pending UPI UTR</span>
                  <QrCode className="h-4 w-4 text-purple-700" />
                </div>
                <p className="mt-2 text-2xl font-extrabold text-purple-950 tabular-nums">
                  {metrics.pendingUpiCount}
                </p>
                <p className="mt-0.5 text-[11px] text-purple-800">Needs bank check</p>
              </div>
            </section>

            {/* Search & Filters */}
            <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3.5 shadow-xs">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Order ID, customer name, phone, UTR reference, Siliguri address, or medicine..."
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-9 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="no-scrollbar flex w-full min-w-0 items-center gap-2 overflow-x-auto pb-0.5">
                {["All", "Order Placed", "Prescription Under Review", "Order Confirmed", "Preparing Order", "Out for Delivery", "Delivered"].map(
                  (tab) => {
                    const active = statusFilter === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setStatusFilter(tab)}
                        className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                          active
                            ? "bg-emerald-600 text-white font-bold shadow-xs"
                            : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-emerald-300 hover:text-emerald-700"
                        }`}
                      >
                        {tab === "All" ? "All Statuses" : tab}
                      </button>
                    );
                  }
                )}
              </div>
            </section>

            {/* Orders List */}
            {loading ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm font-semibold text-slate-500 shadow-xs">
                Loading incoming Siliguri orders...
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 sm:p-12 text-center space-y-3 shadow-xs">
                <BellRing className="mx-auto h-10 w-10 text-slate-300" />
                <h2 className="text-base font-bold text-slate-900">
                  {orders.length === 0
                    ? "No incoming orders yet"
                    : "No orders match your current search or filter"}
                </h2>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  Every medicine order placed on MED GHAR will appear here with complete 12-hour SLA tracking, prescription review, and COD/UPI verification tools.
                </p>
                {orders.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setStatusFilter("All");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white cursor-pointer shadow-xs"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order, idx) => {
                  const cleanCustomerDigits = order.customerPhone.replace(/[^\d]/g, "");
                  const customerWaPhone =
                    cleanCustomerDigits.length === 10
                      ? `91${cleanCustomerDigits}`
                      : cleanCustomerDigits;

                  return (
                    <article
                      key={order.orderId}
                      style={{ animationDelay: `${Math.min(idx * 40, 200)}ms` }}
                      className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4 shadow-xs transition hover:border-emerald-300"
                    >
                      {/* Order Card Top Bar */}
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-base font-extrabold text-slate-900">
                              Order #{order.orderId}
                            </span>
                            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 uppercase">
                              {order.status}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                                order.paymentMethod === "Cash on Delivery"
                                  ? "bg-amber-50 border border-amber-200 text-amber-800"
                                  : "bg-purple-50 border border-purple-200 text-purple-800"
                              }`}
                            >
                              {order.paymentMethod === "Cash on Delivery" ? "COD" : "UPI QR"} •{" "}
                              {order.paymentStatus}
                            </span>
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-extrabold text-slate-900 tabular-nums">
                              ₹{order.totalAmount}
                            </span>
                            {order.prescriptions && order.prescriptions.length > 0 && (
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                  order.prescriptionStatus === "Approved"
                                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                    : order.prescriptionStatus === "Rejected"
                                    ? "bg-rose-50 text-rose-800 border border-rose-200"
                                    : "bg-amber-50 text-amber-800 border border-amber-200"
                                }`}
                              >
                                <FileImage className="h-3 w-3" />
                                {order.prescriptions.length} Rx • {order.prescriptionStatus}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                            <span>Placed: {new Date(order.createdAt).toLocaleString("en-IN")}</span>
                            {order.slaDeadline && (
                              <span className="font-semibold text-emerald-800">
                                • 12h SLA Deadline: {new Date(order.slaDeadline).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                              </span>
                            )}
                          </p>
                        </div>

                        {/* Status Change & Delete Actions */}
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="flex items-center gap-1.5">
                            <Truck className="h-4 w-4 shrink-0 text-emerald-600" />
                            <select
                              value={order.status}
                              disabled={updatingId === order.orderId}
                              onChange={(e) =>
                                handleStatusChange(order.orderId, e.target.value as OrderStatus)
                              }
                              aria-label={`Order status for ${order.orderId}`}
                              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none cursor-pointer"
                            >
                              {STATUS_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          </div>

                          {confirmDeleteId === order.orderId ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={deletingId === order.orderId}
                                onClick={() => handleDeleteOrder(order.orderId)}
                                className="rounded-xl bg-rose-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-rose-500 cursor-pointer"
                              >
                                {deletingId === order.orderId ? "Deleting..." : "Confirm Delete"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded-xl border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(order.orderId)}
                              title="Delete order record"
                              className="rounded-xl border border-slate-200 p-2 text-slate-400 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* 3-Column Operational Layout */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
                        {/* Col 1: Medicine List & Prescription Actions */}
                        <div className="lg:col-span-5 min-w-0 space-y-2">
                          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                            Ordered Medicines ({order.items.length + (order.customMedicines?.length || 0)})
                          </p>
                          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-2">
                            {order.items.map((item) => (
                              <div key={item.id} className="flex justify-between gap-2 text-xs">
                                <span className="text-slate-700">
                                  <strong className="text-slate-900">{item.name}</strong>{" "}
                                  <span className="text-slate-500">({item.packSize})</span> ×{" "}
                                  <strong className="text-slate-900">{item.quantity}</strong>
                                  {item.rxRequired && (
                                    <span className="ml-1.5 rounded bg-rose-50 border border-rose-200 px-1.5 py-0.5 text-[10px] font-bold text-rose-800">
                                      Rx
                                    </span>
                                  )}
                                </span>
                                <span className="font-bold text-slate-900 tabular-nums shrink-0">
                                  ₹{item.price * item.quantity}
                                </span>
                              </div>
                            ))}

                            {order.customMedicines && order.customMedicines.length > 0 && (
                              <div className="border-t border-slate-200 pt-2 space-y-1">
                                <p className="text-[11px] font-bold text-emerald-800">
                                  Requested Custom Medicines:
                                </p>
                                {order.customMedicines.map((c, cIdx) => (
                                  <div key={cIdx} className="text-xs text-slate-700">
                                    • <strong className="text-slate-900">{c.name}</strong> × {c.quantity}
                                    {c.note ? ` (${c.note})` : ""}
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Prescription Viewer & Verification Block */}
                            {order.prescriptions && order.prescriptions.length > 0 && (
                              <div className="border-t border-slate-200 pt-2 space-y-2">
                                <div className="flex items-center justify-between">
                                  <p className="text-[11px] font-bold text-sky-800">
                                    Prescription Verification:
                                  </p>
                                  <span className="text-[10px] font-bold uppercase text-slate-500">
                                    Status: {order.prescriptionStatus || "Pending Review"}
                                  </span>
                                </div>

                                <div className="space-y-1.5">
                                  {order.prescriptions.map((rx) => (
                                    <div
                                      key={rx.id}
                                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-2 shadow-xs"
                                    >
                                      <div className="flex items-center gap-2 min-w-0">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setPreviewRx({
                                              orderId: order.orderId,
                                              attachment: rx,
                                            })
                                          }
                                          className="h-9 w-9 shrink-0 overflow-hidden rounded-md border border-slate-200 bg-slate-100 cursor-pointer"
                                        >
                                          {/* eslint-disable-next-line @next/next/no-img-element */}
                                          <img
                                            src={rx.dataUrl}
                                            alt={rx.fileName}
                                            className="h-full w-full object-cover"
                                          />
                                        </button>
                                        <div className="min-w-0">
                                          <p className="truncate text-[11px] font-bold text-slate-900">
                                            {rx.fileName}
                                          </p>
                                          <p className="text-[10px] text-slate-500">
                                            {Math.max(1, Math.round(rx.sizeBytes / 1024))} KB
                                          </p>
                                        </div>
                                      </div>

                                      <div className="flex items-center gap-1 shrink-0">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setPreviewRx({
                                              orderId: order.orderId,
                                              attachment: rx,
                                            })
                                          }
                                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                                        >
                                          <Eye className="h-3 w-3" /> View
                                        </button>
                                        <a
                                          href={rx.dataUrl}
                                          download={rx.fileName}
                                          className="inline-flex items-center gap-1 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-1 text-[10px] font-bold hover:bg-emerald-100"
                                        >
                                          <Download className="h-3 w-3" /> Save
                                        </a>
                                      </div>
                                    </div>
                                  ))}
                                </div>

                                {order.prescriptionStatus !== "Approved" && order.prescriptionStatus !== "Rejected" && (
                                  <div className="flex items-center gap-2 pt-1">
                                    <button
                                      type="button"
                                      disabled={updatingId === order.orderId}
                                      onClick={() => handlePrescriptionReview(order.orderId, "Approved")}
                                      className="flex-1 rounded-lg bg-emerald-600 py-1.5 text-xs font-bold text-white hover:bg-emerald-500 cursor-pointer shadow-xs"
                                    >
                                      ✓ Approve Rx &amp; Confirm (Start 12h SLA)
                                    </button>
                                    <button
                                      type="button"
                                      disabled={updatingId === order.orderId}
                                      onClick={() => setRejectingOrder(order)}
                                      className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-800 hover:bg-rose-100 cursor-pointer"
                                    >
                                      Reject Rx
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}

                            <div className="border-t border-slate-200 pt-2 space-y-1 text-xs">
                              <div className="flex justify-between text-slate-500">
                                <span>Subtotal</span>
                                <span className="tabular-nums text-slate-800">₹{order.subtotal}</span>
                              </div>
                              <div className="flex justify-between text-slate-500">
                                <span>12-Hour Siliguri Delivery Fee</span>
                                <span className="tabular-nums font-semibold text-emerald-700">
                                  {order.deliveryFee === 0 ? "FREE" : `₹${order.deliveryFee}`}
                                </span>
                              </div>
                              <div className="flex justify-between text-sm font-extrabold text-slate-900 pt-1 border-t border-slate-200">
                                <span>Total Payable</span>
                                <span className="text-emerald-700 tabular-nums">
                                  ₹{order.totalAmount}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Col 2: Customer Address & Location */}
                        <div className="lg:col-span-4 min-w-0 space-y-2">
                          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                            Customer &amp; Delivery Destination
                          </p>
                          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs space-y-2.5">
                            <div>
                              <p className="text-sm font-extrabold text-slate-900">
                                {order.customerName}
                              </p>
                              <div className="mt-1 flex flex-wrap items-center gap-2">
                                <a
                                  href={`tel:${order.customerPhone}`}
                                  className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
                                >
                                  <Phone className="h-3.5 w-3.5" /> {order.customerPhone}
                                </a>
                                <a
                                  href={`https://wa.me/${customerWaPhone}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-md bg-emerald-100 border border-emerald-200 px-2 py-0.5 text-[11px] font-bold text-emerald-900 hover:bg-emerald-200"
                                >
                                  Chat Customer
                                </a>
                              </div>
                            </div>

                            <div className="border-t border-slate-200 pt-2 space-y-1.5">
                              <p className="flex items-start gap-1.5 text-slate-700 leading-relaxed">
                                <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5 text-emerald-700" />
                                <span>
                                  <strong className="text-slate-900">{order.addressLine}</strong>
                                  {order.landmark ? ` (Near ${order.landmark})` : ""},{" "}
                                  Siliguri —{" "}
                                  <strong className="text-slate-900">{order.pincode}</strong>
                                </span>
                              </p>
                              {order.location?.googleMapsUrl ? (
                                <a
                                  href={order.location.googleMapsUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-100 border border-emerald-200 px-2.5 py-1.5 text-[11px] font-bold text-emerald-900 hover:bg-emerald-200"
                                >
                                  Open Exact GPS Pin in Google Maps{" "}
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              ) : (
                                <a
                                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                    `${order.addressLine}, Siliguri ${order.pincode}, West Bengal`
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-slate-800 hover:bg-slate-300"
                                >
                                  View Address on Maps <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                              {order.prescriptionNote && (
                                <p className="rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1.5 text-[11px] font-medium text-amber-900">
                                  Note: {order.prescriptionNote}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Col 3: Payment Verification & COD Actions */}
                        <div className="lg:col-span-3 min-w-0 space-y-2">
                          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                            Payment Management
                          </p>

                          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs space-y-3">
                            <div>
                              <p className="font-bold text-slate-900">
                                Method: {order.paymentMethod}
                              </p>
                              <p className="text-slate-500 mt-0.5">
                                Status:{" "}
                                <strong
                                  className={
                                    order.paymentStatus === "Verified / Paid"
                                      ? "text-emerald-700"
                                      : "text-amber-800"
                                  }
                                >
                                  {order.paymentStatus}
                                </strong>
                              </p>
                              {order.paymentVerifiedAt && (
                                <p className="text-[10px] text-slate-400 mt-0.5">
                                  Verified on {new Date(order.paymentVerifiedAt).toLocaleTimeString("en-IN")}
                                </p>
                              )}
                            </div>

                            {/* UTR reference display for UPI */}
                            {order.paymentMethod === "UPI Dynamic QR Code" && (
                              <div className="rounded-lg border border-purple-200 bg-purple-50 p-2.5 space-y-1">
                                <p className="text-[11px] font-bold text-purple-950">
                                  Customer UTR / Ref Number:
                                </p>
                                <p className="text-sm font-mono font-extrabold text-purple-900 tracking-wider">
                                  {order.upiTransactionRef || "Awaiting customer UTR..."}
                                </p>
                                {order.paymentStatus !== "Verified / Paid" && (
                                  <button
                                    type="button"
                                    disabled={updatingId === order.orderId}
                                    onClick={() => handlePaymentStatusChange(order.orderId, "Verified / Paid")}
                                    className="w-full mt-2 rounded-lg bg-purple-700 py-1.5 text-xs font-bold text-white hover:bg-purple-600 transition cursor-pointer shadow-xs"
                                  >
                                    Verify UPI &amp; Mark Paid
                                  </button>
                                )}
                              </div>
                            )}

                            {/* COD Mark Collection */}
                            {order.paymentMethod === "Cash on Delivery" && order.paymentStatus !== "Verified / Paid" && (
                              <button
                                type="button"
                                disabled={updatingId === order.orderId}
                                onClick={() => handlePaymentStatusChange(order.orderId, "Verified / Paid")}
                                className="w-full rounded-lg bg-emerald-600 py-1.5 text-xs font-bold text-white hover:bg-emerald-500 transition cursor-pointer shadow-xs"
                              >
                                Mark Cash Collected (₹{order.totalAmount})
                              </button>
                            )}

                            {order.paymentStatus === "Verified / Paid" && (
                              <div className="flex items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200 p-2 text-[11px] font-bold text-emerald-800">
                                <Check className="h-4 w-4 text-emerald-600" />
                                <span>Payment Confirmed in Full</span>
                              </div>
                            )}

                            {/* Alert Notifications Status */}
                            <div className="border-t border-slate-200 pt-2 flex items-center justify-between text-[11px] text-slate-500">
                              <span>WhatsApp &amp; Email Dispatch</span>
                              <button
                                type="button"
                                disabled={resendingId === order.orderId}
                                onClick={() => handleResendNotifications(order.orderId)}
                                className="font-bold text-emerald-700 hover:underline cursor-pointer"
                              >
                                Resend
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      {/* Prescription Preview Modal */}
      {previewRx && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setPreviewRx(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-3xl rounded-3xl border border-slate-200 bg-white p-4 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <div className="min-w-0">
                <p className="text-xs font-bold text-emerald-700">Order #{previewRx.orderId}</p>
                <p className="truncate text-sm font-extrabold text-slate-900">
                  {previewRx.attachment.fileName}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={previewRx.attachment.dataUrl}
                  download={previewRx.attachment.fileName}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  <Download className="h-3.5 w-3.5" /> Download Rx
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewRx(null)}
                  className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="max-h-[75vh] overflow-auto rounded-xl bg-slate-50 flex items-center justify-center p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewRx.attachment.dataUrl}
                alt={previewRx.attachment.fileName}
                className="max-h-[72vh] w-auto object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}

      {/* Prescription Rejection Reason Modal */}
      {rejectingOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setRejectingOrder(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1">
              <h3 className="text-base font-extrabold text-slate-900">
                Reject Prescription for Order #{rejectingOrder.orderId}
              </h3>
              <p className="text-xs text-slate-500">
                Specify the pharmacist review reason. This will be visible to the customer on their order tracking page.
              </p>
            </div>

            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Prescription expired, doctor signature missing, or unreadable handwriting."
              className="w-full rounded-xl border border-slate-300 p-3 text-xs text-slate-900 focus:border-rose-600 focus:outline-none"
            />

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectingOrder(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handlePrescriptionReview(rejectingOrder.orderId, "Rejected", rejectionReason)}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500 shadow-xs"
              >
                Confirm Prescription Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
