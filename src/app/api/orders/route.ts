import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { countTotalOrders, listOrders, saveOrder } from "@/lib/order-store";
import { sendEmailNotification, sendWhatsAppNotification } from "@/lib/notifications";
import { isSupabaseConfigured } from "@/lib/supabase";
import { OrderRecord, OrderRequestPayload, PaymentMethod, PaymentStatus, PrescriptionAttachment } from "@/types/medicine";
import { isServiceableSiliguri, calculateDeliveryFee } from "@/lib/delivery-config";
import { getEffectiveNotificationConfig } from "@/lib/notification-config";
import { listAllMedicines } from "@/lib/medicine-store";
import { generateUpiQrDataUrl, DEFAULT_MERCHANT_UPI_ID, MERCHANT_NAME } from "@/lib/upi-qr";

const ALLOWED_RX_DATA_URL_RE = /^data:(image\/(?:jpeg|jpg|png|webp|heic|heif)|application\/pdf);base64,([A-Za-z0-9+/=]+)$/i;
const MAX_RX_FILES = 4;
const MAX_RX_DATA_URL_CHARS = 2_800_000;

function sanitizePrescriptions(raw: unknown): PrescriptionAttachment[] {
  if (!Array.isArray(raw)) return [];
  const valid: PrescriptionAttachment[] = [];

  for (const entry of raw.slice(0, MAX_RX_FILES)) {
    if (!entry || typeof entry !== "object") continue;
    const candidate = entry as Partial<PrescriptionAttachment>;
    if (typeof candidate.dataUrl !== "string" || candidate.dataUrl.length > MAX_RX_DATA_URL_CHARS) {
      continue;
    }
    const match = ALLOWED_RX_DATA_URL_RE.exec(candidate.dataUrl);
    if (!match) continue;

    valid.push({
      id:
        typeof candidate.id === "string" && candidate.id.trim()
          ? candidate.id.trim().slice(0, 64)
          : `rx-${Date.now()}-${valid.length + 1}`,
      fileName:
        typeof candidate.fileName === "string" && candidate.fileName.trim()
          ? candidate.fileName.trim().slice(0, 120)
          : `prescription-${valid.length + 1}`,
      mimeType: match[1].toLowerCase(),
      sizeBytes: Math.max(0, Number(candidate.sizeBytes) || Math.floor((match[2].length * 3) / 4)),
      dataUrl: candidate.dataUrl,
      uploadedAt:
        typeof candidate.uploadedAt === "string" && candidate.uploadedAt.trim()
          ? candidate.uploadedAt
          : new Date().toISOString(),
    });
  }

  return valid;
}

