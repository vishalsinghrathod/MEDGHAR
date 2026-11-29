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
    <div className="min-h-screen w-full overflow-x-clip bg-[#f4f8f7]">
      <header className="sticky top-0 z-20 border-b border-teal-950/10 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2.5 px-3.5 sm:px-6 py-3 min-w-0">
          <div className="flex items-center gap-3">
            <Link href="/">
              <MedgharLogo size="sm" />
            </Link>
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-[#0B6E58]">
              <BellRing className="h-3.5 w-3.5" /> Owner Order &amp; Alert Desk
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-[#0B6E58] hover:bg-emerald-100"
            >
              Full Admin Panel →
            </Link>
            <button
              type="button"
              onClick={fetchOrders}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0B6E58] to-[#065F46] px-3.5 py-2 text-xs font-bold text-white hover:from-[#085846] hover:to-[#064E3B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Storefront
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-3.5 sm:px-6 py-6 sm:py-8 space-y-6 min-w-0">
        {/* Configuration Info Card */}
        <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-r from-emerald-50/90 to-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
          <div className="space-y-1">
            <h1 className="text-base sm:text-lg font-extrabold text-slate-900">
              Siliguri Incoming Orders &amp; WhatsApp / Email Alert Logs
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Every placed order across Siliguri generates an itemized medicine list, customer
              address, and GPS pin and dispatches alerts to your <strong>WhatsApp</strong> &amp;{" "}
              <strong>Email</strong>. Copy{" "}
              <code className="rounded bg-white px-1.5 py-0.5 text-xs border border-emerald-200">
                .env.example
              </code>{" "}
              to{" "}
              <code className="rounded bg-white px-1.5 py-0.5 text-xs border border-emerald-200">
                .env.local
              </code>{" "}
              for automatic background delivery.
            </p>
          </div>
          <div className="shrink-0 rounded-xl bg-white border border-emerald-200 px-5 py-2.5 text-center self-start sm:self-center">
            <p className="text-xl font-extrabold text-[#0B6E58] tabular-nums">{orders.length}</p>
            <p className="text-[11px] font-semibold text-slate-500">Total Orders</p>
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
                    ? "bg-[#0B6E58] text-white shadow-xs"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-emerald-300"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Orders List */}
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            Loading orders...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 sm:p-12 text-center space-y-3">
            <Package className="mx-auto h-10 w-10 text-slate-300" />
            <h2 className="text-base font-bold text-slate-900">
              {orders.length === 0 ? "No orders placed yet" : "No orders match this status"}
            </h2>
            <p className="text-sm text-slate-500">
              {orders.length === 0
                ? "Add medicines to the cart on the storefront and place an order to see live WhatsApp and Email alerts here."
                : "Try selecting another delivery status filter."}
            </p>
            {orders.length === 0 && (
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0B6E58] px-4 py-2.5 text-xs font-bold text-white"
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
                  className="animate-fade-up rounded-2xl border border-teal-950/10 bg-white p-4 sm:p-5 shadow-2xs space-y-4 transition hover:shadow-md"
                >
                  {/* Top Order Header */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-extrabold text-slate-900">
                          {order.orderId}
                        </span>
                        <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-[#0B6E58]">
                          {order.deliverySlot}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                          {order.paymentMethod}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Placed {new Date(order.createdAt).toLocaleString("en-IN")}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 w-full md:w-auto">
                      <Truck className="h-4 w-4 shrink-0 text-[#0B6E58]" />
                      <select
                        value={order.status}
                        disabled={updatingId === order.orderId}
                        onChange={(e) =>
                          handleStatusChange(
                            order.orderId,
                            e.target.value as OrderRecord["status"]
                          )
                        }
                        className="w-full md:w-auto rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 focus:border-[#0B6E58] focus:outline-none cursor-pointer"
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    {/* Medicine List */}
                    <div className="lg:col-span-6 min-w-0 space-y-2.5">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Medicine List ({order.items.length + (order.customMedicines?.length || 0)})
                      </p>
                      <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 space-y-2">
                        {order.items.map((item) => (
                          <div key={item.id} className="flex justify-between gap-2 text-xs">
                            <span className="text-slate-800">
                              <strong>{item.name}</strong>{" "}
                              <span className="text-slate-500">({item.packSize})</span> ×{" "}
                              <strong>{item.quantity}</strong>
                              {item.rxRequired && (
                                <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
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
                            <p className="text-[11px] font-bold text-[#0B6E58]">
                              Requested Unlisted Medicines:
                            </p>
                            {order.customMedicines.map((c, idx) => (
                              <div key={idx} className="text-xs text-slate-800">
                                • <strong>{c.name}</strong> × {c.quantity}
                                {c.note ? ` (${c.note})` : ""}
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="border-t border-slate-200 pt-2 flex justify-between text-xs font-extrabold text-slate-900">
                          <span>
                            Total Payable (Delivery:{" "}
                            {order.deliveryFee === 0 ? "FREE" : `₹${order.deliveryFee}`})
                          </span>
                          <span className="text-[#0B6E58] tabular-nums">
                            {order.totalAmount > 0 ? `₹${order.totalAmount}` : "TBD"}
                          </span>
                        </div>
                      </div>

                      {/* Customer Address */}
                      <div className="rounded-xl border border-slate-200/80 p-3 text-xs text-slate-700 space-y-1.5">
                        <p className="font-bold text-slate-900">
                          {order.customerName} • {order.customerPhone}
                        </p>
                        {order.customerEmail && (
                          <p className="text-slate-500 break-all">Email: {order.customerEmail}</p>
                        )}
                        <p className="flex items-start gap-1.5 text-slate-600">
                          <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#0B6E58]" />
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
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-[11px] font-bold text-[#0B6E58] hover:bg-emerald-100"
                          >
                            Open Customer GPS Pin in Google Maps{" "}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                        {order.prescriptionNote && (
                          <p className="text-amber-800 font-medium">
                            Note: {order.prescriptionNote}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Notification Channel Logs */}
                    <div className="lg:col-span-6 min-w-0 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          WhatsApp &amp; Email Dispatch Status
                        </p>
                        {order.notifications.whatsapp.messagePreview && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedPreviewId(isExpanded ? null : order.orderId)
                            }
                            className="text-[11px] font-bold text-[#0B6E58] hover:underline cursor-pointer"
                          >
                            {isExpanded ? "Hide Message Slip" : "View Message Slip"}
                          </button>
                        )}
                      </div>

                      <div className="rounded-xl border border-slate-200 p-3.5 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                            <MessageCircle className="h-4 w-4 text-emerald-600" />
                            WhatsApp ({order.notifications.whatsapp.provider})
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0B6E58]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {order.notifications.whatsapp.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">
                          {order.notifications.whatsapp.detail}
                        </p>
                        {order.notifications.whatsapp.whatsappUrl && (
                          <a
                            href={order.notifications.whatsapp.whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1fb857]"
                          >
                            Open WhatsApp Alert <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>

                      <div className="rounded-xl border border-slate-200 p-3.5 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                            <Mail className="h-4 w-4 text-[#0B6E58]" />
                            Email ({order.notifications.email.provider})
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0B6E58]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {order.notifications.email.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 break-all">
                          Recipient: {order.notifications.email.recipient}
                        </p>
                        <p className="text-xs text-slate-500">
                          {order.notifications.email.detail}
                        </p>
                      </div>

                      {isExpanded && order.notifications.whatsapp.messagePreview && (
                        <pre className="max-w-full rounded-xl border border-slate-200 bg-slate-900 p-3.5 text-[11px] text-emerald-100 whitespace-pre-wrap break-words overflow-x-auto leading-relaxed">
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
