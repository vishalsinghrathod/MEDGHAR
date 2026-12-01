import nodemailer from "nodemailer";
import { ChannelDispatchResult, OrderRecord } from "@/types/medicine";
import { getEffectiveNotificationConfig } from "./notification-config";

function buildOrderMapLinks(order: OrderRecord): {
  viewUrl: string;
  directionsUrl: string;
  hasExactGps: boolean;
} {
  if (order.location && Number.isFinite(order.location.lat) && Number.isFinite(order.location.lng)) {
    const coords = `${order.location.lat},${order.location.lng}`;
    return {
      viewUrl: order.location.googleMapsUrl || `https://maps.google.com/?q=${coords}`,
      directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${coords}`,
      hasExactGps: true,
    };
  }

  const addressQuery = [
    order.addressLine,
    order.landmark,
    order.locality,
    "Siliguri",
    order.pincode,
    "West Bengal",
  ]
    .filter(Boolean)
    .join(", ");

  const encoded = encodeURIComponent(addressQuery);
  return {
    viewUrl: `https://www.google.com/maps/search/?api=1&query=${encoded}`,
    directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${encoded}`,
    hasExactGps: false,
  };
}

export function formatWhatsAppOrderMessage(order: OrderRecord): string {
  const rxList = order.prescriptions || [];
  const lines: string[] = [
    `*NEW MEDGHAR SILIGURI ORDER (DELIVERY WITHIN 12 HOURS)*`,
    `Order ID: *${order.orderId}*`,
    `Time: ${new Date(order.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}`,
  ];

  if (order.items.length > 0) {
    lines.push(``);
    lines.push(`*Medicine List:*`);
    order.items.forEach((item, index) => {
      const rxTag = item.rxRequired ? " [Rx]" : "";
      lines.push(
        `${index + 1}. ${item.name} (${item.packSize})${rxTag} x *${item.quantity}* = Rs.${item.price * item.quantity}`
      );
    });
  }

  if (order.customMedicines && order.customMedicines.length > 0) {
    lines.push(``);
    lines.push(`*Requested / Unlisted Medicines:*`);
    order.customMedicines.forEach((custom, idx) => {
      lines.push(
        `${idx + 1}. ${custom.name} x *${custom.quantity}*${custom.note ? ` (${custom.note})` : ""}`
      );
    });
  }

  if (rxList.length > 0) {
    lines.push(``);
    lines.push(`*Prescription Attached (${rxList.length}):*`);
    rxList.forEach((rx, idx) => {
      lines.push(`${idx + 1}. ${rx.fileName}`);
    });
    lines.push(`View & download prescription in MEDGHAR /admin or Email attachment.`);
  }

  lines.push(``);
  if (order.subtotal > 0) {
    lines.push(`Subtotal: Rs.${order.subtotal}`);
    lines.push(
      `Siliguri Delivery Fee (Within 12 Hours): ${order.deliveryFee === 0 ? "FREE" : `Rs.${order.deliveryFee}`}`
    );
    lines.push(`*Total Payable: Rs.${order.totalAmount}*`);
    lines.push(`Payment Method: *${order.paymentMethod}* (${order.paymentStatus})`);
    if (order.upiTransactionRef) {
      lines.push(`Customer UTR / Ref: *${order.upiTransactionRef}*`);
    }
  } else {
    lines.push(`*Total Payable: To be confirmed* (${order.paymentMethod})`);
  }

  lines.push(``);
  lines.push(`*Customer & Delivery Address:*`);
  lines.push(`Name: ${order.customerName}`);
  lines.push(`Phone: ${order.customerPhone}`);
  if (order.customerEmail) {
    lines.push(`Email: ${order.customerEmail}`);
  }
  const mapLinks = buildOrderMapLinks(order);
  lines.push(`Address: ${order.addressLine}${order.landmark ? ` (Near ${order.landmark})` : ""}`);
  lines.push(`Area / Pincode: ${order.locality} - ${order.pincode}`);
  lines.push(
    mapLinks.hasExactGps
      ? `GPS Pin (Google Maps): ${mapLinks.viewUrl}`
      : `Location Map (Google Maps): ${mapLinks.viewUrl}`
  );
  lines.push(`Directions: ${mapLinks.directionsUrl}`);
  lines.push(`Slot: *${order.deliverySlot}*`);

  if (order.prescriptionNote) {
    lines.push(`Note / Rx Details: ${order.prescriptionNote}`);
  }

  return lines.join("\n");
}

export function buildWhatsAppShareUrl(phoneDigits: string, message: string): string {
  const cleanPhone = phoneDigits.replace(/[^\d]/g, "");
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export async function sendWhatsAppNotification(order: OrderRecord): Promise<ChannelDispatchResult> {
  const cfg = await getEffectiveNotificationConfig();
  const whatsappNumber = cfg.ownerWhatsappNumber;
  const message = formatWhatsAppOrderMessage(order);
  const whatsappUrl = buildWhatsAppShareUrl(whatsappNumber, message);

  // 1. Custom Webhook (WATI / AiSensy / Interakt / Pabbly / n8n / Make)
  if (cfg.whatsappWebhookUrl) {
    try {
      const response = await fetch(cfg.whatsappWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "medghar.order.placed",
          orderId: order.orderId,
          createdAt: order.createdAt,
          ownerWhatsappNumber: whatsappNumber,
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          customerEmail: order.customerEmail,
          address: {
            addressLine: order.addressLine,
            landmark: order.landmark,
            locality: order.locality,
            pincode: order.pincode,
            googleMapsUrl: order.location?.googleMapsUrl,
          },
          deliverySlot: order.deliverySlot,
          paymentMethod: order.paymentMethod,
          items: order.items,
          customMedicines: order.customMedicines || [],
          prescriptionCount: order.prescriptions?.length || 0,
          prescriptionFileNames: (order.prescriptions || []).map((rx) => rx.fileName),
          totalAmount: order.totalAmount,
          whatsappMessage: message,
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        return {
          channel: "whatsapp",
          provider: "WhatsApp Webhook",
          status: "failed",
          recipient: `+${whatsappNumber}`,
          detail: `Webhook error (${response.status}): ${errText.slice(0, 140)}`,
          whatsappUrl,
          messagePreview: message,
        };
      }

      return {
        channel: "whatsapp",
        provider: "WhatsApp Webhook",
        status: "sent",
        recipient: `+${whatsappNumber}`,
        detail: "Order address & medicine list automatically pushed to WhatsApp webhook.",
        whatsappUrl,
        messagePreview: message,
      };
    } catch (error) {
      return {
        channel: "whatsapp",
        provider: "WhatsApp Webhook",
        status: "failed",
        recipient: `+${whatsappNumber}`,
        detail: error instanceof Error ? error.message : "Webhook dispatch failed.",
        whatsappUrl,
        messagePreview: message,
      };
    }
  }

  // 2. Twilio WhatsApp API
  if (cfg.twilioAccountSid && cfg.twilioAuthToken && cfg.twilioWhatsappFrom && whatsappNumber) {
    try {
      const toAddress = whatsappNumber.startsWith("whatsapp:")
        ? whatsappNumber
        : `whatsapp:+${whatsappNumber}`;
      const fromAddress = cfg.twilioWhatsappFrom.startsWith("whatsapp:")
        ? cfg.twilioWhatsappFrom
        : `whatsapp:${cfg.twilioWhatsappFrom}`;

      const body = new URLSearchParams({
        From: fromAddress,
        To: toAddress,
        Body: message,
      });

      const response = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${cfg.twilioAccountSid}/Messages.json`,
        {
          method: "POST",
          headers: {
            Authorization: `Basic ${Buffer.from(
              `${cfg.twilioAccountSid}:${cfg.twilioAuthToken}`
            ).toString("base64")}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: body.toString(),
        }
      );

      if (!response.ok) {
        const errText = await response.text();
        return {
          channel: "whatsapp",
          provider: "Twilio WhatsApp",
          status: "failed",
          recipient: `+${whatsappNumber}`,
          detail: `Twilio error (${response.status}): ${errText.slice(0, 140)}`,
          whatsappUrl,
          messagePreview: message,
        };
      }

      return {
        channel: "whatsapp",
        provider: "Twilio WhatsApp",
        status: "sent",
        recipient: `+${whatsappNumber}`,
        detail: "Automated WhatsApp notification with address & medicine list delivered via Twilio.",
        whatsappUrl,
        messagePreview: message,
      };
    } catch (error) {
      return {
        channel: "whatsapp",
        provider: "Twilio WhatsApp",
        status: "failed",
        recipient: `+${whatsappNumber}`,
        detail: error instanceof Error ? error.message : "Twilio dispatch failed.",
        whatsappUrl,
        messagePreview: message,
      };
    }
  }

  // 3. Meta WhatsApp Cloud API
  if (cfg.whatsappCloudToken && cfg.whatsappPhoneNumberId && whatsappNumber) {
    try {
      const response = await fetch(
        `https://graph.facebook.com/v20.0/${cfg.whatsappPhoneNumberId}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${cfg.whatsappCloudToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: whatsappNumber,
            type: "text",
            text: { body: message },
          }),
        }
      );

      if (!response.ok) {
        const errText = await response.text();
        return {
          channel: "whatsapp",
          provider: "Meta WhatsApp Cloud API",
          status: "failed",
          recipient: `+${whatsappNumber}`,
          detail: `Meta Cloud API error (${response.status}): ${errText.slice(0, 140)}`,
          whatsappUrl,
          messagePreview: message,
        };
      }

      return {
        channel: "whatsapp",
        provider: "Meta WhatsApp Cloud API",
        status: "sent",
        recipient: `+${whatsappNumber}`,
        detail: "Automated WhatsApp notification delivered via Meta Cloud API.",
        whatsappUrl,
        messagePreview: message,
      };
    } catch (error) {
      return {
        channel: "whatsapp",
        provider: "Meta WhatsApp Cloud API",
        status: "failed",
        recipient: `+${whatsappNumber}`,
        detail: error instanceof Error ? error.message : "Meta Cloud API failed.",
        whatsappUrl,
        messagePreview: message,
      };
    }
  }

  // 4. CallMeBot free personal WhatsApp alert
  const targetCallMeBotPhone = cfg.callMeBotPhone || whatsappNumber;
  if (targetCallMeBotPhone && cfg.callMeBotApiKey) {
    try {
      const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(
        targetCallMeBotPhone
      )}&text=${encodeURIComponent(message)}&apikey=${encodeURIComponent(cfg.callMeBotApiKey)}`;
      const response = await fetch(url);
      const responseText = await response.text();
      if (response.ok && !/error/i.test(responseText)) {
        return {
          channel: "whatsapp",
          provider: "CallMeBot WhatsApp",
          status: "sent",
          recipient: `+${targetCallMeBotPhone}`,
          detail:
            "Automated WhatsApp message with customer address & medicine list sent to shop owner.",
          whatsappUrl,
          messagePreview: message,
        };
      }

      return {
        channel: "whatsapp",
        provider: "CallMeBot WhatsApp",
        status: "failed",
        recipient: `+${targetCallMeBotPhone}`,
        detail: `CallMeBot response (${response.status}): ${responseText.slice(0, 140)}`,
        whatsappUrl,
        messagePreview: message,
      };
    } catch (error) {
      return {
        channel: "whatsapp",
        provider: "CallMeBot WhatsApp",
        status: "failed",
        recipient: `+${targetCallMeBotPhone}`,
        detail: error instanceof Error ? error.message : "CallMeBot request failed.",
        whatsappUrl,
        messagePreview: message,
      };
    }
  }

  return {
    channel: "whatsapp",
    provider: "WhatsApp Direct Link (Configure Auto-Send in Owner Desk or .env.local)",
    status: "preview_ready",
    recipient: `+${whatsappNumber}`,
    detail:
      "Order medicine list & address ready. Configure CallMeBot, Twilio, Meta Cloud, or Webhook in Owner Order Desk for automatic WhatsApp delivery.",
    whatsappUrl,
    messagePreview: message,
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderOrderItemsTableHtml(order: OrderRecord): string {
  if (order.items.length === 0) return "";
  const rows = order.items
    .map(
      (item, idx) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#0f172a;">${idx + 1}. ${escapeHtml(
        item.name
      )}${item.rxRequired ? ' <span style="background:#fef3c7;color:#92400e;font-size:11px;padding:2px 6px;border-radius:4px;">Rx</span>' : ""}
          <div style="font-size:12px;color:#64748b;">${escapeHtml(item.brand)} • ${escapeHtml(item.packSize)}</div>
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;text-align:center;">${item.quantity}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;text-align:right;">₹${item.price * item.quantity}</td>
      </tr>`
    )
    .join("");

  return `<table style="width:100%;border-collapse:collapse;font-size:14px;">
      <thead>
        <tr style="background:#f1f5f9;color:#475569;text-align:left;">
          <th style="padding:10px 12px;">Medicine</th>
          <th style="padding:10px 12px;text-align:center;">Qty</th>
          <th style="padding:10px 12px;text-align:right;">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>`;
}

