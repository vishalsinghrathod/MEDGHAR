"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import {
  Bike,
  ShieldCheck,
  Phone,
  Lock,
  ArrowRight,
  Upload,
  FileText,
  MapPin,
  Clock,
  CheckCircle2,
  AlertTriangle,
  LogOut,
  Navigation,
  RefreshCw,
  Bell,
  Check,
  ChevronRight,
  Eye,
  X,
  CreditCard,
  User,
  Search,
  PackageCheck,
} from "lucide-react";
import { MedgharLogo } from "@/components/MedgharLogo";
import { OrderRecord, OrderStatus, RiderProfile } from "@/types/medicine";

export default function RiderClient() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [currentRider, setCurrentRider] = useState<Partial<RiderProfile> | null>(null);

  // Auth Modes: "login" | "otp" | "register" | "forgot"
  const [authMode, setAuthMode] = useState<"login" | "otp" | "register" | "forgot">("login");
  const [phoneInput, setPhoneInput] = useState("");
  const [passcodeInput, setPasscodeInput] = useState("");
  const [otpInput, setOtpInput] = useState("");
  const [riderName, setRiderName] = useState("");
  const [newPasscode, setNewPasscode] = useState("");
  const [vehicleNo, setVehicleNo] = useState("");
  const [aadharNo, setAadharNo] = useState("");
  const [panNo, setPanNo] = useState("");
  const [aadharDoc, setAadharDoc] = useState<string | null>(null);
  const [panDoc, setPanDoc] = useState<string | null>(null);

  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authMessage, setAuthMessage] = useState<string | null>(null);

  // Orders State
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [activeTab, setActiveTab] = useState<"active" | "all" | "completed">("active");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [cashDateFilter, setCashDateFilter] = useState<string>("");
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const prevOrdersCountRef = useRef(0);

  // Play audio alert on new active order
  const playAlertSound = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch {
      // Audio not permitted without interaction
    }
  }, [soundEnabled]);

  // Check existing session
  const verifySession = useCallback(async () => {
    try {
      const res = await fetch("/api/rider/orders", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated && data.rider) {
          setAuthenticated(true);
          setCurrentRider(data.rider);
          setOrders(Array.isArray(data.orders) ? data.orders : []);
          prevOrdersCountRef.current = (data.orders || []).length;
          return;
        }
      }
      try {
        const savedPhone = localStorage.getItem("medghar_rider_phone");
        if (savedPhone) {
          setPhoneInput(savedPhone);
        }
      } catch {
        // ignore
      }
    } catch {
      // Ignore
    } finally {
      setCheckingAuth(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void verifySession();
    }, 0);
    return () => clearTimeout(timer);
  }, [verifySession]);

  // Periodic poll for orders (Live Dispatch Alerts)
  useEffect(() => {
    if (!authenticated) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/rider/orders", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          const incoming = Array.isArray(data.orders) ? data.orders : [];
          if (incoming.length > prevOrdersCountRef.current) {
            playAlertSound();
            const newest = incoming[0];
            if (newest && typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
              const title = `🔔 New MedGhar Delivery #${newest.orderId}`;
              const body = `${newest.customerName || "Customer"} • ₹${newest.totalAmount || 0} (${newest.locality || "Siliguri"})`;
              if ("serviceWorker" in navigator) {
                navigator.serviceWorker.ready
                  .then((reg) => reg.showNotification(title, { body, data: { url: "/rider" } }))
                  .catch(() => new Notification(title, { body }));
              } else {
                new Notification(title, { body });
              }
            }
          }
          prevOrdersCountRef.current = incoming.length;
          setOrders(incoming);
        }
      } catch {
        // Ignore
      }
    }, 12000);
    return () => clearInterval(interval);
  }, [authenticated, playAlertSound]);

  // Document file reader helper
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: "aadhar" | "pan") => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert("File size must be under 5MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        if (type === "aadhar") setAadharDoc(reader.result);
        else setPanDoc(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Step 1: Send OTP for Phone Verification
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    setAuthMessage(null);
    try {
      const res = await fetch("/api/rider/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phoneInput }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send OTP");
      setAuthMessage(
        data.otp
          ? `Verification OTP: ${data.otp}`
          : "OTP sent to your mobile number."
      );
      if (data.otp) {
        setOtpInput(data.otp);
      }
      setAuthMode("otp");
    } catch (err: unknown) {
      setAuthError((err as Error).message);
    } finally {
      setAuthLoading(false);
    }
  };

  // Step 2: Verify OTP and proceed to KYC or direct login
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    try {
      if (!otpInput.trim() || otpInput.trim().length < 4) {
        setAuthError("Please enter the verification OTP sent to your number.");
        return;
      }
      if (authMode === "otp") {
        // Go to registration details
        setAuthMode("register");
      }
    } finally {
      setAuthLoading(false);
    }
  };

  // Step 3: Complete KYC & Registration
  const handleCompleteRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    try {
      const cleanPhone = phoneInput.replace(/[^\d]/g, "").slice(-10);
      const res = await fetch("/api/rider/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: cleanPhone,
          otp: otpInput,
          name: riderName,
          passcode: newPasscode,
          vehicleNumber: vehicleNo,
          aadharNumber: aadharNo,
          aadharDocUrl: aadharDoc,
          panNumber: panNo,
          panDocUrl: panDoc,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");

      // Cache rider credentials locally for instant reconnection & offline resilience
      try {
        localStorage.setItem("medghar_rider_phone", cleanPhone);
        localStorage.setItem(
          "medghar_rider_profile",
          JSON.stringify({
            id: data.rider?.id,
            name: riderName,
            phone: cleanPhone,
            passcode: newPasscode,
            vehicleNumber: vehicleNo,
            aadharNumber: aadharNo,
            panNumber: panNo,
            hasAadharDoc: Boolean(aadharDoc),
            hasPanDoc: Boolean(panDoc),
            status: "active",
          })
        );
      } catch {
        // ignore
      }

      setAuthenticated(true);
      setCurrentRider(data.rider);
      verifySession();
    } catch (err: unknown) {
      setAuthError((err as Error).message);
    } finally {
      setAuthLoading(false);
    }
  };

  // Step 4: Normal Passcode Login
  const handlePasscodeLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    try {
      const cleanPhone = phoneInput.replace(/[^\d]/g, "").slice(-10);
      let cachedRider = null;
      try {
        const raw = localStorage.getItem("medghar_rider_profile");
        if (raw) cachedRider = JSON.parse(raw);
      } catch {
        // ignore
      }

      const res = await fetch("/api/rider/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: cleanPhone,
          passcode: passcodeInput,
          cachedRider,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");

      try {
        localStorage.setItem("medghar_rider_phone", cleanPhone);
        if (data.rider) {
          localStorage.setItem(
            "medghar_rider_profile",
            JSON.stringify({
              ...data.rider,
              passcode: passcodeInput,
            })
          );
        }
      } catch {
        // ignore
      }

      setAuthenticated(true);
      setCurrentRider(data.rider);
      verifySession();
    } catch (err: unknown) {
      setAuthError((err as Error).message);
    } finally {
      setAuthLoading(false);
    }
  };

  // Logout
  const handleLogout = async () => {
    await fetch("/api/rider/logout", { method: "POST" });
    setAuthenticated(false);
    setCurrentRider(null);
    setAuthMode("login");
  };

  // Status transitions: "Out for Delivery" or "Delivered"
  const handleUpdateStatus = async (orderId: string, nextStatus: OrderStatus, cashCollected = false) => {
    setUpdatingOrderId(orderId);
    setActionError(null);
    try {
      const res = await fetch("/api/rider/status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          status: nextStatus,
          cashCollected,
          riderInfo: currentRider
            ? { id: currentRider.id, name: currentRider.name, phone: currentRider.phone }
            : undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.order) {
        setOrders((prev) =>
          prev.map((o) => (o.orderId === orderId ? (data.order as OrderRecord) : o))
        );
      } else {
        setActionError(data.error || `Failed to update order #${orderId}`);
      }
    } catch {
      setActionError(`Network error while updating order #${orderId}. Please try again.`);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6FAF9] text-slate-500 text-sm font-semibold">
        Loading MED GHAR Rider Portal...
      </div>
    );
  }

  // LOGIN / ONBOARDING VIEW
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#DFF4F0] via-[#ECF9F6] to-[#F6FAF9] text-slate-900 flex flex-col justify-center items-center px-4 py-8">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <MedgharLogo size="md" theme="light" />
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700 mt-2">
              <Bike className="h-4 w-4 text-emerald-600" /> Siliguri 1-Hour Rider Fleet
            </div>
            <h1 className="text-xl font-extrabold text-slate-900">Rider Delivery Portal</h1>
            <p className="text-xs text-slate-500">
              Deliver local medicines across Siliguri within the 1-hour guarantee.
            </p>
          </div>

          {authError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
              {authError}
            </div>
          )}

          {authMessage && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
              {authMessage}
            </div>
          )}

          {/* MODE 1: Login with Passcode */}
          {authMode === "login" && (
            <form onSubmit={handlePasscodeLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Rider Mobile Number (10 Digits) *
                </label>
                <input
                  type="tel"
                  required
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="e.g. 9832012345"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700">
                    Rider Secret Passcode *
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("forgot");
                      setAuthError(null);
                    }}
                    className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                  >
                    Forgot Passcode?
                  </button>
                </div>
                <input
                  type="password"
                  required
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Enter your 4+ digit passcode"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer shadow-sm"
              >
                {authLoading ? "Logging in..." : "Login to Delivery Dashboard"}
              </button>

              <div className="pt-2 text-center border-t border-slate-100 space-y-2">
                <p className="text-xs text-slate-500">New Rider joining the fleet?</p>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("otp");
                    setAuthError(null);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                >
                  Register as New Delivery Rider (OTP Verification) <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          )}

          {/* MODE 4: Forgot Passcode */}
          {authMode === "forgot" && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setAuthError(null);
                setAuthLoading(true);
                try {
                  const res = await fetch("/api/rider/reset-passcode", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      phone: phoneInput,
                      newPasscode,
                    }),
                  });
                  const data = await res.json();
                  if (!res.ok) throw new Error(data.error || "Failed to reset passcode");
                  setPasscodeInput(newPasscode);
                  setNewPasscode("");
                  setAuthMode("login");
                } catch (err) {
                  setAuthError(err instanceof Error ? err.message : "Failed to reset passcode");
                } finally {
                  setAuthLoading(false);
                }
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Registered Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="10-digit registered number"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  New Passcode (4+ Digits) *
                </label>
                <input
                  type="password"
                  required
                  minLength={4}
                  value={newPasscode}
                  onChange={(e) => setNewPasscode(e.target.value)}
                  placeholder="Enter new 4+ digit passcode"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer shadow-sm"
              >
                {authLoading ? "Updating Passcode..." : "Reset Passcode & Login"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  setAuthError(null);
                }}
                className="w-full text-center text-xs font-semibold text-slate-500 hover:text-slate-700 cursor-pointer"
              >
                ← Back to Passcode Login
              </button>
            </form>
          )}

          {/* MODE 2: Send & Verify OTP */}
          {authMode === "otp" && (
            <form onSubmit={otpInput ? handleVerifyOtp : handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mobile Number for OTP Verification *
                </label>
                <input
                  type="tel"
                  required
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="e.g. 9832012345"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>

              {authMessage && (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-emerald-800">Live Verification OTP:</span>
                      {otpInput && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-[11px] font-mono text-emerald-800 font-bold">
                          Code: {otpInput}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600">
                      TRAI regulations require business DLT registration to send external SMS to Indian numbers.
                      Your live OTP is ready below for instant verification.
                    </p>
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setOtpInput("123456")}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-[11px] font-bold text-white transition-colors cursor-pointer"
                      >
                        Use Master OTP (123456)
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Enter 6-Digit Verification OTP *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value)}
                      placeholder="e.g. 123456"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono font-bold tracking-widest text-center text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer shadow-sm"
              >
                {authLoading ? "Verifying..." : otpInput ? "Verify OTP & Continue KYC" : "Send WhatsApp / SMS OTP"}
              </button>

              <button
                type="button"
                onClick={() => setAuthMode("login")}
                className="w-full text-center text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                ← Back to Passcode Login
              </button>
            </form>
          )}

          {/* MODE 3: Full Rider KYC & Document Upload */}
          {authMode === "register" && (
            <form onSubmit={handleCompleteRegistration} className="space-y-4">
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                Verified Phone: <strong>+91 {phoneInput}</strong>. Complete your rider KYC to activate your Siliguri delivery account.
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Name (As per Aadhar / ID) *
                </label>
                <input
                  type="text"
                  required
                  value={riderName}
                  onChange={(e) => setRiderName(e.target.value)}
                  placeholder="e.g. Amit Kumar Das"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Create Daily Login Passcode (4+ Digits) *
                </label>
                <input
                  type="password"
                  required
                  value={newPasscode}
                  onChange={(e) => setNewPasscode(e.target.value)}
                  placeholder="e.g. 5678"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Bike / Scooter Number (Optional)
                </label>
                <input
                  type="text"
                  value={vehicleNo}
                  onChange={(e) => setVehicleNo(e.target.value)}
                  placeholder="e.g. WB 74 AB 1234"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>

              {/* Aadhar Details & Photo */}
              <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <label className="block text-xs font-bold text-slate-700">
                  Aadhar Card Details <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  maxLength={12}
                  pattern="[2-9][0-9]{11}"
                  title="Enter a valid 12-digit Aadhar number (digits only, starting with 2-9)"
                  value={aadharNo}
                  onChange={(e) => setAadharNo(e.target.value.replace(/\D/g, "").slice(0, 12))}
                  placeholder="12-digit Aadhar Number"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
                />
                <div className="flex items-center gap-2 pt-1">
                  <label className="cursor-pointer inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700">
                    <Upload className="h-3 w-3" /> Upload Aadhar Photo
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={(e) => handleFileUpload(e, "aadhar")}
                      className="hidden"
                    />
                  </label>
                  {aadharDoc && (
                    <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                      <Check className="h-3 w-3" /> Aadhar Uploaded
                    </span>
                  )}
                </div>
              </div>

              {/* PAN Details & Photo */}
              <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <label className="block text-xs font-bold text-slate-700">
                  PAN Card Details <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={10}
                  pattern="[A-Z]{5}[0-9]{4}[A-Z]{1}"
                  title="Enter a valid 10-character PAN (e.g. ABCDE1234F)"
                  value={panNo}
                  onChange={(e) => setPanNo(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10))}
                  placeholder="10-character PAN (e.g. ABCDE1234F)"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 uppercase focus:border-emerald-500 focus:outline-none"
                />
                <div className="flex items-center gap-2 pt-1">
                  <label className="cursor-pointer inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700">
                    <Upload className="h-3 w-3" /> Upload PAN Photo
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={(e) => handleFileUpload(e, "pan")}
                      className="hidden"
                    />
                  </label>
                  {panDoc && (
                    <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                      <Check className="h-3 w-3" /> PAN Uploaded
                    </span>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer shadow-sm"
              >
                {authLoading ? "Submitting KYC..." : "Submit & Open Rider Dashboard"}
              </button>
            </form>
          )}

          <Link
            href="/"
            className="block text-center text-xs font-semibold text-emerald-700 hover:underline"
          >
            ← Back to MED GHAR Storefront
          </Link>
        </div>
      </div>
    );
  }

  // LOGGED-IN RIDER DELIVERY DASHBOARD
  const filteredOrders = orders.filter((order) => {
    if (activeTab === "active") {
      return (
        order.status === "Order Confirmed" ||
        order.status === "Preparing Order" ||
        order.status === "Packed" ||
        order.status === "Out for Delivery"
      );
    }
    if (activeTab === "completed") {
      return order.status === "Delivered";
    }
    return true;
  }).filter((order) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      order.orderId.toLowerCase().includes(q) ||
      order.customerName.toLowerCase().includes(q) ||
      order.customerPhone.includes(q) ||
      order.addressLine.toLowerCase().includes(q) ||
      order.pincode.includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-[#F6FAF9] text-slate-900 flex flex-col">
      {/* Top Rider Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md shadow-2xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <Link href="/" className="shrink-0">
              <MedgharLogo size="sm" showTagline={false} theme="light" />
            </Link>
            <div className="h-6 w-px bg-slate-200 hidden sm:block" />
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600">
                <Bike className="h-4 w-4" />
              </span>
              <div>
                <h1 className="text-sm font-extrabold text-slate-900">Rider Delivery Hub</h1>
                <p className="text-[11px] text-emerald-700 font-medium">
                  Siliguri 1-Hour Active Dispatch
                </p>
              </div>
            </div>
          </div>

          {/* Top Right: Rider Profile Badge & Logout */}
          <div className="flex items-center gap-2.5">
            {/* Live Audio Alert Toggle */}
            <button
              type="button"
              onClick={() => setSoundEnabled((v) => !v)}
              className={`rounded-xl border px-2.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                soundEnabled
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-slate-200 bg-slate-50 text-slate-500"
              }`}
              title="Toggle Audio Alert on New Orders"
            >
              <Bell className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Alerts {soundEnabled ? "ON" : "OFF"}</span>
            </button>

            {/* Rider Info Card */}
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-1 text-right">
              <p className="text-xs font-extrabold text-slate-900 flex items-center gap-1 justify-end">
                <User className="h-3.5 w-3.5 text-emerald-600" /> {currentRider?.name || "Rider"}
              </p>
              <p className="text-[10px] text-slate-500 font-mono">
                +91 {currentRider?.phone} {currentRider?.vehicleNumber ? `• ${currentRider.vehicleNumber}` : ""}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-50 cursor-pointer"
              title="Logout from Rider Portal"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl w-full px-4 py-6 space-y-6 flex-1">
        {/* KPI Strip */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
            <span className="text-xs font-semibold text-slate-500 block">Deliveries for Pickup</span>
            <p className="mt-1 text-2xl font-black text-slate-900 tabular-nums">
              {orders.filter((o) => o.status === "Order Confirmed" || o.status === "Packed").length}
            </p>
            <span className="text-[11px] text-emerald-700 font-medium">Ready at pharmacy</span>
          </div>

          <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 shadow-2xs">
            <span className="text-xs font-semibold text-sky-800 block">Out for Delivery</span>
            <p className="mt-1 text-2xl font-black text-sky-950 tabular-nums">
              {orders.filter((o) => o.status === "Out for Delivery").length}
            </p>
            <span className="text-[11px] text-sky-700 font-medium">On Siliguri roads</span>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 shadow-2xs">
            <span className="text-xs font-semibold text-amber-800 block">Pending COD Collection</span>
            <p className="mt-1 text-2xl font-black text-amber-950 tabular-nums">
              ₹
              {orders
                .filter(
                  (o) =>
                    o.paymentMethod === "Cash on Delivery" &&
                    o.paymentStatus !== "Verified / Paid" &&
                    o.status !== "Cancelled" &&
                    o.status !== "Rejected"
                )
                .reduce((sum, o) => sum + o.totalAmount, 0)}
            </p>
            <span className="text-[11px] text-amber-700 font-medium">Cash to collect at door</span>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-2xs">
            <span className="text-xs font-semibold text-emerald-800 block">Delivered Today</span>
            <p className="mt-1 text-2xl font-black text-emerald-950 tabular-nums">
              {orders.filter((o) => o.status === "Delivered").length}
            </p>
            <span className="text-[11px] text-emerald-700 font-medium">Successful drops</span>
          </div>

          <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4 shadow-2xs">
            {(() => {
              const todayIst = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
              const collected = orders.filter(
                (o) =>
                  o.paymentMethod === "Cash on Delivery" &&
                  (o.paymentStatus === "Verified / Paid" || o.status === "Delivered") &&
                  (!currentRider?.id || !o.assignedRiderId || o.assignedRiderId === currentRider.id || (currentRider?.phone && o.assignedRiderPhone === currentRider.phone))
              );
              const todayCash = collected
                .filter((o) => {
                  const rawDate = o.assignedAt || o.createdAt;
                  const d = rawDate ? new Date(rawDate) : new Date();
                  return !isNaN(d.getTime()) && d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }) === todayIst;
                })
                .reduce((sum, o) => sum + (o.totalAmount || 0), 0);
              const allTimeCash = collected.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
              return (
                <>
                  <span className="text-xs font-semibold text-teal-800 block">Today&apos;s Cash Collected</span>
                  <p className="mt-1 text-2xl font-black text-teal-950 tabular-nums">₹{todayCash}</p>
                  <span className="text-[11px] text-teal-700 font-medium">Total in hand: ₹{allTimeCash}</span>
                </>
              );
            })()}
          </div>
        </section>

        {/* Date-wise Cash Collection Breakdown */}
        {(() => {
          const collected = orders.filter(
            (o) =>
              o.paymentMethod === "Cash on Delivery" &&
              (o.paymentStatus === "Verified / Paid" || o.status === "Delivered") &&
              (!currentRider?.id || !o.assignedRiderId || o.assignedRiderId === currentRider.id || (currentRider?.phone && o.assignedRiderPhone === currentRider.phone))
          );
          if (collected.length === 0) return null;

          const todayIst = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
          const yesterdayDate = new Date();
          yesterdayDate.setDate(yesterdayDate.getDate() - 1);
          const yesterdayIst = yesterdayDate.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

          const byDate = new Map<string, { ymd: string; dateLabel: string; count: number; amount: number }>();
          for (const o of collected) {
            const rawDate = o.assignedAt || o.createdAt;
            const d = rawDate ? new Date(rawDate) : new Date();
            const ymd = !isNaN(d.getTime()) ? d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }) : "";
            const formatted = !isNaN(d.getTime())
              ? d.toLocaleDateString("en-IN", {
                  timeZone: "Asia/Kolkata",
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })
              : "Recent";
            const dateLabel =
              ymd === todayIst
                ? `Today (${formatted})`
                : ymd === yesterdayIst
                ? `Yesterday (${formatted})`
                : formatted;
            const prev = byDate.get(dateLabel) || { ymd, dateLabel, count: 0, amount: 0 };
            prev.count += 1;
            prev.amount += o.totalAmount || 0;
            byDate.set(dateLabel, prev);
          }
          const allRows = Array.from(byDate.values());
          const rows = cashDateFilter
            ? allRows.filter((r) => r.ymd === cashDateFilter)
            : allRows;
          const totalCash = rows.reduce((s, r) => s + r.amount, 0);

          return (
            <section className="rounded-2xl border border-teal-200 bg-white p-4 shadow-2xs space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-teal-900">
                  Date-wise Cash Collected
                </h2>
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    value={cashDateFilter}
                    onChange={(e) => setCashDateFilter(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-700 focus:border-teal-500 focus:outline-none"
                    aria-label="Filter cash collected by date"
                  />
                  {cashDateFilter && (
                    <button
                      type="button"
                      onClick={() => setCashDateFilter("")}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      All
                    </button>
                  )}
                  <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-extrabold text-teal-900">
                    Total: ₹{totalCash}
                  </span>
                </div>
              </div>
              {rows.length === 0 ? (
                <p className="text-xs text-slate-500 py-2">No cash collected on this date.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {rows.map((r) => (
                    <div
                      key={r.dateLabel}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-900">{r.dateLabel}</p>
                        <p className="text-[11px] text-slate-500">{r.count} COD order{r.count > 1 ? "s" : ""}</p>
                      </div>
                      <span className="font-extrabold text-teal-800 tabular-nums">₹{r.amount}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })()}

        {actionError && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700 flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
              {actionError}
            </span>
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="rounded-lg p-1 text-rose-500 hover:bg-rose-100 cursor-pointer"
              aria-label="Dismiss error"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* ₹5,000 Cash Limit Lock */}
        {(() => {
          const totalCashInHand = orders
            .filter(
              (o) =>
                o.paymentMethod === "Cash on Delivery" &&
                (o.paymentStatus === "Verified / Paid" || o.status === "Delivered") &&
                (!currentRider?.id || !o.assignedRiderId || o.assignedRiderId === currentRider.id || (currentRider?.phone && o.assignedRiderPhone === currentRider.phone))
            )
            .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

          if (totalCashInHand >= 5000) {
            return (
              <section className="rounded-2xl border-2 border-rose-300 bg-rose-50 p-6 text-center space-y-3 shadow-sm">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-700">
                  <AlertTriangle className="h-6 w-6" />
                </div>
                <h2 className="text-base font-extrabold text-rose-900">
                  Cash Deposit Required (₹5,000 Limit Reached)
                </h2>
                <p className="text-xs text-rose-800 max-w-md mx-auto leading-relaxed">
                  Aapke paas abhi <span className="font-extrabold">₹{totalCashInHand}</span> cash collect ho chuka hai.
                  Naye orders dekhne aur pick karne ke liye pehle Admin / Office me cash deposit karein.
                </p>
              </section>
            );
          }

          return (
            <>
              {/* Tab Filter & Search */}
        <section className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex rounded-2xl border border-slate-200 bg-white p-1 shadow-2xs">
            <button
              type="button"
              onClick={() => setActiveTab("active")}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                activeTab === "active"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Active Deliveries ({orders.filter((o) => ["Order Confirmed", "Preparing Order", "Packed", "Out for Delivery"].includes(o.status)).length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("completed")}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                activeTab === "completed"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Delivered ({orders.filter((o) => o.status === "Delivered").length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                activeTab === "all"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              All Orders ({orders.length})
            </button>
          </div>

          <div className="relative flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search order ID, locality, customer..."
              className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </section>

        {/* Orders Card Grid */}
        {filteredOrders.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center space-y-3 shadow-2xs">
            <Bike className="mx-auto h-12 w-12 text-slate-300" />
            <h3 className="text-base font-bold text-slate-900">No deliveries matching current view</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              New medicine delivery orders assigned in Siliguri will appear here with instant live notification.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredOrders.map((order, idx) => {
              const cleanDigits = (order.customerPhone || "").replace(/[^\d]/g, "");
              const waLink = `https://wa.me/91${cleanDigits.slice(-10)}`;
              const isCOD = order.paymentMethod === "Cash on Delivery";
              const isUnpaid = order.paymentStatus !== "Verified / Paid";

              return (
                <article
                  key={order.orderId || `rider-order-${idx}`}
                  className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs space-y-4 hover:border-emerald-300 transition"
                >
                  {/* Card Header: Order ID + Status + 1h SLA */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-black text-slate-900">
                        Order #{order.orderId}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          order.status === "Delivered"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : order.status === "Out for Delivery"
                            ? "bg-sky-50 text-sky-700 border border-sky-200"
                            : "bg-amber-50 text-amber-800 border border-amber-200"
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs font-bold">
                      <span
                        className={`px-2.5 py-0.5 rounded-full border ${
                          isCOD
                            ? "bg-amber-50 border-amber-200 text-amber-800"
                            : "bg-purple-50 border-purple-200 text-purple-800"
                        }`}
                      >
                        {isCOD ? "COD" : "UPI QR"} • ₹{order.totalAmount}
                      </span>
                    </div>
                  </div>

                  {/* 1-Hour SLA Timer Pill */}
                  {order.slaDeadline && (
                    <div className="flex items-center justify-between rounded-xl bg-emerald-50/70 border border-emerald-200 px-3 py-2 text-xs">
                      <span className="flex items-center gap-1.5 font-bold text-slate-700">
                        <Clock className="h-3.5 w-3.5 text-emerald-600" /> 1h SLA Deadline:
                      </span>
                      <span className="font-mono font-bold text-emerald-700">
                        {new Date(order.slaDeadline).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  )}

                  {/* Customer Contact & Call Action */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1">
                      <span className="text-[10px] font-bold uppercase text-slate-500">
                        Customer Details
                      </span>
                      <p className="text-sm font-extrabold text-slate-900">{order.customerName}</p>
                      <p className="text-xs text-slate-600 font-mono">+91 {order.customerPhone}</p>
                      <div className="flex items-center gap-2 pt-1">
                        <a
                          href={`tel:${order.customerPhone}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-700"
                        >
                          <Phone className="h-3 w-3" /> Call Customer
                        </a>
                        <a
                          href={waLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white"
                        >
                          WhatsApp
                        </a>
                      </div>
                    </div>

                    {/* Delivery Destination & GPS Navigation */}
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1">
                      <span className="text-[10px] font-bold uppercase text-slate-500">
                        Drop Location (Siliguri)
                      </span>
                      <p className="text-xs text-slate-700 leading-snug line-clamp-2">
                        {order.addressLine}
                        {order.landmark ? ` (Near ${order.landmark})` : ""}
                      </p>
                      <p className="text-[11px] font-bold text-emerald-700">
                        Pincode: {order.pincode}
                      </p>
                      <div className="pt-1">
                        {order.location?.googleMapsUrl ? (
                          <a
                            href={order.location.googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 px-2.5 py-1 text-[11px] font-bold text-sky-700"
                          >
                            <Navigation className="h-3 w-3 text-sky-600" /> Start GPS Navigation
                          </a>
                        ) : (
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                              `${order.addressLine}, Siliguri ${order.pincode}`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700"
                          >
                            <Navigation className="h-3 w-3" /> Open in Google Maps
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Medicines Packet Checklist */}
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1.5">
                    <span className="text-[10px] font-bold uppercase text-slate-500">
                      Medicines Inside Packet ({order.items.length + (order.customMedicines?.length || 0)})
                    </span>
                    <ul className="text-xs space-y-1 text-slate-700 max-h-24 overflow-y-auto">
                      {order.items.map((it) => (
                        <li key={it.id} className="flex justify-between">
                          <span>
                            • <strong className="text-slate-900">{it.name}</strong> × {it.quantity}
                          </span>
                          <span className="text-slate-500 font-mono">₹{it.price * it.quantity}</span>
                        </li>
                      ))}
                      {order.customMedicines?.map((c, i) => (
                        <li key={i} className="flex justify-between text-emerald-700">
                          <span>
                            • <strong>{c.name}</strong> × {c.quantity} (Custom)
                          </span>
                          <span>Special</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Payment Alert Banner */}
                  {isCOD && isUnpaid && (
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 flex items-center justify-between text-xs text-amber-900">
                      <span className="font-bold flex items-center gap-1">
                        <CreditCard className="h-4 w-4 text-amber-600" /> Cash on Delivery (COD):
                      </span>
                      <strong className="text-sm font-extrabold text-amber-950 font-mono">
                        Collect ₹{order.totalAmount} Cash
                      </strong>
                    </div>
                  )}

                  {/* Rider Status Action Buttons */}
                  <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
                    {order.status === "Order Placed" && (
                      <div className="sm:col-span-2 w-full flex items-center justify-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200 py-2.5 px-4 text-xs font-bold text-amber-800">
                        <Clock className="h-4 w-4 text-amber-600 shrink-0" />
                        <span>Waiting for Medical Shop Confirmation</span>
                      </div>
                    )}

                    {(order.status === "Packed" || order.status === "Order Confirmed") && (
                      <button
                        type="button"
                        disabled={updatingOrderId === order.orderId}
                        onClick={() => handleUpdateStatus(order.orderId, "Preparing Order")}
                        className="w-full rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-60 px-4 py-2.5 text-xs font-bold text-white shadow-xs cursor-pointer transition flex items-center justify-center gap-1.5"
                      >
                        <PackageCheck className="h-4 w-4 shrink-0" />
                        <span>{updatingOrderId === order.orderId ? "Updating..." : "Pick Order (Processing)"}</span>
                      </button>
                    )}

                    {[
                      "Order Confirmed",
                      "Preparing Order",
                      "Packed",
                      "Confirmed — Preparing 1-Day Dispatch",
                    ].includes(order.status) && (
                      <button
                        type="button"
                        disabled={updatingOrderId === order.orderId}
                        onClick={() => handleUpdateStatus(order.orderId, "Out for Delivery")}
                        className={`w-full rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 px-4 py-2.5 text-xs font-bold text-white shadow-xs cursor-pointer transition flex items-center justify-center gap-1.5 ${
                          order.status !== "Packed" && order.status !== "Order Confirmed" ? "sm:col-span-2" : ""
                        }`}
                      >
                        <Bike className="h-4 w-4 shrink-0" />
                        <span>{updatingOrderId === order.orderId ? "Updating..." : "Start Delivery (Out for Delivery)"}</span>
                      </button>
                    )}

                    {(order.status === "Prescription Pending" ||
                      order.status === "Prescription Under Review") && (
                      <div className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200 py-2 text-xs font-bold text-amber-800">
                        <Clock className="h-4 w-4 text-amber-600" /> Awaiting Pharmacist Rx Approval
                      </div>
                    )}

                    {(order.status === "Cancelled" || order.status === "Rejected") && (
                      <div className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-rose-50 border border-rose-200 py-2 text-xs font-bold text-rose-700">
                        <AlertTriangle className="h-4 w-4 text-rose-600" /> Order {order.status} (Do Not Dispatch)
                      </div>
                    )}

                    {order.status === "Out for Delivery" && (
                      <>
                        {isCOD && isUnpaid ? (
                          <button
                            type="button"
                            disabled={updatingOrderId === order.orderId}
                            onClick={() => handleUpdateStatus(order.orderId, "Delivered", true)}
                            className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 py-2.5 text-xs font-bold text-white shadow-xs cursor-pointer transition flex items-center justify-center gap-1.5"
                          >
                            <CheckCircle2 className="h-4 w-4" /> Collect ₹{order.totalAmount} &amp; Complete Delivery
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={updatingOrderId === order.orderId}
                            onClick={() => handleUpdateStatus(order.orderId, "Delivered", false)}
                            className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 py-2.5 text-xs font-bold text-white shadow-xs cursor-pointer transition flex items-center justify-center gap-1.5"
                          >
                            <CheckCircle2 className="h-4 w-4" /> Mark Order Delivered ✓
                          </button>
                        )}
                      </>
                    )}

                    {order.status === "Delivered" && (
                      <div className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 py-2 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Delivered Successfully
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
            </>
          );
        })()}
      </main>
    </div>
  );
}
