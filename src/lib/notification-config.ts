import { promises as fs } from "fs";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { getWritableJsonStorePath } from "@/lib/local-store-file";

async function getConfigFilePath(): Promise<string> {
  return getWritableJsonStorePath(
    "notification-config.json",
    "medghar-notification-config.json",
    "{}"
  );
}

export interface StoredNotificationConfig {
  ownerShopName?: string;
  ownerWhatsappNumber?: string;
  ownerEmail?: string;
  merchantUpiId?: string;
  customPaymentQrUrl?: string;

  // Email - SMTP / Gmail
  smtpHost?: string;
  smtpPort?: number;
  smtpSecure?: boolean;
  smtpUser?: string;
  smtpPass?: string;
  smtpFrom?: string;

  // Email - Resend
  resendApiKey?: string;

  // WhatsApp - CallMeBot
  callMeBotPhone?: string;
  callMeBotApiKey?: string;

  // WhatsApp - Webhook (WATI / AiSensy / Interakt / Pabbly / n8n / Make)
  whatsappWebhookUrl?: string;

  // WhatsApp - Twilio
  twilioAccountSid?: string;
  twilioAuthToken?: string;
  twilioWhatsappFrom?: string;

  // WhatsApp - Meta Cloud API
  whatsappCloudToken?: string;
  whatsappPhoneNumberId?: string;
}

export interface EffectiveNotificationConfig {
  ownerShopName: string;
  ownerWhatsappNumber: string;
  ownerEmail: string;
  merchantUpiId: string;
  customPaymentQrUrl: string;
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser: string;
  smtpPass: string;
  smtpFrom: string;
  resendApiKey: string;
  callMeBotPhone: string;
  callMeBotApiKey: string;
  whatsappWebhookUrl: string;
  twilioAccountSid: string;
  twilioAuthToken: string;
  twilioWhatsappFrom: string;
  whatsappCloudToken: string;
  whatsappPhoneNumberId: string;
}

export interface PublicNotificationSettings {
  ownerShopName: string;
  ownerWhatsappNumber: string;
  ownerEmail: string;
  merchantUpiId: string;
  customPaymentQrUrl: string;
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser: string;
  smtpFrom: string;
  callMeBotPhone: string;
  whatsappWebhookUrl: string;
  twilioAccountSid: string;
  twilioWhatsappFrom: string;
  whatsappPhoneNumberId: string;
  hasSmtpPass: boolean;
  hasResendKey: boolean;
  hasCallMeBotKey: boolean;
  hasTwilioToken: boolean;
  hasMetaToken: boolean;
  whatsappAutoConfigured: boolean;
  whatsappActiveProvider: string;
  emailAutoConfigured: boolean;
  emailActiveProvider: string;
}