function renderCustomMedicinesHtml(order: OrderRecord): string {
  if (!order.customMedicines || order.customMedicines.length === 0) return "";
  return `
      <div style="margin-top:16px;padding:12px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;">
        <strong style="color:#065f46;font-size:13px;">Requested Unlisted Medicines:</strong>
        <ul style="margin:8px 0 0 18px;padding:0;color:#0f172a;font-size:13px;">
          ${order.customMedicines
            .map(
              (c) =>
                `<li>${escapeHtml(c.name)} × ${c.quantity}${c.note ? ` — <em>${escapeHtml(c.note)}</em>` : ""}</li>`
            )
            .join("")}
        </ul>
      </div>`;
}

function renderOrderTotalsHtml(order: OrderRecord): string {
  return `
      <div style="margin-top:18px;text-align:right;font-size:14px;color:#334155;">
        ${
          order.totalAmount > 0
            ? `<div>Subtotal: <strong>₹${order.subtotal}</strong></div>
               <div>Delivery (Within 12 Hours): <strong>${order.deliveryFee === 0 ? "FREE" : `₹${order.deliveryFee}`}</strong></div>
               <div style="font-size:18px;color:#0b6e58;margin-top:6px;">Total: <strong>₹${order.totalAmount}</strong></div>`
            : `<div style="font-size:16px;color:#0b6e58;margin-top:6px;">Total: <strong>To be confirmed</strong></div>`
        }
      </div>`;
}