export async function GET(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const dateParam = searchParams.get("date")?.trim() || null;

  const [orders, totalAllTimeOrders] = await Promise.all([
    listOrders({ dateYmd: dateParam }),
    countTotalOrders(),
  ]);

  return NextResponse.json({
    orders,
    totalAllTimeOrders,
    storage: isSupabaseConfigured() ? "supabase" : "local",
  });
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as OrderRequestPayload;

    if (!payload.customerName?.trim() || !payload.customerPhone?.trim() || !payload.addressLine?.trim()) {
      return NextResponse.json(
        { error: "Customer name, valid 10-digit phone number, and Siliguri delivery address are required." },
        { status: 400 }
      );
    }

    const cleanPhone = payload.customerPhone.replace(/[^\d]/g, "");
    if (cleanPhone.length < 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    // Strict Serviceability Check for Siliguri
    const serviceability = isServiceableSiliguri(payload.pincode, payload.locality);
    if (!serviceability.serviceable) {
      return NextResponse.json(
        { error: serviceability.reason || "Delivery address is outside our active Siliguri 1-hour coverage." },
        { status: 400 }
      );
    }

    // Strict Payment Method Check: ONLY TWO ALLOWED
    const requestedPayment = payload.paymentMethod as string;
    const isUpi = requestedPayment === "UPI Dynamic QR Code" || requestedPayment === "UPI on Delivery";
    const isCod = requestedPayment === "Cash on Delivery";

    if (!isUpi && !isCod) {
      return NextResponse.json(
        { error: "Invalid payment method. MED GHAR strictly supports only 'Cash on Delivery' and 'UPI Dynamic QR Code'." },
        { status: 400 }
      );
    }

    const paymentMethod: PaymentMethod = isUpi ? "UPI Dynamic QR Code" : "Cash on Delivery";

    const sanitizedPrescriptions = sanitizePrescriptions(payload.prescriptions);
    const hasCartItems = Array.isArray(payload.items) && payload.items.length > 0;
    const hasCustomItems = Array.isArray(payload.customMedicines) && payload.customMedicines.length > 0;
    const hasPrescriptions = sanitizedPrescriptions.length > 0;

    if (!hasCartItems && !hasCustomItems && !hasPrescriptions) {
      return NextResponse.json(
        { error: "Please add a medicine or upload a doctor prescription to place an order." },
        { status: 400 }
      );
    }

    // Server-side catalog price & quantity integrity check
    const catalog = await listAllMedicines();
    const catalogById = new Map(catalog.map((m) => [m.id, m]));
    const catalogByName = new Map(catalog.map((m) => [m.name.trim().toLowerCase(), m]));

    const normalizedItems = (Array.isArray(payload.items) ? payload.items : [])
      .filter((item) => item && typeof item.name === "string" && item.name.trim().length > 0)
      .map((item) => {
        const matched =
          (item.id ? catalogById.get(item.id) : undefined) ||
          catalogByName.get(item.name.trim().toLowerCase());
        const quantity = Math.max(1, Math.min(99, Math.floor(Number(item.quantity) || 1)));
        const unitPrice = matched
          ? matched.price
          : Math.max(0, Math.round(Number(item.price) || 0));

        return {
          ...item,
          id: matched?.id || item.id,
          name: matched?.name || item.name.trim(),
          brand: matched?.brand || item.brand,
          packSize: matched?.packSize || item.packSize,
          price: unitPrice,
          quantity,
          rxRequired: matched ? Boolean(matched.rxRequired) : Boolean(item.rxRequired),
        };
      });

    const sanitizedCustomMedicines = (Array.isArray(payload.customMedicines) ? payload.customMedicines : [])
      .filter((item) => item && typeof item.name === "string" && item.name.trim().length > 0)
      .map((item) => ({
        name: item.name.trim().slice(0, 140),
        quantity: Math.max(1, Math.min(99, Math.floor(Number(item.quantity) || 1))),
        ...(typeof item.note === "string" && item.note.trim() ? { note: item.note.trim().slice(0, 200) } : {}),
      }));

    // Prescription validation: If any cart item requires Rx and no prescription is provided, flag it
    const requiresRx = normalizedItems.some((item) => item.rxRequired);
    const rxUploaded = sanitizedPrescriptions.length > 0;

    const subtotal = normalizedItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const deliveryFee = calculateDeliveryFee(subtotal, serviceability.zone);
    const totalAmount = subtotal + deliveryFee;

    const orderId = `MG-${Date.now().toString().slice(-6)}-${Math.floor(10 + Math.random() * 90)}`;
    const createdAt = new Date().toISOString();

    const notifConfig = await getEffectiveNotificationConfig();
    const merchantUpiId = notifConfig.merchantUpiId || DEFAULT_MERCHANT_UPI_ID;

    // Dynamic UPI QR code generation if UPI is selected
    let upiQrDataUrl: string | undefined = undefined;
    if (isUpi) {
      upiQrDataUrl = await generateUpiQrDataUrl({
        merchantUpiId,
        merchantName: MERCHANT_NAME,
        amount: totalAmount,
        orderId,
        note: `MEDGHAR Order ${orderId}`,
      });
    }

    const initialPaymentStatus: PaymentStatus = isUpi
      ? "Pending UPI Verification"
      : "Pending Cash Collection";

    // Prescription review lifecycle:
    // If Rx required or prescription uploaded, initial status is "Prescription Under Review"
    // Otherwise "Order Placed"
    const isPrescriptionOnly = normalizedItems.length === 0 && rxUploaded;
    const initialStatus = isPrescriptionOnly
      ? "Prescription Submitted"
      : requiresRx
      ? rxUploaded
        ? "Prescription Under Review"
        : "Prescription Pending"
      : rxUploaded
      ? "Prescription Under Review"
      : "Order Placed";

    const prescriptionStatus = requiresRx || rxUploaded
      ? rxUploaded
        ? "Pending Review"
        : "Pending Review"
      : "No Rx Required";

    const sanitizedLocation =
      payload.location &&
      Number.isFinite(payload.location.lat) &&
      Number.isFinite(payload.location.lng)
        ? {
            lat: payload.location.lat,
            lng: payload.location.lng,
            googleMapsUrl: `https://maps.google.com/?q=${payload.location.lat},${payload.location.lng}`,
            accuracyMeters: payload.location.accuracyMeters,
            detectedAddress: payload.location.detectedAddress,
          }
        : undefined;

    const baseOrder: OrderRecord = {
      ...payload,
      customerPhone: cleanPhone,
      location: sanitizedLocation,
      items: normalizedItems,
      customMedicines: sanitizedCustomMedicines,
      prescriptions: sanitizedPrescriptions,
      orderId,
      createdAt,
      subtotal,
      deliveryFee,
      totalAmount,
      deliverySlot: "Delivery within 1 Hours (Siliguri Operational Area)",
      deliveryInstructions: payload.deliveryInstructions?.trim() || undefined,
      paymentMethod,
      paymentStatus: initialPaymentStatus,
      merchantUpiId: isUpi ? merchantUpiId : undefined,
      upiQrDataUrl,
      upiTransactionRef: payload.upiTransactionRef?.trim() || undefined,
      paymentAuditLogs: [
        {
          timestamp: createdAt,
          action: `Order placed with ${paymentMethod}`,
          actor: payload.customerName,
          notes: isUpi ? "Generated Dynamic UPI QR" : "Cash on delivery selected",
        },
      ],
      status: initialStatus,
      prescriptionStatus,
      notifications: {
        whatsapp: {
          channel: "whatsapp",
          provider: "Pending",
          status: "preview_ready",
          recipient: "",
          detail: "",
        },
        email: {
          channel: "email",
          provider: "Pending",
          status: "preview_ready",
          recipient: "",
          detail: "",
        },
      },
    };

    const [whatsappResult, emailResult] = await Promise.all([
      sendWhatsAppNotification(baseOrder),
      sendEmailNotification(baseOrder),
    ]);

    const finalOrder: OrderRecord = {
      ...baseOrder,
      notifications: {
        whatsapp: whatsappResult,
        email: emailResult,
      },
    };

    await saveOrder(finalOrder);

    return NextResponse.json({ order: finalOrder }, { status: 201 });
  } catch (error) {
    console.error("Order placement error:", error);
    return NextResponse.json(
      { error: "Unable to place order right now. Please verify details and try again." },
      { status: 500 }
    );
  }
}
