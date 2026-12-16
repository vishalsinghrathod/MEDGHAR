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

export type ScheduleCategory = "OTC" | "Schedule H" | "Schedule H1" | "Schedule X";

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
  scheduleCategory?: ScheduleCategory;
  popular?: boolean;
  isCustomAdded?: boolean;
  description: string;
  dosageForm: "Tablet" | "Syrup" | "Capsule" | "Gel / Cream" | "Drops" | "Liquid" | "Device / Strips" | "Care";
  manufacturer?: string;
  compositionStrength?: string;
  composition?: string;
  imageUrl?: string;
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

export type PrescriptionReviewStatus =
  | "No Rx Required"
  | "Pending Review"
  | "Approved"
  | "Rejected";

export type DeliverySlot =
  | "Delivery within 1 Hours (Siliguri Operational Area)"
  | "Express 4-Hour Delivery (Today)"
  | "Evening Slot (5 PM - 9 PM Today)"
  | "Next Morning (8 AM - 12 PM, Within 24h)";

export type PaymentMethod =
  | "Cash on Delivery"
  | "UPI Dynamic QR Code";

export type PaymentStatus =
  | "Pending Cash Collection"
  | "Pending UPI Verification"
  | "Verified / Paid"
  | "Failed / Rejected";

export interface PaymentAuditLog {
  timestamp: string;
  action: string;
  actor: string;
  notes?: string;
}

export interface GeoLocationData {
  lat: number;
  lng: number;
  googleMapsUrl: string;
  accuracyMeters?: number;
  detectedAddress?: string;
}

export type OrderStatus =
  | "Order Placed"
  | "Prescription Submitted"
  | "Under Pharmacist Review"
  | "Quotation Ready"
  | "Awaiting Customer Approval"
  | "Approved"
  | "Preparing"
  | "Prescription Pending"
  | "Prescription Under Review"
  | "Order Confirmed"
  | "Preparing Order"
  | "Packed"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled"
  | "Rejected"
  // Legacy backward-compatibility status support
  | "Confirmed — Preparing 1-Day Dispatch";

export interface QuotationItem {
  name: string;
  brand?: string;
  strength?: string;
  quantity: number;
  unitPrice: number;
  inStock: boolean;
  total: number;
}

export interface OrderQuotation {
  items: QuotationItem[];
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  generatedAt: string;
  notes?: string;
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
  deliverySlot?: DeliverySlot | string;
  deliveryInstructions?: string;
  paymentMethod: PaymentMethod;
  upiTransactionRef?: string; // UTR reference submitted by customer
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
    scheduleCategory?: ScheduleCategory;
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
  status: OrderStatus;
  
  // 1-Hour SLA timing fields
  confirmedAt?: string;
  slaDeadline?: string;
  isDelayed?: boolean;
  deliveredAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  internalNotes?: string;

  // Prescription verification lifecycle
  prescriptionStatus?: PrescriptionReviewStatus;
  prescriptionRejectionReason?: string;
  prescriptionReviewedAt?: string;
  prescriptionReviewedBy?: string;

  // Payment status & verification lifecycle
  paymentStatus: PaymentStatus;
  merchantUpiId?: string;
  upiQrDataUrl?: string;
  paymentVerifiedAt?: string;
  paymentVerifiedBy?: string;
  cashCollectedAt?: string;
  cashCollectedBy?: string;
  paymentAuditLogs?: PaymentAuditLog[];

  // Rider assignment & delivery tracking
  assignedRiderId?: string;
  assignedRiderName?: string;
  assignedRiderPhone?: string;
  assignedAt?: string;
  quotation?: OrderQuotation;

  notifications: {
    whatsapp: ChannelDispatchResult;
    email: ChannelDispatchResult;
  };
}

export interface DeliveryZone {
  pincode: string;
  area: string;
  active: boolean;
  deliveryFee: number;
  minFreeDeliveryThreshold: number;
  deliveryCommitment: string;
}

export interface CustomerAddress {
  id: string;
  name: string;
  phone: string;
  locality: string;
  pincode: string;
  addressLine: string;
  landmark?: string;
  isDefault?: boolean;
}

export interface CustomerUser {
  id: string;
  phone: string;
  name: string;
  email?: string;
  createdAt: string;
  savedAddresses: CustomerAddress[];
}

export interface RiderProfile {
  id: string;
  name: string;
  phone: string;
  passcode: string;
  status: "active" | "pending_approval" | "suspended";
  vehicleNumber?: string;
  aadharNumber?: string;
  aadharDocUrl?: string;
  panNumber?: string;
  panDocUrl?: string;
  registeredAt: string;
  lastActiveAt?: string;
  currentLocation?: {
    lat: number;
    lng: number;
    updatedAt: string;
  };
}