export function formatOrderEmailHtml(order: OrderRecord): string {
  const customRows = renderCustomMedicinesHtml(order);

  const rxRows =
    order.prescriptions && order.prescriptions.length > 0
      ? `
      <div style="margin-top:16px;padding:12px;background:#fffbeb;border:1px solid #fde68a;border-radius:8px;">
        <strong style="color:#92400e;font-size:13px;">Uploaded Prescriptions (${order.prescriptions.length}):</strong>
        <ul style="margin:8px 0 0 18px;padding:0;color:#0f172a;font-size:13px;">
          ${order.prescriptions
            .map(
              (rx) =>
                `<li>${escapeHtml(rx.fileName)} (${Math.max(1, Math.round(rx.sizeBytes / 1024))} KB) — attached to this email &amp; /admin</li>`
            )
            .join("")}
        </ul>
      </div>`
      : "";

  const mapLinks = buildOrderMapLinks(order);
  const customerDigits = order.customerPhone.replace(/[^\d]/g, "");
  const waCustomerPhone =
    customerDigits.length === 10 ? `91${customerDigits}` : customerDigits;

  return `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
    <div style="background:#0b6e58;color:#ffffff;padding:20px 24px;">
      <div style="font-size:12px;letter-spacing:1.2px;text-transform:uppercase;opacity:0.9;">MEDGHAR Siliguri • Delivery Within 12 Hours</div>
      <h2 style="margin:6px 0 0;font-size:20px;">New Medicine Order: ${escapeHtml(order.orderId)}</h2>
    </div>
    <div style="padding:24px;">
      <p style="margin:0 0 16px;color:#334155;font-size:14px;">
        A new Siliguri order has been placed. Target delivery commitment: <strong>Within 12 Hours</strong> (SLA starts upon order confirmation &amp; prescription approval).
      </p>

      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:16px;margin-bottom:20px;font-size:13px;color:#1e293b;line-height:1.6;">
        <div><strong>Customer Name:</strong> ${escapeHtml(order.customerName)}</div>
        <div><strong>Phone:</strong> <a href="tel:${escapeHtml(order.customerPhone)}" style="color:#0b6e58;font-weight:bold;text-decoration:none;">${escapeHtml(order.customerPhone)}</a>
          ${
            waCustomerPhone
              ? ` &nbsp;•&nbsp; <a href="https://wa.me/${escapeHtml(waCustomerPhone)}" style="color:#16a34a;font-weight:bold;text-decoration:underline;">WhatsApp Customer</a>`
              : ""
          }
        </div>
        ${order.customerEmail ? `<div><strong>Customer Email:</strong> ${escapeHtml(order.customerEmail)}</div>` : ""}
        <div><strong>Area / Pincode:</strong> ${escapeHtml(order.locality)} — ${escapeHtml(order.pincode)}</div>
        <div><strong>Delivery Address:</strong> ${escapeHtml(order.addressLine)}${
    order.landmark ? ` (Near ${escapeHtml(order.landmark)})` : ""
  }</div>
        ${
          order.location?.detectedAddress
            ? `<div style="font-size:12px;color:#475569;"><strong>GPS Detected Area:</strong> ${escapeHtml(order.location.detectedAddress)}</div>`
            : ""
        }
        <div><strong>Payment Method:</strong> <strong>${escapeHtml(order.paymentMethod)}</strong> (${escapeHtml(order.paymentStatus)})</div>
        ${order.upiTransactionRef ? `<div><strong>Customer Submitted UTR:</strong> <code style="background:#e2e8f0;padding:2px 6px;border-radius:4px;font-weight:bold;">${escapeHtml(order.upiTransactionRef)}</code></div>` : ""}
        ${order.prescriptionNote ? `<div style="margin-top:6px;padding:8px 10px;background:#fef3c7;border-radius:6px;color:#92400e;"><strong>Note / Rx:</strong> ${escapeHtml(order.prescriptionNote)}</div>` : ""}

        <div style="margin-top:12px;padding-top:12px;border-top:1px solid #e2e8f0;">
          <div style="font-size:12px;font-weight:bold;color:#065f46;margin-bottom:8px;">
            ${
              mapLinks.hasExactGps && order.location
                ? `Exact Live GPS Coordinates: ${order.location.lat.toFixed(5)}, ${order.location.lng.toFixed(5)}`
                : "Delivery Address Location on Google Maps:"
            }
          </div>
          <a href="${escapeHtml(mapLinks.viewUrl)}" style="display:inline-block;background:#0b6e58;color:#ffffff;font-weight:bold;font-size:12px;text-decoration:none;padding:9px 14px;border-radius:8px;margin-right:8px;margin-bottom:6px;">
            ${mapLinks.hasExactGps ? "Open Exact GPS Location" : "View Address on Google Maps"}
          </a>
          <a href="${escapeHtml(mapLinks.directionsUrl)}" style="display:inline-block;background:#1e293b;color:#ffffff;font-weight:bold;font-size:12px;text-decoration:none;padding:9px 14px;border-radius:8px;margin-bottom:6px;">
            Get Delivery Directions
          </a>
        </div>
      </div>

      ${renderOrderItemsTableHtml(order)}

      ${customRows}

      ${rxRows}

      ${renderOrderTotalsHtml(order)}
    </div>
  </div>`;
}