async function readStoredConfig(): Promise<StoredNotificationConfig> {
  const supabase = getSupabaseAdminClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("notification_settings")
        .select("config")
        .eq("id", "default")
        .maybeSingle();

      if (error) {
        console.error("Supabase readStoredConfig error:", error.message);
        return {};
      }
      const cfg = (data as { config?: StoredNotificationConfig } | null)?.config;
      return cfg && typeof cfg === "object" ? cfg : {};
    } catch {
      return {};
    }
  }

  try {
    const filePath = await getConfigFilePath();
    const raw = await fs.readFile(filePath, "utf-8");
    const parsed = JSON.parse(raw) as StoredNotificationConfig;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export async function getEffectiveNotificationConfig(): Promise<EffectiveNotificationConfig> {
  const stored = await readStoredConfig();

  const smtpUser = process.env.SMTP_USER || stored.smtpUser || "";
  const rawWhatsapp = (
    process.env.OWNER_WHATSAPP_NUMBER ||
    stored.ownerWhatsappNumber ||
    "919876543210"
  ).replace(/[^\d]/g, "");

  const rawEmail =
    process.env.OWNER_EMAIL ||
    stored.ownerEmail ||
    (smtpUser ? smtpUser : "owner@medghar.local");

  return {
    ownerShopName:
      process.env.OWNER_SHOP_NAME || stored.ownerShopName || "MEDGHAR Siliguri Pharmacy",
    ownerWhatsappNumber: rawWhatsapp,
    ownerEmail: rawEmail,
    merchantUpiId: (process.env.MERCHANT_UPI_ID || stored.merchantUpiId || "8250170240@ybl").trim(),
    customPaymentQrUrl: (process.env.CUSTOM_PAYMENT_QR_URL || stored.customPaymentQrUrl || "").trim(),
    smtpHost: process.env.SMTP_HOST || stored.smtpHost || "smtp.gmail.com",
    smtpPort: Number(process.env.SMTP_PORT || stored.smtpPort || 587),
    smtpSecure:
      process.env.SMTP_SECURE !== undefined
        ? process.env.SMTP_SECURE === "true"
        : Boolean(stored.smtpSecure),
    smtpUser,
    smtpPass: process.env.SMTP_PASS || stored.smtpPass || "",
    smtpFrom: process.env.SMTP_FROM || stored.smtpFrom || "",
    resendApiKey: process.env.RESEND_API_KEY || stored.resendApiKey || "",
    callMeBotPhone: (
      process.env.CALLMEBOT_PHONE ||
      stored.callMeBotPhone ||
      rawWhatsapp
    ).replace(/[^\d]/g, ""),
    callMeBotApiKey: process.env.CALLMEBOT_APIKEY || stored.callMeBotApiKey || "",
    whatsappWebhookUrl:
      process.env.WHATSAPP_WEBHOOK_URL || stored.whatsappWebhookUrl || "",
    twilioAccountSid: process.env.TWILIO_ACCOUNT_SID || stored.twilioAccountSid || "",
    twilioAuthToken: process.env.TWILIO_AUTH_TOKEN || stored.twilioAuthToken || "",
    twilioWhatsappFrom:
      process.env.TWILIO_WHATSAPP_FROM ||
      stored.twilioWhatsappFrom ||
      "whatsapp:+14155238886",
    whatsappCloudToken:
      process.env.WHATSAPP_CLOUD_TOKEN || stored.whatsappCloudToken || "",
    whatsappPhoneNumberId:
      process.env.WHATSAPP_PHONE_NUMBER_ID || stored.whatsappPhoneNumberId || "",
  };
}

export async function getPublicNotificationSettings(): Promise<PublicNotificationSettings> {
  const cfg = await getEffectiveNotificationConfig();

  let whatsappActiveProvider = "Not Configured (Manual wa.me link)";
  let whatsappAutoConfigured = false;
  if (cfg.whatsappWebhookUrl) {
    whatsappActiveProvider = "Webhook Automation";
    whatsappAutoConfigured = true;
  } else if (cfg.twilioAccountSid && cfg.twilioAuthToken && cfg.twilioWhatsappFrom) {
    whatsappActiveProvider = "Twilio WhatsApp API";
    whatsappAutoConfigured = true;
  } else if (cfg.whatsappCloudToken && cfg.whatsappPhoneNumberId) {
    whatsappActiveProvider = "Meta WhatsApp Cloud API";
    whatsappAutoConfigured = true;
  } else if (cfg.callMeBotApiKey && (cfg.callMeBotPhone || cfg.ownerWhatsappNumber)) {
    whatsappActiveProvider = "CallMeBot Free WhatsApp";
    whatsappAutoConfigured = true;
  }

  let emailActiveProvider = "Not Configured";
  let emailAutoConfigured = false;
  if (cfg.resendApiKey) {
    emailActiveProvider = "Resend Email API";
    emailAutoConfigured = true;
  } else if (cfg.smtpUser && cfg.smtpPass) {
    emailActiveProvider = `SMTP (${cfg.smtpHost})`;
    emailAutoConfigured = true;
  }

  return {
    ownerShopName: cfg.ownerShopName,
    ownerWhatsappNumber: cfg.ownerWhatsappNumber,
    ownerEmail: cfg.ownerEmail,
    merchantUpiId: cfg.merchantUpiId,
    customPaymentQrUrl: cfg.customPaymentQrUrl,
    smtpHost: cfg.smtpHost,
    smtpPort: cfg.smtpPort,
    smtpSecure: cfg.smtpSecure,
    smtpUser: cfg.smtpUser,
    smtpFrom: cfg.smtpFrom,
    callMeBotPhone: cfg.callMeBotPhone,
    whatsappWebhookUrl: cfg.whatsappWebhookUrl,
    twilioAccountSid: cfg.twilioAccountSid,
    twilioWhatsappFrom: cfg.twilioWhatsappFrom,
    whatsappPhoneNumberId: cfg.whatsappPhoneNumberId,
    hasSmtpPass: Boolean(cfg.smtpPass),
    hasResendKey: Boolean(cfg.resendApiKey),
    hasCallMeBotKey: Boolean(cfg.callMeBotApiKey),
    hasTwilioToken: Boolean(cfg.twilioAuthToken),
    hasMetaToken: Boolean(cfg.whatsappCloudToken),
    whatsappAutoConfigured,
    whatsappActiveProvider,
    emailAutoConfigured,
    emailActiveProvider,
  };
}

export async function saveNotificationSettings(
  incoming: StoredNotificationConfig
): Promise<PublicNotificationSettings> {
  const existing = await readStoredConfig();

  const merged: StoredNotificationConfig = {
    ownerShopName:
      incoming.ownerShopName !== undefined ? incoming.ownerShopName.trim() : existing.ownerShopName,
    ownerWhatsappNumber:
      incoming.ownerWhatsappNumber !== undefined
        ? incoming.ownerWhatsappNumber.replace(/[^\d]/g, "")
        : existing.ownerWhatsappNumber,
    ownerEmail:
      incoming.ownerEmail !== undefined ? incoming.ownerEmail.trim() : existing.ownerEmail,
    merchantUpiId:
      incoming.merchantUpiId !== undefined ? incoming.merchantUpiId.trim() : existing.merchantUpiId,
    customPaymentQrUrl:
      incoming.customPaymentQrUrl !== undefined ? incoming.customPaymentQrUrl.trim() : existing.customPaymentQrUrl,
    smtpHost: incoming.smtpHost !== undefined ? incoming.smtpHost.trim() : existing.smtpHost,
    smtpPort: incoming.smtpPort !== undefined ? Number(incoming.smtpPort) || 587 : existing.smtpPort,
    smtpSecure:
      incoming.smtpSecure !== undefined ? Boolean(incoming.smtpSecure) : existing.smtpSecure,
    smtpUser: incoming.smtpUser !== undefined ? incoming.smtpUser.trim() : existing.smtpUser,
    smtpPass:
      incoming.smtpPass && incoming.smtpPass.trim() ? incoming.smtpPass.trim() : existing.smtpPass,
    smtpFrom: incoming.smtpFrom !== undefined ? incoming.smtpFrom.trim() : existing.smtpFrom,
    resendApiKey:
      incoming.resendApiKey && incoming.resendApiKey.trim()
        ? incoming.resendApiKey.trim()
        : existing.resendApiKey,
    callMeBotPhone:
      incoming.callMeBotPhone !== undefined
        ? incoming.callMeBotPhone.replace(/[^\d]/g, "")
        : existing.callMeBotPhone,
    callMeBotApiKey:
      incoming.callMeBotApiKey && incoming.callMeBotApiKey.trim()
        ? incoming.callMeBotApiKey.trim()
        : existing.callMeBotApiKey,
    whatsappWebhookUrl:
      incoming.whatsappWebhookUrl !== undefined
        ? incoming.whatsappWebhookUrl.trim()
        : existing.whatsappWebhookUrl,
    twilioAccountSid:
      incoming.twilioAccountSid !== undefined
        ? incoming.twilioAccountSid.trim()
        : existing.twilioAccountSid,
    twilioAuthToken:
      incoming.twilioAuthToken && incoming.twilioAuthToken.trim()
        ? incoming.twilioAuthToken.trim()
        : existing.twilioAuthToken,
    twilioWhatsappFrom:
      incoming.twilioWhatsappFrom !== undefined
        ? incoming.twilioWhatsappFrom.trim()
        : existing.twilioWhatsappFrom,
    whatsappCloudToken:
      incoming.whatsappCloudToken && incoming.whatsappCloudToken.trim()
        ? incoming.whatsappCloudToken.trim()
        : existing.whatsappCloudToken,
    whatsappPhoneNumberId:
      incoming.whatsappPhoneNumberId !== undefined
        ? incoming.whatsappPhoneNumberId.trim()
        : existing.whatsappPhoneNumberId,
  };

  const supabase = getSupabaseAdminClient();
  if (supabase) {
    const { error } = await supabase.from("notification_settings").upsert({
      id: "default",
      config: merged,
      updated_at: new Date().toISOString(),
    });
    if (error) {
      throw new Error(`Supabase saveNotificationSettings failed: ${error.message}`);
    }
    return getPublicNotificationSettings();
  }

  const filePath = await getConfigFilePath();
  await fs.writeFile(filePath, JSON.stringify(merged, null, 2), "utf-8");
  return getPublicNotificationSettings();
}
