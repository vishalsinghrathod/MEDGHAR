"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BellRing,
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  RefreshCw,
  Truck,
} from "lucide-react";
import { MedgharLogo } from "@/components/MedgharLogo";
import { NotificationSettingsPanel } from "@/components/NotificationSettingsPanel";
import { OrderRecord } from "@/types/medicine";

const STATUS_OPTIONS: OrderRecord["status"][] = [
  "Confirmed — Preparing 1-Day Dispatch",
  "Out for Local Delivery",
  "Delivered",
];

type StatusFilter = "All" | OrderRecord["status"];

export default function OwnerOrdersPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [expandedPreviewId, setExpandedPreviewId] = useState<string | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      const data = await res.json();
      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    async function loadInitialOrders() {
      try {
        const res = await fetch("/api/orders", { cache: "no-store" });
        const data = await res.json();
        if (!cancelled) {
          setOrders(Array.isArray(data.orders) ? data.orders : []);
        }
      } catch {
        if (!cancelled) {
          setOrders([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    loadInitialOrders();
    return () => {
      cancelled = true;
    };
  }, []);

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

  const filteredOrders =
    statusFilter === "All" ? orders : orders.filter((o) => o.status === statusFilter);

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#060d0b] text-slate-100">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#08120F]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2.5 px-3.5 sm:px-6 py-3 min-w-0">
          <div className="flex items-center gap-3">
            <Link href="/">
              <MedgharLogo size="sm" />
            </Link>
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3 py-1 text-xs font-bold text-emerald-300">
              <BellRing className="h-3.5 w-3.5" /> Owner Order &amp; Alert Desk
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25"
            >
              Full Admin Panel →
            </Link>
            <button
              type="button"
              onClick={fetchOrders}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Storefront
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-3.5 sm:px-6 py-6 sm:py-8 space-y-6 min-w-0">
        {/* Configuration Info Card */}
        <div className="rounded-2xl border border-emerald-500/20 bg-gradient-to-r from-[#0B221C] to-[#0D1916] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-base sm:text-lg font-extrabold text-white">
              Siliguri Incoming Orders &amp; WhatsApp / Email Alert Logs
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Every placed order across Siliguri generates an itemized medicine list, customer
              address, and GPS pin and dispatches alerts to your <strong className="text-white">WhatsApp</strong> &amp;{" "}
              <strong className="text-white">Email</strong>.
            </p>
          </div>
          <div className="shrink-0 rounded-xl bg-[#081210] border border-emerald-400/25 px-5 py-2.5 text-center self-start sm:self-center">
            <p className="text-xl font-extrabold text-emerald-400 tabular-nums">{orders.length}</p>
            <p className="text-[11px] font-semibold text-slate-400">Total Orders</p>
          </div>
        </div>

        {/* Interactive Automatic WhatsApp & Email Setup Panel */}
        <NotificationSettingsPanel />

        {/* Status Filter Pills */}
        <div className="no-scrollbar flex w-full min-w-0 items-center gap-2 overflow-x-auto pb-1">
          {(["All", ...STATUS_OPTIONS] as StatusFilter[]).map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? "bg-emerald-500 text-slate-950 font-bold shadow-xs"
                    : "border border-white/10 bg-[#0D1916] text-slate-300 hover:border-emerald-400/40"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Orders List */}
        {loading ? (
          <div className="rounded-2xl border border-white/10 bg-[#0D1916] p-12 text-center text-sm text-slate-400">
            Loading orders...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#0D1916] p-10 sm:p-12 text-center space-y-3">
            <Package className="mx-auto h-10 w-10 text-slate-600" />
            <h2 className="text-base font-bold text-white">
              {orders.length === 0 ? "No orders placed yet" : "No orders match this status"}
            </h2>
            <p className="text-sm text-slate-400">
              {orders.length === 0
                ? "Add medicines to the cart on the storefront and place an order to see live WhatsApp and Email alerts here."
                : "Try selecting another delivery status filter."}
            </p>
            {orders.length === 0 && (
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950"
              >
                Go to MEDGHAR Store
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order, idx) => {
              const isExpanded = expandedPreviewId === order.orderId;
              return (
                <div
                  key={order.orderId}
                  style={{ animationDelay: `${Math.min(idx * 55, 250)}ms` }}
                  className="animate-fade-up rounded-2xl border border-white/10 bg-[#0D1916] p-4 sm:p-5 space-y-4 transition hover:border-emerald-400/35"
                >
                  {/* Top Order Header */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-extrabold text-white">
                          {order.orderId}
                        </span>
                        <span className="rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                          {order.deliverySlot}
                        </span>
                        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
                          {order.paymentMethod}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        Placed {new Date(order.createdAt).toLocaleString("en-IN")}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 w-full md:w-auto">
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
                        className="w-full md:w-auto rounded-xl border border-white/15 bg-[#081210] px-3 py-2 text-xs font-bold text-white focus:border-emerald-400 focus:outline-none cursor-pointer"
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt} className="bg-[#0D1916]">
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    {/* Medicine List */}
                    <div className="lg:col-span-6 min-w-0 space-y-2.5">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Medicine List ({order.items.length + (order.customMedicines?.length || 0)})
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

                        <div className="border-t border-white/10 pt-2 flex justify-between text-xs font-extrabold text-white">
                          <span>
                            Total Payable (Delivery:{" "}
                            {order.deliveryFee === 0 ? "FREE" : `₹${order.deliveryFee}`})
                          </span>
                          <span className="text-emerald-400 tabular-nums">
                            {order.totalAmount > 0 ? `₹${order.totalAmount}` : "TBD"}
                          </span>
                        </div>
                      </div>

                      {/* Customer Address */}
                      <div className="rounded-xl border border-white/10 bg-[#081210] p-3 text-xs text-slate-300 space-y-1.5">
                        <p className="font-bold text-white">
                          {order.customerName} • {order.customerPhone}
                        </p>
                        {order.customerEmail && (
                          <p className="text-slate-400 break-all">Email: {order.customerEmail}</p>
                        )}
                        <p className="flex items-start gap-1.5 text-slate-300">
                          <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5 text-emerald-400" />
                          <span>
                            {order.addressLine}
                            {order.landmark ? ` (Near ${order.landmark})` : ""}, {order.locality} —{" "}
                            {order.pincode}
                          </span>
                        </p>
                        {order.location?.googleMapsUrl && (
                          <a
                            href={order.location.googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-1.5 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/25"
                          >
                            Open Customer GPS Pin in Google Maps{" "}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                        {order.prescriptionNote && (
                          <p className="text-amber-300 font-medium">
                            Note: {order.prescriptionNote}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Notification Channel Logs */}
                    <div className="lg:col-span-6 min-w-0 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          WhatsApp &amp; Email Dispatch Status
                        </p>
                        {order.notifications.whatsapp.messagePreview && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedPreviewId(isExpanded ? null : order.orderId)
                            }
                            className="text-[11px] font-bold text-emerald-400 hover:underline cursor-pointer"
                          >
                            {isExpanded ? "Hide Message Slip" : "View Message Slip"}
                          </button>
                        )}
                      </div>

                      <div className="rounded-xl border border-white/10 bg-[#081210] p-3.5 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                            <MessageCircle className="h-4 w-4 text-emerald-400" />
                            WhatsApp ({order.notifications.whatsapp.provider})
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {order.notifications.whatsapp.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">
                          {order.notifications.whatsapp.detail}
                        </p>
                        {order.notifications.whatsapp.whatsappUrl && (
                          <a
                            href={order.notifications.whatsapp.whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-[#1fb857]"
                          >
                            Open WhatsApp Alert <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>

                      <div className="rounded-xl border border-white/10 bg-[#081210] p-3.5 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                            <Mail className="h-4 w-4 text-emerald-400" />
                            Email ({order.notifications.email.provider})
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {order.notifications.email.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 break-all">
                          Recipient: {order.notifications.email.recipient}
                        </p>
                        <p className="text-xs text-slate-400">
                          {order.notifications.email.detail}
                        </p>
                      </div>

                      {isExpanded && order.notifications.whatsapp.messagePreview && (
                        <pre className="max-w-full rounded-xl border border-emerald-500/20 bg-black/50 p-3.5 text-[11px] text-emerald-200 whitespace-pre-wrap break-words overflow-x-auto leading-relaxed">
                          {order.notifications.whatsapp.messagePreview}
                        </pre>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