export function formatCustomerOrderEmailHtml(order: OrderRecord): string {
  const trackUrl = `https://www.medghar.in/track?id=${encodeURIComponent(order.orderId)}`;
  return `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
    <div style="background:#0b6e58;color:#ffffff;padding:20px 24px;">
      <div style="font-size:12px;letter-spacing:1.2px;text-transform:uppercase;opacity:0.9;">MEDGHAR Siliguri • Delivery Within 12 Hours</div>
      <h2 style="margin:6px 0 0;font-size:20px;">Order Confirmation: ${escapeHtml(order.orderId)}</h2>
    </div>
    <div style="padding:24px;">
      <p style="margin:0 0 16px;color:#334155;font-size:14px;">
        Hi <strong>${escapeHtml(order.customerName)}</strong>, thank you for ordering from <strong>MED GHAR</strong>! Your medicines will be delivered to your Siliguri address strictly <strong>within 12 hours</strong> after order confirmation.
      </p>

      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:16px;margin-bottom:20px;font-size:13px;color:#1e293b;line-height:1.6;">
        <div><strong>Order ID:</strong> ${escapeHtml(order.orderId)}</div>
        <div><strong>Delivery Address:</strong> ${escapeHtml(order.addressLine)}${
    order.landmark ? ` (Near ${escapeHtml(order.landmark)})` : ""
  }, ${escapeHtml(order.locality)} — ${escapeHtml(order.pincode)}</div>
        <div><strong>Payment Method:</strong> ${escapeHtml(order.paymentMethod)} (${escapeHtml(order.paymentStatus)})</div>
        ${
          order.prescriptions && order.prescriptions.length > 0
            ? `<div><strong>Prescriptions Attached:</strong> ${order.prescriptions.length} file(s) under pharmacist review</div>`
            : ""
        }
      </div>

      ${renderOrderItemsTableHtml(order)}
      ${renderCustomMedicinesHtml(order)}
      ${renderOrderTotalsHtml(order)}

      <div style="margin-top:24px;text-align:center;">
        <a href="${trackUrl}" style="display:inline-block;background:#0b6e58;color:#ffffff;font-weight:bold;font-size:13px;text-decoration:none;padding:11px 22px;border-radius:8px;">
          Track Your Order Live
        </a>
      </div>
    </div>
  </div>`;
}

