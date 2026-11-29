import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { listOrders, saveOrder } from "@/lib/order-store";
import { sendEmailNotification, sendWhatsAppNotification } from "@/lib/notifications";
import { isSupabaseConfigured } from "@/lib/supabase";
import { OrderRecord, OrderRequestPayload, PrescriptionAttachment } from "@/types/medicine";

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

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const orders = await listOrders();
  return NextResponse.json({
    orders,
    storage: isSupabaseConfigured() ? "supabase" : "local",
  });
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as OrderRequestPayload;

    if (!payload.customerName?.trim() || !payload.customerPhone?.trim() || !payload.addressLine?.trim()) {
      return NextResponse.json(
        { error: "Customer name, phone number, and local delivery address are required." },
        { status: 400 }
      );
    }

    const sanitizedPrescriptions = sanitizePrescriptions(payload.prescriptions);
    const hasCartItems = Array.isArray(payload.items) && payload.items.length > 0;
    const hasCustomItems = Array.isArray(payload.customMedicines) && payload.customMedicines.length > 0;
    const hasPrescriptions = sanitizedPrescriptions.length > 0;

    if (!hasCartItems && !hasCustomItems && !hasPrescriptions) {
      return NextResponse.json(
        { error: "Please add a medicine, custom request, or upload a prescription before placing an order." },
        { status: 400 }
      );
    }

    const subtotal = (payload.items || []).reduce(
      (sum, item) => sum + Number(item.price) * Number(item.quantity),
      0
    );
    const deliveryFee = subtotal === 0 || subtotal >= 499 ? 0 : 40;
    const totalAmount = subtotal + deliveryFee;

    const orderId = `MG-${Date.now().toString().slice(-6)}-${Math.floor(10 + Math.random() * 90)}`;
    const createdAt = new Date().toISOString();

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
      location: sanitizedLocation,
      items: payload.items || [],
      customMedicines: payload.customMedicines || [],
      prescriptions: sanitizedPrescriptions,
      orderId,
      createdAt,
      subtotal,
      deliveryFee,
      totalAmount,
      status: "Confirmed — Preparing 1-Day Dispatch",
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
      { error: "Unable to place order right now. Please try again." },
      { status: 500 }
    );
  }
}
