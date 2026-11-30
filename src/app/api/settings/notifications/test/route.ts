import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { sendEmailNotification, sendWhatsAppNotification } from "@/lib/notifications";
import { OrderRecord } from "@/types/medicine";

export async function POST() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const testOrder: OrderRecord = {
    orderId: `MG-TEST-${Date.now().toString().slice(-4)}`,
    createdAt: new Date().toISOString(),
    customerName: "Test Customer (Siliguri)",
    customerPhone: "9832011223",
    locality: "Sevoke Road, Hakim Para & Bidhan Market",
    pincode: "734001",
    addressLine: "Checkpost, Sevoke Road, Ward 12",
    landmark: "Near Vega Circle Mall",
    location: {
      lat: 26.7271,
      lng: 88.3953,
      googleMapsUrl: "https://maps.google.com/?q=26.7271,88.3953",
    },
    deliverySlot: "Delivery within 12 Hours (Siliguri Operational Area)",
    paymentMethod: "Cash on Delivery",
    paymentStatus: "Pending Cash Collection",
    prescriptionNote: "Test notification from MEDGHAR Owner Desk",
    items: [
      {
        id: "med-dolo-650",
        name: "Dolo 650mg Tablet",
        brand: "Micro Labs",
        packSize: "Strip of 15 tablets",
        price: 32,
        quantity: 2,
        rxRequired: false,
      },
      {
        id: "med-pan-40",
        name: "Pan 40 Tablet",
        brand: "Alkem Labs",
        packSize: "Strip of 15 tablets",
        price: 148,
        quantity: 1,
        rxRequired: false,
      },
    ],
    customMedicines: [],
    subtotal: 212,
    deliveryFee: 40,
    totalAmount: 252,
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

  const [whatsapp, email] = await Promise.all([
    sendWhatsAppNotification(testOrder),
    sendEmailNotification(testOrder),
  ]);

  return NextResponse.json({ whatsapp, email });
}