export function formatCustomerOrderText(order: OrderRecord): string {
  const lines: string[] = [
    `MEDGHAR Siliguri - Order Confirmation`,
    `Order ID: ${order.orderId}`,
    `Hi ${order.customerName}, thank you for ordering from MED GHAR! Delivery within 12 Hours in Siliguri.`,
    ``,
    `Delivery Address: ${order.addressLine}${order.landmark ? ` (Near ${order.landmark})` : ""}, ${order.locality} - ${order.pincode}`,
    `Payment Method: ${order.paymentMethod} (${order.paymentStatus})`,
  ];

  if (order.items.length > 0) {
    lines.push(``);
    lines.push(`Medicines:`);
    order.items.forEach((item, idx) => {
      lines.push(`${idx + 1}. ${item.name} (${item.packSize}) x ${item.quantity} = Rs.${item.price * item.quantity}`);
    });
  }

  if (order.customMedicines && order.customMedicines.length > 0) {
    lines.push(``);
    lines.push(`Custom Medicines:`);
    order.customMedicines.forEach((c, idx) => {
      lines.push(`${idx + 1}. ${c.name} x ${c.quantity}`);
    });
  }

  lines.push(``);
  lines.push(order.totalAmount > 0 ? `Total Payable: Rs.${order.totalAmount}` : `Total Payable: To be confirmed`);
  lines.push(`Track your order: https://www.medghar.in/track?id=${order.orderId}`);
  return lines.join("\n");
}

