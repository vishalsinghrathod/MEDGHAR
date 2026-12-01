"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Loader2,
  Mail,
  MessageCircle,
  Send,
  Settings2,
  AlertCircle,
} from "lucide-react";
import { PublicNotificationSettings } from "@/lib/notification-config";
import { ChannelDispatchResult } from "@/types/medicine";

type WhatsAppMode = "callmebot" | "webhook" | "twilio" | "meta";
type EmailMode = "smtp" | "resend";

export function NotificationSettingsPanel({ defaultOpen = false }: { defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const [settings, setSettings] = useState<PublicNotificationSettings | null>(null);
  const [waMode, setWaMode] = useState<WhatsAppMode>("callmebot");
  const [emailMode, setEmailMode] = useState<EmailMode>("smtp");

  const [ownerWhatsappNumber, setOwnerWhatsappNumber] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [merchantUpiId, setMerchantUpiId] = useState("");
  const [customPaymentQrUrl, setCustomPaymentQrUrl] = useState("");
  const [callMeBotApiKey, setCallMeBotApiKey] = useState("");
  const [whatsappWebhookUrl, setWhatsappWebhookUrl] = useState("");
  const [twilioAccountSid, setTwilioAccountSid] = useState("");
  const [twilioAuthToken, setTwilioAuthToken] = useState("");
  const [twilioWhatsappFrom, setTwilioWhatsappFrom] = useState("whatsapp:+14155238886");
  const [whatsappPhoneNumberId, setWhatsappPhoneNumberId] = useState("");
  const [whatsappCloudToken, setWhatsappCloudToken] = useState("");

  const [smtpHost, setSmtpHost] = useState("smtp.gmail.com");
  const [smtpPort, setSmtpPort] = useState("587");
  const [smtpUser, setSmtpUser] = useState("");
  const [smtpPass, setSmtpPass] = useState("");
  const [resendApiKey, setResendApiKey] = useState("");

  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<{
    whatsapp: ChannelDispatchResult;
    email: ChannelDispatchResult;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadSettings() {
      try {
        const res = await fetch("/api/settings/notifications", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { settings: PublicNotificationSettings };
        if (cancelled || !data.settings) return;
        const s = data.settings;
        setSettings(s);
        setOwnerWhatsappNumber(s.ownerWhatsappNumber || "");
        setOwnerEmail(s.ownerEmail || "");
        setMerchantUpiId(s.merchantUpiId || "");
        setCustomPaymentQrUrl(s.customPaymentQrUrl || "");
        setWhatsappWebhookUrl(s.whatsappWebhookUrl || "");
        setTwilioAccountSid(s.twilioAccountSid || "");
        setTwilioWhatsappFrom(s.twilioWhatsappFrom || "whatsapp:+14155238886");
        setWhatsappPhoneNumberId(s.whatsappPhoneNumberId || "");
        setSmtpHost(s.smtpHost || "smtp.gmail.com");
        setSmtpPort(String(s.smtpPort || 587));
        setSmtpUser(s.smtpUser || "");

        if (s.whatsappWebhookUrl) setWaMode("webhook");
        else if (s.twilioAccountSid) setWaMode("twilio");
        else if (s.whatsappPhoneNumberId) setWaMode("meta");
        else setWaMode("callmebot");

        if (s.hasResendKey) setEmailMode("resend");
        else setEmailMode("smtp");
      } catch {
        // ignore initial load error
      }
    }
    loadSettings();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveMessage(null);
    try {
      const res = await fetch("/api/settings/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ownerWhatsappNumber,
          callMeBotPhone: ownerWhatsappNumber,
          ownerEmail,
          merchantUpiId,
          customPaymentQrUrl,
          callMeBotApiKey: callMeBotApiKey || undefined,
          whatsappWebhookUrl,
          twilioAccountSid,
          twilioAuthToken: twilioAuthToken || undefined,
          twilioWhatsappFrom,
          whatsappPhoneNumberId,
          whatsappCloudToken: whatsappCloudToken || undefined,
          smtpHost,
          smtpPort: Number(smtpPort) || 587,
          smtpUser,
          smtpPass: smtpPass || undefined,
          resendApiKey: resendApiKey || undefined,
        }),
      });
      const data = (await res.json()) as { settings?: PublicNotificationSettings; error?: string };
      if (!res.ok || !data.settings) {
        setSaveMessage(data.error || "Could not save settings.");
      } else {
        setSettings(data.settings);
        setCallMeBotApiKey("");
        setTwilioAuthToken("");
        setWhatsappCloudToken("");
        setSmtpPass("");
        setResendApiKey("");
        setSaveMessage("Settings saved! Now click 'Send Live Test' to verify instant delivery.");
      }
    } catch {
      setSaveMessage("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleTestNotification = async () => {
    setTesting(true);
    setTestResults(null);
    try {
      const res = await fetch("/api/settings/notifications/test", { method: "POST" });
      const data = (await res.json()) as {
        whatsapp: ChannelDispatchResult;
        email: ChannelDispatchResult;
      };
      setTestResults(data);
    } finally {
      setTesting(false);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-5 py-4 text-left hover:bg-slate-50 transition cursor-pointer"
      >
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600">
            <Settings2 className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
              Automatic WhatsApp &amp; Email Setup
            </h2>
            <p className="text-xs text-slate-500">
              Connect your shop WhatsApp &amp; Email once so every order triggers automatic alerts
              with customer address &amp; medicine list.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span
            className={`inline-flex max-w-full items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold border ${
              settings?.whatsappAutoConfigured
                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                : "bg-amber-50 border-amber-200 text-amber-800"
            }`}
          >
            <MessageCircle className="h-3 w-3 shrink-0" />
            <span className="truncate">
              WhatsApp: {settings?.whatsappAutoConfigured ? settings.whatsappActiveProvider : "Setup Needed"}
            </span>
          </span>
          <span
            className={`inline-flex max-w-full items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold border ${
              settings?.emailAutoConfigured
                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                : "bg-amber-50 border-amber-200 text-amber-800"
            }`}
          >
            <Mail className="h-3 w-3 shrink-0" />
            <span className="truncate">
              Email: {settings?.emailAutoConfigured ? settings.emailActiveProvider : "Setup Needed"}
            </span>
          </span>
          {open ? (
            <ChevronUp className="h-4 w-4 text-slate-400 ml-1" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-400 ml-1" />
          )}
        </div>
      </button>

      {open && (
        <form
          onSubmit={handleSave}
          className="animate-fade-up border-t border-slate-200 px-4 sm:px-5 py-5 space-y-5 bg-slate-50/70"
        >
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <h3 className="inline-flex items-center gap-2 text-sm font-extrabold text-slate-900">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs">₹</span>
              Owner Merchant UPI ID &amp; Custom Barcode QR
            </h3>
            <p className="text-xs text-slate-500">
              Payments from customers go directly to this UPI ID or your uploaded/supplied barcode image.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Merchant UPI ID (e.g. medghar@okaxis) *
                </label>
                <input
                  type="text"
                  value={merchantUpiId}
                  onChange={(e) => setMerchantUpiId(e.target.value)}
                  placeholder="e.g. medghar@okaxis, yourname@upi"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-mono font-semibold text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Custom Barcode / QR Image URL or Path
                </label>
                <input
                  type="text"
                  value={customPaymentQrUrl}
                  onChange={(e) => setCustomPaymentQrUrl(e.target.value)}
                  placeholder="e.g. /payment-qr.png or image URL or Data URL"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
            {customPaymentQrUrl && (
              <div className="flex items-center gap-3 pt-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={customPaymentQrUrl}
                  alt="Custom Barcode Preview"
                  className="h-20 w-20 object-contain rounded-lg border border-slate-200 bg-white p-1"
                />
                <span className="text-xs text-emerald-700 font-medium">
                  Custom Barcode active! This QR image will be shown to customers at checkout.
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* WhatsApp Auto-Send Configuration */}
            <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="inline-flex items-center gap-2 text-sm font-extrabold text-slate-900">
                  <MessageCircle className="h-4 w-4 text-emerald-600" />
                  1. Automatic WhatsApp Alerts
                </h3>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Your WhatsApp Number (with 91 country code) *
                </label>
                <input
                  type="text"
                  value={ownerWhatsappNumber}
                  onChange={(e) => setOwnerWhatsappNumber(e.target.value)}
                  placeholder="919832011223"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "callmebot", label: "CallMeBot (Free)" },
                    { id: "webhook", label: "Webhook / WATI / n8n" },
                    { id: "twilio", label: "Twilio" },
                    { id: "meta", label: "Meta Cloud API" },
                  ] as Array<{ id: WhatsAppMode; label: string }>
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setWaMode(tab.id)}
                    className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                      waMode === tab.id
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {waMode === "callmebot" && (
                <div className="space-y-2.5">
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-[11px] text-slate-600 space-y-1">
                    <p className="font-bold text-emerald-800">2-Minute Free WhatsApp Activation:</p>
                    <p>1. Save phone <strong className="text-slate-900">+34 644 71 81 99</strong> as &ldquo;CallMeBot&rdquo;.</p>
                    <p>
                      2. Send WhatsApp message:{" "}
                      <code className="text-emerald-700 font-semibold">I allow callmebot to send me messages</code>
                    </p>
                    <p>3. Paste the API Key you receive below.</p>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      CallMeBot API Key {settings?.hasCallMeBotKey ? "(Saved ✓)" : ""}
                    </label>
                    <input
                      type="password"
                      value={callMeBotApiKey}
                      onChange={(e) => setCallMeBotApiKey(e.target.value)}
                      placeholder={
                        settings?.hasCallMeBotKey ? "Leave blank to keep saved key" : "Enter CallMeBot API Key"
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {waMode === "webhook" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Webhook URL (WATI / AiSensy / Pabbly / Make / n8n)
                  </label>
                  <input
                    type="url"
                    value={whatsappWebhookUrl}
                    onChange={(e) => setWhatsappWebhookUrl(e.target.value)}
                    placeholder="https://hook.eu1.make.com/..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              {waMode === "twilio" && (
                <div className="space-y-2.5">
                  <input
                    type="text"
                    value={twilioAccountSid}
                    onChange={(e) => setTwilioAccountSid(e.target.value)}
                    placeholder="Twilio Account SID (AC...)"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                  <input
                    type="password"
                    value={twilioAuthToken}
                    onChange={(e) => setTwilioAuthToken(e.target.value)}
                    placeholder={settings?.hasTwilioToken ? "Saved ✓ (leave blank to keep)" : "Twilio Auth Token"}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                  <input
                    type="text"
                    value={twilioWhatsappFrom}
                    onChange={(e) => setTwilioWhatsappFrom(e.target.value)}
                    placeholder="whatsapp:+14155238886"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              {waMode === "meta" && (
                <div className="space-y-2.5">
                  <input
                    type="text"
                    value={whatsappPhoneNumberId}
                    onChange={(e) => setWhatsappPhoneNumberId(e.target.value)}
                    placeholder="Meta Phone Number ID"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                  <input
                    type="password"
                    value={whatsappCloudToken}
                    onChange={(e) => setWhatsappCloudToken(e.target.value)}
                    placeholder={settings?.hasMetaToken ? "Saved ✓ (leave blank to keep)" : "Meta Cloud API Token"}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>
              )}
            </div>

            {/* Email Auto-Send Configuration */}
            <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 space-y-3.5">
              <h3 className="inline-flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <Mail className="h-4 w-4 text-emerald-600" />
                2. Automatic Email Alerts
              </h3>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Shop Owner Email (Receives every order) *
                </label>
                <input
                  type="email"
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                  placeholder="medgharsiliguri@gmail.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setEmailMode("smtp")}
                  className={`rounded-lg px-3 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                    emailMode === "smtp"
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  Gmail / SMTP (App Password)
                </button>
                <button
                  type="button"
                  onClick={() => setEmailMode("resend")}
                  className={`rounded-lg px-3 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                    emailMode === "resend"
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  Resend API
                </button>
              </div>

              {emailMode === "smtp" ? (
                <div className="space-y-2.5">
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5 text-[11px] text-slate-600">
                    For Gmail: Google Account → Security → 2-Step Verification → <strong className="text-slate-900">App Passwords</strong> → generate 16-character password.
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={smtpHost}
                      onChange={(e) => setSmtpHost(e.target.value)}
                      placeholder="smtp.gmail.com"
                      className="col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                    />
                    <input
                      type="number"
                      value={smtpPort}
                      onChange={(e) => setSmtpPort(e.target.value)}
                      placeholder="587"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <input
                    type="email"
                    value={smtpUser}
                    onChange={(e) => setSmtpUser(e.target.value)}
                    placeholder="Sender Gmail (e.g. medgharsiliguri@gmail.com)"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                  <input
                    type="password"
                    value={smtpPass}
                    onChange={(e) => setSmtpPass(e.target.value)}
                    placeholder={
                      settings?.hasSmtpPass
                        ? "App Password Saved ✓ (leave blank to keep)"
                        : "16-char Gmail App Password"
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Resend API Key {settings?.hasResendKey ? "(Saved ✓)" : ""}
                  </label>
                  <input
                    type="password"
                    value={resendApiKey}
                    onChange={(e) => setResendApiKey(e.target.value)}
                    placeholder={settings?.hasResendKey ? "Leave blank to keep saved key" : "re_..."}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>
              )}
            </div>
          </div>

          {saveMessage && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
              {saveMessage}
            </div>
          )}

          {testResults && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[testResults.whatsapp, testResults.email].map((res) => (
                <div
                  key={res.channel}
                  className={`rounded-xl border p-3 text-xs ${
                    res.status === "sent"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : res.status === "failed"
                      ? "border-rose-200 bg-rose-50 text-rose-800"
                      : "border-sky-200 bg-sky-50 text-sky-800"
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span className="uppercase">{res.channel} • {res.provider}</span>
                    <span className="inline-flex items-center gap-1">
                      {res.status === "sent" ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <AlertCircle className="h-3.5 w-3.5" />
                      )}
                      {res.status}
                    </span>
                  </div>
                  <p className="mt-1">{res.detail}</p>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handleTestNotification}
              disabled={testing}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-xs font-bold text-emerald-700 hover:bg-emerald-50 disabled:opacity-60 cursor-pointer"
            >
              {testing ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Sending Test Alert...
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" /> Send Live Test (WhatsApp + Email)
                </>
              )}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
            >
              {saving ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Saving...
                </>
              ) : (
                "Save Auto-Alert Settings"
              )}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
