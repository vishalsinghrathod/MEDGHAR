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
  FileText,
  IndianRupee,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  RefreshCw,
  RotateCw,
  Search,
  Settings2,
  ShieldCheck,
  Trash2,
  Truck,
  Upload,
  X,
} from "lucide-react";
import { MedgharLogo } from "@/components/MedgharLogo";
import { NotificationSettingsPanel } from "@/components/NotificationSettingsPanel";
import { BulkMedicineManager } from "@/components/BulkMedicineManager";
import { DeliverySlot, OrderRecord, PrescriptionAttachment } from "@/types/medicine";

const STATUS_OPTIONS: OrderRecord["status"][] = [
  "Confirmed — Preparing 1-Day Dispatch",
  "Out for Local Delivery",
  "Delivered",
];

const DELIVERY_SLOTS: DeliverySlot[] = [
  "Express 4-Hour Delivery (Today)",
  "Evening Slot (5 PM - 9 PM Today)",
  "Next Morning (8 AM - 12 PM, Within 24h)",
];

type StatusFilter = "All" | OrderRecord["status"];
type SlotFilter = "All" | DeliverySlot;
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
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [slotFilter, setSlotFilter] = useState<SlotFilter>("All");

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [resendingId, setResendingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [expandedSlipId, setExpandedSlipId] = useState<string | null>(null);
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
        const authData = (await authRes.json()) as {
          authenticated: boolean;
        };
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

  const handleStatusChange = async (orderId: string, status: OrderRecord["status"]) => {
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
    let preparingCount = 0;
    let outCount = 0;
    let deliveredCount = 0;
    let totalRevenue = 0;
    let pendingCollection = 0;

    for (const order of orders) {
      if (new Date(order.createdAt).toDateString() === todayStr) todayCount += 1;
      if (order.status === "Confirmed — Preparing 1-Day Dispatch") preparingCount += 1;
      if (order.status === "Out for Local Delivery") outCount += 1;
      if (order.status === "Delivered") deliveredCount += 1;
      totalRevenue += order.totalAmount || 0;
      if (order.status !== "Delivered") {
        pendingCollection += order.totalAmount || 0;
      }
    }

    return {
      totalCount: orders.length,
      todayCount,
      preparingCount,
      outCount,
      deliveredCount,
      totalRevenue,
      pendingCollection,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "All" && order.status !== statusFilter) return false;
      if (slotFilter !== "All" && order.deliverySlot !== slotFilter) return false;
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
        order.locality.toLowerCase().includes(q) ||
        order.pincode.toLowerCase().includes(q) ||
        order.addressLine.toLowerCase().includes(q) ||
        medText.includes(q)
      );
    });
  }, [orders, searchQuery, statusFilter, slotFilter]);

  const handleExportCsv = () => {
    const headers = [
      "Order ID",
      "Created At",
      "Status",
      "Delivery Slot",
      "Customer Name",
      "Phone",
      "Email",
      "Address",
      "Landmark",
      "Siliguri Area",
      "Pincode",
      "Google Maps GPS",
      "Medicine List",
      "Subtotal",
      "Delivery Fee",
      "Total Payable",
      "Payment Method",
      "WhatsApp Alert Status",
      "Email Alert Status",
      "Prescriptions Count",
      "Note",
    ];

    const rows = filteredOrders.map((order) => {
      const meds = [
        ...order.items.map((i) => `${i.name} (${i.packSize}) x${i.quantity} = Rs.${i.price * i.quantity}`),
        ...(order.customMedicines || []).map((c) => `${c.name} x${c.quantity} (Requested)`),
      ].join(" | ");

      return [
        order.orderId,
        new Date(order.createdAt).toLocaleString("en-IN"),
        order.status,
        order.deliverySlot,
        order.customerName,
        order.customerPhone,
        order.customerEmail || "",
        order.addressLine,
        order.landmark || "",
        order.locality,
        order.pincode,
        order.location?.googleMapsUrl || "",
        meds,
        order.subtotal,
        order.deliveryFee,
        order.totalAmount,
        order.paymentMethod,
        order.notifications.whatsapp.status,
        order.notifications.email.status,
        order.prescriptions?.length || 0,
        order.prescriptionNote || "",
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
      <div className="min-h-screen flex items-center justify-center bg-[#060d0b] text-sm text-slate-400">
        Loading MEDGHAR Admin Panel...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#060d0b] px-4">
        <div className="animate-modal-pop w-full max-w-sm rounded-3xl border border-emerald-500/20 bg-[#0D1916] p-6 shadow-2xl space-y-5">
          <div className="flex flex-col items-center text-center space-y-2">
            <MedgharLogo size="md" />
            <div className="mt-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-300">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="text-lg font-extrabold text-white">MEDGHAR Owner Admin Login</h1>
            <p className="text-xs text-slate-400">
              Private store panel. Enter your passcode to open and manage Siliguri orders.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-3.5">
            {authError && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/15 px-3 py-2 text-xs text-rose-300">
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
              className="w-full rounded-xl border border-white/15 bg-[#081210] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-3 focus:ring-emerald-500/20"
            />
            <button
              type="submit"
              disabled={signingIn}
              className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 py-2.5 text-sm font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-500 disabled:opacity-60 cursor-pointer"
            >
              {signingIn ? "Verifying..." : "Unlock Admin Panel"}
            </button>
          </form>

          <Link
            href="/"
            className="block text-center text-xs font-semibold text-emerald-400 hover:underline"
          >
            ← Back to MEDGHAR Storefront
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#060d0b] text-slate-100">
      {/* Admin Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#08120F]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-3.5 sm:px-6 py-3 min-w-0">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="shrink-0">
              <MedgharLogo size="sm" showTagline={false} />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-white truncate">
                  Admin Control Panel
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                  Siliguri Live
                </span>
                <span
                  className={`hidden md:inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                    storageBackend === "supabase"
                      ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300"
                      : "bg-amber-400/15 border-amber-400/30 text-amber-300"
                  }`}
                >
                  <Database className="h-3 w-3" />
                  {storageBackend === "supabase" ? "Supabase Connected" : "Local JSON Fallback"}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 truncate">
                Track incoming orders, customer addresses, GPS pins &amp; alerts
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setLiveSync((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                liveSync
                  ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                  : "border-white/15 bg-white/5 text-slate-300"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  liveSync ? "bg-emerald-400 animate-pulse" : "bg-slate-500"
                }`}
              />
              <span>Auto-Sync {liveSync ? "ON" : "OFF"}</span>
            </button>

            <button
              type="button"
              onClick={() => fetchOrders(false)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/10 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Lock</span>
            </button>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Store
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-3.5 sm:px-6 py-6 sm:py-8 space-y-6 min-w-0">
        {/* Top Tab Switcher + Export */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="no-scrollbar flex max-w-full overflow-x-auto rounded-2xl border border-white/10 bg-[#0D1916] p-1 self-start">
            <button
              type="button"
              onClick={() => setActiveTab("tracker")}
              className={`shrink-0 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                activeTab === "tracker"
                  ? "bg-emerald-500 text-slate-950 shadow-xs"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Package className="h-3.5 w-3.5" />
              Order Tracker
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] tabular-nums ${
                  activeTab === "tracker"
                    ? "bg-slate-950/20 text-slate-950"
                    : "bg-white/10 text-slate-200"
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
                  ? "bg-emerald-500 text-slate-950 shadow-xs"
                  : "text-slate-300 hover:text-white"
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
                  ? "bg-emerald-500 text-slate-950 shadow-xs"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Settings2 className="h-3.5 w-3.5" />
              WhatsApp &amp; Email Settings
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {lastSyncedAt && (
              <span className="text-[11px] font-medium text-slate-400">
                Last synced: {lastSyncedAt}
              </span>
            )}
            {activeTab === "tracker" && (
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={filteredOrders.length === 0}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-3.5 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/20 disabled:opacity-50 transition cursor-pointer"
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
            <div className="rounded-2xl border border-white/10 bg-[#0D1916] p-4 flex items-start gap-3 text-xs text-slate-300">
              <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-emerald-400" />
              <div>
                <strong className="text-white">Owner Access Protected:</strong> This panel is
                hidden from the storefront and always asks for your owner passcode on{" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-emerald-300">/admin</code>.
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* KPI Metrics Grid */}
            <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
              <div className="rounded-2xl border border-white/10 bg-[#0D1916] p-4">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                  <span>Total Orders</span>
                  <Package className="h-4 w-4 text-emerald-400" />
                </div>
                <p className="mt-2 text-2xl font-extrabold text-white tabular-nums">
                  {metrics.totalCount}
                </p>
                <p className="mt-0.5 text-[11px] font-semibold text-emerald-400">
                  {metrics.todayCount} placed today
                </p>
              </div>

              <div className="rounded-2xl border border-amber-400/25 bg-amber-400/10 p-4">
                <div className="flex items-center justify-between text-xs font-semibold text-amber-200">
                  <span>Preparing</span>
                  <Clock className="h-4 w-4 text-amber-300" />
                </div>
                <p className="mt-2 text-2xl font-extrabold text-amber-100 tabular-nums">
                  {metrics.preparingCount}
                </p>
                <p className="mt-0.5 text-[11px] text-amber-300">Ready to pack</p>
              </div>

              <div className="rounded-2xl border border-sky-400/25 bg-sky-400/10 p-4">
                <div className="flex items-center justify-between text-xs font-semibold text-sky-200">
                  <span>Out for Delivery</span>
                  <Truck className="h-4 w-4 text-sky-300" />
                </div>
                <p className="mt-2 text-2xl font-extrabold text-sky-100 tabular-nums">
                  {metrics.outCount}
                </p>
                <p className="mt-0.5 text-[11px] text-sky-300">On Siliguri route</p>
              </div>

              <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-4">
                <div className="flex items-center justify-between text-xs font-semibold text-emerald-200">
                  <span>Delivered</span>
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                </div>
                <p className="mt-2 text-2xl font-extrabold text-emerald-100 tabular-nums">
                  {metrics.deliveredCount}
                </p>
                <p className="mt-0.5 text-[11px] text-emerald-300">Completed 1-day drops</p>
              </div>

              <div className="col-span-2 sm:col-span-1 rounded-2xl border border-white/10 bg-[#0D1916] p-4">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                  <span>Order Value</span>
                  <IndianRupee className="h-4 w-4 text-emerald-400" />
                </div>
                <p className="mt-2 text-2xl font-extrabold text-white tabular-nums">
                  ₹{metrics.totalRevenue}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-400 tabular-nums">
                  ₹{metrics.pendingCollection} pending COD/UPI
                </p>
              </div>
            </section>

            {/* Search & Filters */}
            <section className="rounded-2xl border border-white/10 bg-[#0D1916] p-4 space-y-3.5 min-w-0">
              <div className="flex flex-col md:flex-row gap-3">
                <div className="relative flex-1 min-w-0">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search Order ID, customer name, phone, Siliguri area, pincode, or medicine..."
                    className="w-full rounded-xl border border-white/15 bg-[#081210] pl-10 pr-9 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-white/10 cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <select
                  value={slotFilter}
                  onChange={(e) => setSlotFilter(e.target.value as SlotFilter)}
                  aria-label="Filter by delivery slot"
                  className="w-full md:w-64 rounded-xl border border-white/15 bg-[#081210] px-3 py-2.5 text-xs font-semibold text-white focus:border-emerald-400 focus:outline-none cursor-pointer"
                >
                  <option value="All" className="bg-[#0D1916]">
                    All 1-Day Delivery Slots
                  </option>
                  {DELIVERY_SLOTS.map((slot) => (
                    <option key={slot} value={slot} className="bg-[#0D1916]">
                      {slot}
                    </option>
                  ))}
                </select>
              </div>

              <div className="no-scrollbar flex w-full min-w-0 items-center gap-2 overflow-x-auto pb-0.5">
                {(["All", ...STATUS_OPTIONS] as StatusFilter[]).map((tab) => {
                  const active = statusFilter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setStatusFilter(tab)}
                      className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        active
                          ? "bg-emerald-500 text-slate-950 font-bold shadow-xs"
                          : "border border-white/10 bg-[#081210] text-slate-300 hover:border-emerald-400/40"
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Incoming Order List */}
            {loading ? (
              <div className="rounded-2xl border border-white/10 bg-[#0D1916] p-12 text-center text-sm text-slate-400">
                Loading incoming orders...
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#0D1916] p-10 sm:p-12 text-center space-y-3">
                <BellRing className="mx-auto h-10 w-10 text-slate-600" />
                <h2 className="text-base font-bold text-white">
                  {orders.length === 0
                    ? "No incoming orders yet"
                    : "No orders match your current search or filter"}
                </h2>
                <p className="text-sm text-slate-400 max-w-md mx-auto">
                  {orders.length === 0
                    ? "Every medicine order placed on the MEDGHAR storefront will appear here automatically with full customer address, GPS pin, and medicine list."
                    : "Try clearing the search box or switching status/slot filters."}
                </p>
                {orders.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setStatusFilter("All");
                      setSlotFilter("All");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 cursor-pointer"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order, idx) => {
                  const isExpanded = expandedSlipId === order.orderId;
                  const cleanCustomerDigits = order.customerPhone.replace(/[^\d]/g, "");
                  const customerWaPhone =
                    cleanCustomerDigits.length === 10
                      ? `91${cleanCustomerDigits}`
                      : cleanCustomerDigits;

                  return (
                    <article
                      key={order.orderId}
                      style={{ animationDelay: `${Math.min(idx * 45, 220)}ms` }}
                      className="animate-fade-up rounded-2xl border border-white/10 bg-[#0D1916] p-4 sm:p-5 space-y-4 transition hover:border-emerald-400/35 min-w-0"
                    >
                      {/* Order Card Header */}
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-white/10 pb-4">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-base font-extrabold text-white">
                              {order.orderId}
                            </span>
                            <span className="rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                              {order.deliverySlot}
                            </span>
                            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-slate-200">
                              {order.paymentMethod}
                            </span>
                            <span className="rounded-full bg-amber-400/15 border border-amber-400/30 px-2.5 py-0.5 text-[11px] font-bold text-amber-300 tabular-nums">
                              {order.totalAmount > 0 ? `₹${order.totalAmount}` : "Custom / Rx Quote"}
                            </span>
                            {order.prescriptions && order.prescriptions.length > 0 && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/20 border border-sky-400/35 px-2.5 py-0.5 text-[11px] font-bold text-sky-200">
                                <FileImage className="h-3 w-3" />
                                {order.prescriptions.length} Rx Attached
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400 mt-1">
                            Received:{" "}
                            {new Date(order.createdAt).toLocaleString("en-IN", {
                              timeZone: "Asia/Kolkata",
                            })}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <div className="flex items-center gap-1.5 flex-1 sm:flex-initial">
                            <Truck className="h-4 w-4 shrink-0 text-emerald-400" />
                            <select
                              value={order.status}
                              disabled={updatingId === order.orderId}
                              onChange={(e) =>
                                handleStatusChange(
                                  order.orderId,
                                  e.target.value as OrderRecord["status"]
                                )
                              }
                              aria-label={`Order status for ${order.orderId}`}
                              className="w-full sm:w-auto max-w-full rounded-xl border border-white/15 bg-[#081210] px-3 py-2 text-xs font-bold text-white focus:border-emerald-400 focus:outline-none cursor-pointer"
                            >
                              {STATUS_OPTIONS.map((opt) => (
                                <option key={opt} value={opt} className="bg-[#0D1916]">
                                  {opt}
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
                                className="rounded-xl bg-rose-600 px-2.5 py-2 text-xs font-bold text-white hover:bg-rose-500 cursor-pointer"
                              >
                                {deletingId === order.orderId ? "Deleting..." : "Confirm Delete"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded-xl border border-white/15 px-2.5 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(order.orderId)}
                              title="Delete order record"
                              className="rounded-xl border border-white/15 p-2 text-slate-400 hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-300 transition cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* 3-Column Order Data Grid */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
                        {/* Col 1: Medicine List */}
                        <div className="lg:col-span-5 min-w-0 space-y-2">
                          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            Ordered Medicines (
                            {order.items.length + (order.customMedicines?.length || 0)})
                          </p>
                          <div className="rounded-xl border border-white/10 bg-[#081210] p-3.5 space-y-2">
                            {order.items.map((item) => (
                              <div key={item.id} className="flex justify-between gap-2 text-xs">
                                <span className="text-slate-200">
                                  <strong className="text-white">{item.name}</strong>{" "}
                                  <span className="text-slate-400">({item.packSize})</span> ×{" "}
                                  <strong className="text-white">{item.quantity}</strong>
                                  {item.rxRequired && (
                                    <span className="ml-1.5 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                                      Rx
                                    </span>
                                  )}
                                </span>
                                <span className="font-bold text-white tabular-nums shrink-0">
                                  ₹{item.price * item.quantity}
                                </span>
                              </div>
                            ))}

                            {order.customMedicines && order.customMedicines.length > 0 && (
                              <div className="border-t border-white/10 pt-2 space-y-1">
                                <p className="text-[11px] font-bold text-emerald-300">
                                  Requested Unlisted Medicines:
                                </p>
                                {order.customMedicines.map((c, cIdx) => (
                                  <div key={cIdx} className="text-xs text-slate-200">
                                    • <strong className="text-white">{c.name}</strong> × {c.quantity}
                                    {c.note ? ` (${c.note})` : ""}
                                  </div>
                                ))}
                              </div>
                            )}

                            {order.prescriptions && order.prescriptions.length > 0 && (
                              <div className="border-t border-white/10 pt-2 space-y-2">
                                <p className="text-[11px] font-bold text-sky-300">
                                  Uploaded Prescriptions ({order.prescriptions.length}):
                                </p>
                                <div className="space-y-1.5">
                                  {order.prescriptions.map((rx) => {
                                    const isPdf = rx.mimeType === "application/pdf";
                                    return (
                                      <div
                                        key={rx.id}
                                        className="flex items-center justify-between gap-2 rounded-lg border border-sky-400/25 bg-sky-500/10 p-2"
                                      >
                                        <div className="flex items-center gap-2 min-w-0">
                                          {isPdf ? (
                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-amber-500/20 text-amber-300">
                                              <FileText className="h-4 w-4" />
                                            </div>
                                          ) : (
                                            <button
                                              type="button"
                                              onClick={() =>
                                                setPreviewRx({
                                                  orderId: order.orderId,
                                                  attachment: rx,
                                                })
                                              }
                                              className="h-9 w-9 shrink-0 overflow-hidden rounded-md border border-white/15 bg-black/40 cursor-pointer"
                                              title="Click to enlarge prescription"
                                            >
                                              {/* eslint-disable-next-line @next/next/no-img-element */}
                                              <img
                                                src={rx.dataUrl}
                                                alt={rx.fileName}
                                                className="h-full w-full object-cover"
                                              />
                                            </button>
                                          )}
                                          <div className="min-w-0">
                                            <p className="truncate text-[11px] font-bold text-white">
                                              {rx.fileName}
                                            </p>
                                            <p className="text-[10px] text-slate-400">
                                              {Math.max(1, Math.round(rx.sizeBytes / 1024))} KB
                                            </p>
                                          </div>
                                        </div>

                                        <div className="flex items-center gap-1 shrink-0">
                                          {!isPdf && (
                                            <button
                                              type="button"
                                              onClick={() =>
                                                setPreviewRx({
                                                  orderId: order.orderId,
                                                  attachment: rx,
                                                })
                                              }
                                              className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/10 px-2 py-1 text-[10px] font-bold text-white hover:bg-white/20 cursor-pointer"
                                            >
                                              <Eye className="h-3 w-3" /> View
                                            </button>
                                          )}
                                          <a
                                            href={rx.dataUrl}
                                            download={rx.fileName}
                                            className="inline-flex items-center gap-1 rounded-md bg-sky-500 px-2 py-1 text-[10px] font-bold text-slate-950 hover:bg-sky-400"
                                          >
                                            <Download className="h-3 w-3" /> Save
                                          </a>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

                            <div className="border-t border-white/10 pt-2 space-y-1 text-xs">
                              <div className="flex justify-between text-slate-400">
                                <span>Subtotal</span>
                                <span className="tabular-nums text-slate-200">
                                  {order.subtotal > 0 ? `₹${order.subtotal}` : "TBD"}
                                </span>
                              </div>
                              <div className="flex justify-between text-slate-400">
                                <span>1-Day Delivery Fee</span>
                                <span className="tabular-nums font-semibold text-emerald-400">
                                  {order.deliveryFee === 0 ? "FREE" : `₹${order.deliveryFee}`}
                                </span>
                              </div>
                              <div className="flex justify-between text-sm font-extrabold text-white pt-1 border-t border-white/10">
                                <span>Total Payable</span>
                                <span className="text-emerald-400 tabular-nums">
                                  {order.totalAmount > 0 ? `₹${order.totalAmount}` : "TBD"}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Col 2: Customer Contact & Siliguri Delivery Address */}
                        <div className="lg:col-span-4 min-w-0 space-y-2">
                          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            Customer &amp; Delivery Location
                          </p>
                          <div className="rounded-xl border border-white/10 bg-[#081210] p-3.5 text-xs space-y-2.5">
                            <div>
                              <p className="text-sm font-extrabold text-white">
                                {order.customerName}
                              </p>
                              <div className="mt-1 flex flex-wrap items-center gap-2">
                                <a
                                  href={`tel:${order.customerPhone}`}
                                  className="inline-flex items-center gap-1 font-semibold text-emerald-400 hover:underline"
                                >
                                  <Phone className="h-3.5 w-3.5" /> {order.customerPhone}
                                </a>
                                <a
                                  href={`https://wa.me/${customerWaPhone}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 border border-emerald-400/30 px-2 py-0.5 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/25"
                                >
                                  Chat Customer
                                </a>
                              </div>
                              {order.customerEmail && (
                                <p className="mt-1 text-slate-400 break-all">
                                  Email: {order.customerEmail}
                                </p>
                              )}
                            </div>

                            <div className="border-t border-white/10 pt-2 space-y-1.5">
                              <p className="flex items-start gap-1.5 text-slate-300 leading-relaxed">
                                <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5 text-emerald-400" />
                                <span>
                                  <strong className="text-white">{order.addressLine}</strong>
                                  {order.landmark ? ` (Near ${order.landmark})` : ""},{" "}
                                  {order.locality} —{" "}
                                  <strong className="text-white">{order.pincode}</strong>
                                </span>
                              </p>
                              {order.location?.googleMapsUrl ? (
                                <a
                                  href={order.location.googleMapsUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-1.5 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/25"
                                >
                                  Open Exact GPS Pin in Google Maps{" "}
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              ) : (
                                <a
                                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                    `${order.addressLine}${order.landmark ? `, ${order.landmark}` : ""}, ${order.locality}, Siliguri ${order.pincode}, West Bengal`
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 border border-white/15 px-2.5 py-1.5 text-[11px] font-bold text-slate-200 hover:bg-white/15"
                                >
                                  View Address on Google Maps{" "}
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                              {order.prescriptionNote && (
                                <p className="rounded-lg bg-amber-400/10 border border-amber-400/25 px-2.5 py-1.5 text-[11px] font-medium text-amber-200">
                                  Note: {order.prescriptionNote}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Col 3: WhatsApp & Email Dispatch Tracking */}
                        <div className="lg:col-span-3 min-w-0 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                              Alert Dispatch
                            </p>
                            <button
                              type="button"
                              disabled={resendingId === order.orderId}
                              onClick={() => handleResendNotifications(order.orderId)}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 hover:underline disabled:opacity-50 cursor-pointer"
                            >
                              <RotateCw
                                className={`h-3 w-3 ${
                                  resendingId === order.orderId ? "animate-spin" : ""
                                }`}
                              />
                              Resend
                            </button>
                          </div>

                          <div className="space-y-2">
                            <div className="rounded-xl border border-white/10 bg-[#081210] p-3 text-xs space-y-1.5">
                              <div className="flex items-center justify-between gap-1">
                                <span className="inline-flex items-center gap-1 font-bold text-white">
                                  <MessageCircle className="h-3.5 w-3.5 text-emerald-400" />
                                  WhatsApp
                                </span>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                    order.notifications.whatsapp.status === "sent"
                                      ? "bg-emerald-500/20 text-emerald-300"
                                      : order.notifications.whatsapp.status === "failed"
                                      ? "bg-rose-500/20 text-rose-300"
                                      : "bg-sky-500/20 text-sky-300"
                                  }`}
                                >
                                  {order.notifications.whatsapp.status}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-400 line-clamp-2">
                                {order.notifications.whatsapp.detail}
                              </p>
                              {order.notifications.whatsapp.whatsappUrl && (
                                <a
                                  href={order.notifications.whatsapp.whatsappUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#25D366] px-2.5 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-[#1fb857]"
                                >
                                  Open WhatsApp Slip <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                            </div>

                            <div className="rounded-xl border border-white/10 bg-[#081210] p-3 text-xs space-y-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className="inline-flex items-center gap-1 font-bold text-white">
                                  <Mail className="h-3.5 w-3.5 text-emerald-400" />
                                  Email
                                </span>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                    order.notifications.email.status === "sent"
                                      ? "bg-emerald-500/20 text-emerald-300"
                                      : order.notifications.email.status === "failed"
                                      ? "bg-rose-500/20 text-rose-300"
                                      : "bg-sky-500/20 text-sky-300"
                                  }`}
                                >
                                  {order.notifications.email.status}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-400 break-all">
                                {order.notifications.email.recipient}
                              </p>
                            </div>

                            {order.notifications.whatsapp.messagePreview && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedSlipId(isExpanded ? null : order.orderId)
                                }
                                className="w-full rounded-lg border border-white/10 bg-white/5 py-1.5 text-[11px] font-bold text-slate-200 hover:bg-white/10 cursor-pointer"
                              >
                                {isExpanded ? "Hide Order Slip" : "View Full Order Slip"}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {isExpanded && order.notifications.whatsapp.messagePreview && (
                        <pre className="max-w-full rounded-xl border border-emerald-500/20 bg-black/50 p-3.5 text-[11px] text-emerald-200 whitespace-pre-wrap break-words overflow-x-auto leading-relaxed">
                          {order.notifications.whatsapp.messagePreview}
                        </pre>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      {previewRx && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setPreviewRx(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Admin prescription viewer"
        >
          <div
            className="w-full max-w-3xl rounded-2xl border border-white/15 bg-[#0B1513] p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-bold text-sky-300">Order {previewRx.orderId}</p>
                <p className="truncate text-sm font-extrabold text-white">
                  {previewRx.attachment.fileName}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={previewRx.attachment.dataUrl}
                  download={previewRx.attachment.fileName}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-sky-400"
                >
                  <Download className="h-3.5 w-3.5" /> Download Rx
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewRx(null)}
                  className="rounded-xl p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
                  aria-label="Close prescription preview"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="max-h-[78vh] overflow-auto rounded-xl bg-black/60 flex items-center justify-center p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewRx.attachment.dataUrl}
                alt={previewRx.attachment.fileName}
                className="max-h-[74vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
