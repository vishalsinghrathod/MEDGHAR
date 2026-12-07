"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Store,
  CheckCircle2,
  Clock,
  Bell,
  LogOut,
  PackageCheck,
  AlertTriangle,
  Phone,
  Search,
  RefreshCw,
} from "lucide-react";
import { MedgharLogo } from "@/components/MedgharLogo";
import { OrderRecord } from "@/types/medicine";

interface ShopInfo {
  id: string;
  shopName: string;
  ownerName: string;
  phone: string;
  address?: string;
  licenseNumber?: string;
}

export default function ShopClient() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [shop, setShop] = useState<ShopInfo | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);

  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [phoneInput, setPhoneInput] = useState("");
  const [passcodeInput, setPasscodeInput] = useState("");
  const [shopNameInput, setShopNameInput] = useState("");
  const [ownerNameInput, setOwnerNameInput] = useState("");
  const [addressInput, setAddressInput] = useState("");
  const [licenseInput, setLicenseInput] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTab, setFilterTab] = useState<"pending" | "confirmed" | "all">("pending");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const prevOrdersCountRef = useRef<number>(0);

  const playAlertSound = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [784, 1046.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.14);
        gain.gain.setValueAtTime(0.001, now + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.22, now + idx * 0.14 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.14);
        osc.stop(now + idx * 0.14 + 0.32);
      });
    } catch {
      // ignore
    }
  }, [soundEnabled]);

  const loadShopOrders = useCallback(async () => {
    try {
      const res = await fetch("/api/shop/orders", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setAuthenticated(true);
        setShop(data.shop);
        const list = Array.isArray(data.orders) ? data.orders : [];
        prevOrdersCountRef.current = list.length;
        setOrders(list);
      } else {
        setAuthenticated(false);
      }
    } catch {
      setAuthenticated(false);
    } finally {
      setCheckingAuth(false);
    }
  }, []);

  useEffect(() => {
    void loadShopOrders();
  }, [loadShopOrders]);

  useEffect(() => {
    if (!authenticated) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/shop/orders", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          const incoming = Array.isArray(data.orders) ? data.orders : [];
          if (incoming.length > prevOrdersCountRef.current) {
            playAlertSound();
          }
          prevOrdersCountRef.current = incoming.length;
          setOrders(incoming);
        }
      } catch {
        // ignore
      }
    }, 12000);
    return () => clearInterval(interval);
  }, [authenticated, playAlertSound]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch("/api/shop/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phoneInput, passcode: passcodeInput }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      await loadShopOrders();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch("/api/shop/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shopName: shopNameInput,
          ownerName: ownerNameInput,
          phone: phoneInput,
          passcode: passcodeInput,
          address: addressInput,
          licenseNumber: licenseInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");
      await loadShopOrders();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleConfirmOrder = async (orderId: string, action: "confirm" | "cancel" = "confirm") => {
    setConfirmingId(orderId);
    setActionError(null);
    try {
      const res = await fetch("/api/shop/confirm", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to confirm order");
      setOrders((prev) =>
        prev.map((o) => (o.orderId === orderId ? (data.order as OrderRecord) : o))
      );
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to confirm order");
    } finally {
      setConfirmingId(null);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/shop/logout", { method: "POST" });
    setAuthenticated(false);
    setShop(null);
    setOrders([]);
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6FAF9] text-slate-500 text-sm font-semibold">
        Loading MED GHAR Shop Portal...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#F6FAF9] flex flex-col justify-center items-center p-4">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <Link href="/" className="inline-block">
              <MedgharLogo theme="light" />
            </Link>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
              <Store className="h-3.5 w-3.5 text-emerald-600" /> Medical Shop Partner Portal
            </div>
            <h1 className="text-xl font-extrabold text-slate-900">
              {authMode === "login" ? "Shop Partner Login" : "Register Your Medical Shop"}
            </h1>
            <p className="text-xs text-slate-500">
              Confirm &amp; pack incoming medicine orders before Rider pickup.
            </p>
          </div>

          {authError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{authError}</span>
            </div>
          )}

          {authMode === "login" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Registered Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Shop Secret Passcode *
                </label>
                <input
                  type="password"
                  required
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Enter your 4+ digit passcode"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
              >
                {authLoading ? "Logging in..." : "Login to Shop Dashboard"}
              </button>
              <div className="pt-2 text-center border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("register");
                    setAuthError(null);
                  }}
                  className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                >
                  New Medical Shop? Register Here →
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Medical Shop / Pharmacy Name *
                </label>
                <input
                  type="text"
                  required
                  value={shopNameInput}
                  onChange={(e) => setShopNameInput(e.target.value)}
                  placeholder="e.g. Maa Tara Medical Hall"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Owner Name *</label>
                  <input
                    type="text"
                    required
                    value={ownerNameInput}
                    onChange={(e) => setOwnerNameInput(e.target.value)}
                    placeholder="Owner full name"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="10-digit number"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Shop Address (Siliguri)</label>
                <input
                  type="text"
                  value={addressInput}
                  onChange={(e) => setAddressInput(e.target.value)}
                  placeholder="e.g. Sevoke Road, Siliguri"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Drug License No.</label>
                  <input
                    type="text"
                    value={licenseInput}
                    onChange={(e) => setLicenseInput(e.target.value)}
                    placeholder="Optional"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Create Passcode *</label>
                  <input
                    type="password"
                    required
                    minLength={4}
                    value={passcodeInput}
                    onChange={(e) => setPasscodeInput(e.target.value)}
                    placeholder="4+ digits"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
              >
                {authLoading ? "Registering..." : "Register Shop & Open Dashboard"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  setAuthError(null);
                }}
                className="w-full text-center text-xs font-semibold text-slate-500 hover:text-slate-700 cursor-pointer"
              >
                ← Back to Shop Login
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const pendingOrders = orders.filter((o) => o.status === "Order Placed");
  const confirmedOrders = orders.filter((o) =>
    ["Packed", "Order Confirmed", "Preparing Order", "Out for Delivery", "Delivered"].includes(o.status)
  );

  const visibleOrders = (
    filterTab === "pending" ? pendingOrders : filterTab === "confirmed" ? confirmedOrders : orders
  ).filter((o) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (o.orderId || "").toLowerCase().includes(q) ||
      (o.customerName || "").toLowerCase().includes(q) ||
      (o.locality || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-[#F6FAF9] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-emerald-100 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <Link href="/">
              <MedgharLogo theme="light" />
            </Link>
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
              <Store className="h-3.5 w-3.5 text-emerald-600" /> {shop?.shopName || "Shop Partner"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSoundEnabled((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                soundEnabled ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-slate-50 text-slate-500"
              }`}
            >
              <Bell className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Alerts {soundEnabled ? "ON" : "OFF"}</span>
            </button>
            <button
              type="button"
              onClick={loadShopOrders}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:text-slate-900 cursor-pointer"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 space-y-6">
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4">
            <span className="text-xs font-semibold text-amber-800">New Orders (Confirm Needed)</span>
            <p className="mt-1 text-2xl font-black text-amber-950">{pendingOrders.length}</p>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
            <span className="text-xs font-semibold text-emerald-800">Confirmed &amp; Packed</span>
            <p className="mt-1 text-2xl font-black text-emerald-950">{confirmedOrders.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <span className="text-xs font-semibold text-slate-600">Total Orders</span>
            <p className="mt-1 text-2xl font-black text-slate-900">{orders.length}</p>
          </div>
        </section>

        {actionError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
            {actionError}
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFilterTab("pending")}
              className={`rounded-full px-4 py-1.5 text-xs font-bold cursor-pointer ${
                filterTab === "pending" ? "bg-amber-600 text-white" : "bg-white border border-slate-200 text-slate-700"
              }`}
            >
              Pending Confirm ({pendingOrders.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterTab("confirmed")}
              className={`rounded-full px-4 py-1.5 text-xs font-bold cursor-pointer ${
                filterTab === "confirmed" ? "bg-emerald-600 text-white" : "bg-white border border-slate-200 text-slate-700"
              }`}
            >
              Confirmed ({confirmedOrders.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterTab("all")}
              className={`rounded-full px-4 py-1.5 text-xs font-bold cursor-pointer ${
                filterTab === "all" ? "bg-slate-900 text-white" : "bg-white border border-slate-200 text-slate-700"
              }`}
            >
              All ({orders.length})
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Order ID or Area..."
              className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs font-medium focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        {visibleOrders.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center space-y-2">
            <Store className="mx-auto h-10 w-10 text-slate-300" />
            <p className="text-sm font-bold text-slate-800">No orders in this tab</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {visibleOrders.map((order, idx) => {
              const isNew = order.status === "Order Placed";
              return (
                <article
                  key={order.orderId || `shop-order-${idx}`}
                  className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <span className="text-base font-black text-slate-900">#{order.orderId}</span>
                      <p className="text-[11px] text-slate-500">
                        {order.customerName} • {order.locality || "Siliguri"}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        isNew ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1.5">
                    <span className="text-[10px] font-bold uppercase text-slate-500">
                      Medicines to Pack ({order.items.length + (order.customMedicines?.length || 0)})
                    </span>
                    <ul className="text-xs space-y-1 text-slate-700">
                      {order.items.map((it) => (
                        <li key={it.id} className="flex justify-between">
                          <span>
                            • <strong className="text-slate-900">{it.name}</strong> × {it.quantity}
                          </span>
                          <span className="font-mono text-slate-500">₹{it.price * it.quantity}</span>
                        </li>
                      ))}
                      {order.customMedicines?.map((c, i) => (
                        <li key={i} className="flex justify-between text-emerald-700">
                          <span>• <strong>{c.name}</strong> × {c.quantity}</span>
                          <span>Custom</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span className="flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5 text-emerald-600" /> {order.customerPhone}
                    </span>
                    <span className="font-extrabold text-slate-900">Total: ₹{order.totalAmount}</span>
                  </div>

                  {(order.assignedRiderName || order.assignedRiderPhone) ? (
                    <div className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 flex items-center justify-between text-xs text-sky-900">
                      <span className="font-bold">
                        Rider: {order.assignedRiderName || "Assigned"}
                      </span>
                      {order.assignedRiderPhone && (
                        <a
                          href={`tel:${order.assignedRiderPhone}`}
                          className="inline-flex items-center gap-1 font-extrabold text-sky-700 hover:underline"
                        >
                          <Phone className="h-3 w-3" /> {order.assignedRiderPhone}
                        </a>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 flex items-center justify-between text-xs text-slate-500">
                      <span className="font-semibold">Rider: Waiting for pickup</span>
                      <span>Not assigned yet</span>
                    </div>
                  )}

                  {isNew ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={confirmingId === order.orderId}
                        onClick={() => handleConfirmOrder(order.orderId, "confirm")}
                        className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 py-2.5 px-3 text-xs font-bold text-white cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <PackageCheck className="h-4 w-4 shrink-0" />
                        <span>{confirmingId === order.orderId ? "Updating..." : "Confirm & Pack"}</span>
                      </button>
                      <button
                        type="button"
                        disabled={confirmingId === order.orderId}
                        onClick={() => handleConfirmOrder(order.orderId, "cancel")}
                        className="w-full rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 py-2.5 px-3 text-xs font-bold text-white cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                        <span>{confirmingId === order.orderId ? "Updating..." : "Cancel (No Stock)"}</span>
                      </button>
                    </div>
                  ) : order.status === "Cancelled" || order.status === "Rejected" ? (
                    <div className="w-full rounded-xl bg-rose-50 border border-rose-200 py-2 text-xs font-bold text-rose-700 flex items-center justify-center gap-1.5">
                      <AlertTriangle className="h-4 w-4 text-rose-600" /> Order {order.status}
                    </div>
                  ) : (
                    <div className="w-full rounded-xl bg-emerald-50 border border-emerald-200 py-2 text-xs font-bold text-emerald-800 flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Confirmed &amp; Ready for Rider
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