function extractEmailAttachments(order: OrderRecord) {
  return (order.prescriptions || [])
    .map((rx) => {
      const commaIdx = rx.dataUrl.indexOf(",");
      if (commaIdx === -1) return null;
      const base64 = rx.dataUrl.slice(commaIdx + 1);
      return {
        filename: rx.fileName,
        contentType: rx.mimeType,
        base64,
      };
    })
    .filter((item): item is { filename: string; contentType: string; base64: string } => Boolean(item));
}

export async function sendEmailNotification(order: OrderRecord): Promise<ChannelDispatchResult> {
  const cfg = await getEffectiveNotificationConfig();
  const { ownerEmail, ownerShopName: shopName } = cfg;
  const rxCount = order.prescriptions?.length || 0;
  const totalItems = order.items.length + (order.customMedicines?.length || 0);
  const summaryParts: string[] = [];
  if (totalItems > 0) summaryParts.push(`${totalItems} items`);
  if (rxCount > 0) summaryParts.push(`${rxCount} Rx`);
  const summaryTag = summaryParts.length > 0 ? summaryParts.join(" + ") : "Prescription";
  const priceTag = order.totalAmount > 0 ? `₹${order.totalAmount}` : "Quote / Rx";
  const subject = `[${shopName}] New 12-Hour Order ${order.orderId} (${summaryTag} • ${priceTag})`;
  const html = formatOrderEmailHtml(order);
  const text = formatWhatsAppOrderMessage(order).replace(/\*/g, "");
  const rawAttachments = extractEmailAttachments(order);

  const hasSeparateCustomerEmail = Boolean(
    order.customerEmail &&
      ownerEmail &&
      order.customerEmail.trim().toLowerCase() !== ownerEmail.trim().toLowerCase()
  );
  const customerSubject = `[${shopName}] Order Confirmed: ${order.orderId} (${priceTag})`;
  const customerHtml = hasSeparateCustomerEmail ? formatCustomerOrderEmailHtml(order) : "";
  const customerText = hasSeparateCustomerEmail ? formatCustomerOrderText(order) : "";

  // 1. Resend API
  if (cfg.resendApiKey && ownerEmail) {
    try {
      // Send full dispatch email (including customer GPS & map links) ONLY to Owner
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cfg.resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: cfg.smtpFrom || "MEDGHAR <onboarding@resend.dev>",
          to: [ownerEmail],
          subject,
          html,
          text,
          ...(rawAttachments.length > 0
            ? {
                attachments: rawAttachments.map((att) => ({
                  filename: att.filename,
                  content: att.base64,
                })),
              }
            : {}),
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        return {
          channel: "email",
          provider: "Resend Email",
          status: "failed",
          recipient: ownerEmail,
          detail: `Resend error (${response.status}): ${errText.slice(0, 140)}`,
          messagePreview: text,
        };
      }

      // Send clean confirmation receipt separately to Customer (no GPS links or owner email exposed)
      if (hasSeparateCustomerEmail && order.customerEmail) {
        try {
          await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${cfg.resendApiKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              from: cfg.smtpFrom || "MEDGHAR <onboarding@resend.dev>",
              to: [order.customerEmail],
              subject: customerSubject,
              html: customerHtml,
              text: customerText,
            }),
          });
        } catch {
          // Non-fatal if optional customer receipt fails
        }
      }

      return {
        channel: "email",
        provider: "Resend Email",
        status: "sent",
        recipient: hasSeparateCustomerEmail ? `${ownerEmail}, ${order.customerEmail}` : ownerEmail,
        detail: "Owner dispatch email (with customer GPS) & customer receipt sent separately via Resend.",
        messagePreview: text,
      };
    } catch (error) {
      return {
        channel: "email",
        provider: "Resend Email",
        status: "failed",
        recipient: ownerEmail,
        detail: error instanceof Error ? error.message : "Resend dispatch failed.",
        messagePreview: text,
      };
    }
  }

  // 2. Nodemailer SMTP (Gmail App Password / Custom SMTP)
  if (cfg.smtpUser && cfg.smtpPass && ownerEmail) {
    try {
      const transporter = nodemailer.createTransport({
        host: cfg.smtpHost,
        port: cfg.smtpPort,
        secure: cfg.smtpSecure,
        auth: {
          user: cfg.smtpUser,
          pass: cfg.smtpPass,
        },
      });

      // 1) Owner-only dispatch email (includes customer GPS coordinates & Google Maps links)
      await transporter.sendMail({
        from: cfg.smtpFrom || `"${shopName}" <${cfg.smtpUser}>`,
        to: ownerEmail,
        subject,
        text,
        html,
        ...(rawAttachments.length > 0
          ? {
              attachments: rawAttachments.map((att) => ({
                filename: att.filename,
                content: Buffer.from(att.base64, "base64"),
                contentType: att.contentType,
              })),
            }
          : {}),
      });

      // 2) Separate Customer Order Receipt (no GPS map links, no owner location/email)
      if (hasSeparateCustomerEmail && order.customerEmail) {
        try {
          await transporter.sendMail({
            from: cfg.smtpFrom || `"${shopName}" <${cfg.smtpUser}>`,
            to: order.customerEmail,
            subject: customerSubject,
            text: customerText,
            html: customerHtml,
          });
        } catch {
          // Non-fatal if optional customer receipt fails
        }
      }

      return {
        channel: "email",
        provider: `SMTP (${cfg.smtpHost})`,
        status: "sent",
        recipient: ownerEmail,
        detail: "Owner dispatch email (with customer GPS) & customer receipt sent separately.",
        messagePreview: text,
      };
    } catch (error) {
      return {
        channel: "email",
        provider: `SMTP (${cfg.smtpHost})`,
        status: "failed",
        recipient: ownerEmail,
        detail: error instanceof Error ? error.message : "SMTP send failed.",
        messagePreview: text,
      };
    }
  }

  return {
    channel: "email",
    provider: "Email Template Ready (Configure Gmail/SMTP or Resend in Owner Desk)",
    status: "preview_ready",
    recipient: ownerEmail,
    detail:
      "Email payload with full address & medicine list prepared. Configure Gmail App Password or Resend in Owner Order Desk to auto-send.",
    messagePreview: text,
  };
}
