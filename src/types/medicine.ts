export type MedicineCategory =
  | "All"
  | "Fever & Pain"
  | "Cold & Cough"
  | "Gastric & Digestion"
  | "Diabetes Care"
  | "Heart & BP"
  | "Vitamins & Wellness"
  | "Antibiotics (Rx)"
  | "Skin & First Aid"
  | "Baby & Mother Care";

export interface Medicine {
  id: string;
  name: string;
  genericName: string;
  brand: string;
  category: Exclude<MedicineCategory, "All">;
  packSize: string;
  price: number;
  mrp: number;
  inStock: boolean;
  rxRequired: boolean;
  popular?: boolean;
  isCustomAdded?: boolean;
  description: string;
  dosageForm: "Tablet" | "Syrup" | "Capsule" | "Gel / Cream" | "Drops" | "Liquid" | "Device / Strips" | "Care";
}

export interface CartItem {
  medicine: Medicine;
  quantity: number;
}

export interface CustomMedicineItem {
  name: string;
  quantity: number;
  note?: string;
}

export interface PrescriptionAttachment {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl: string;
  uploadedAt: string;
}

export type DeliverySlot =
  | "Express 4-Hour Delivery (Today)"
  | "Evening Slot (5 PM - 9 PM Today)"
  | "Next Morning (8 AM - 12 PM, Within 24h)";

export type PaymentMethod = "Cash on Delivery" | "UPI on Delivery";

export interface GeoLocationData {
  lat: number;
  lng: number;
  googleMapsUrl: string;
  accuracyMeters?: number;
  detectedAddress?: string;
}

export interface OrderRequestPayload {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  locality: string;
  pincode: string;
  addressLine: string;
  landmark?: string;
  location?: GeoLocationData;
  deliverySlot: DeliverySlot;
  paymentMethod: PaymentMethod;
  prescriptionNote?: string;
  prescriptions?: PrescriptionAttachment[];
  items: Array<{
    id: string;
    name: string;
    brand: string;
    packSize: string;
    price: number;
    quantity: number;
    rxRequired: boolean;
  }>;
  customMedicines?: CustomMedicineItem[];
}

export interface ChannelDispatchResult {
  channel: "whatsapp" | "email";
  provider: string;
  status: "sent" | "preview_ready" | "failed";
  recipient: string;
  detail: string;
  whatsappUrl?: string;
  messagePreview?: string;
}

export interface OrderRecord extends OrderRequestPayload {
  orderId: string;
  createdAt: string;
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  status: "Confirmed — Preparing 1-Day Dispatch" | "Out for Local Delivery" | "Delivered";
  notifications: {
    whatsapp: ChannelDispatchResult;
    email: ChannelDispatchResult;
  };
}
