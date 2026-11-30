import { DeliveryZone, OrderRecord } from "@/types/medicine";

export const DELIVERY_PROMISE = "DELIVERY WITHIN 12 HOURS";
export const DELIVERY_PROMISE_FULL =
  "Get your medicines delivered within 12 hours in our serviceable areas in Siliguri.";

export const STANDARD_DELIVERY_FEE = 40;
export const FREE_DELIVERY_THRESHOLD = 499;

export const SILIGURI_PINCODES = [
  "734001",
  "734003",
  "734004",
  "734005",
  "734006",
  "734007",
  "734008",
  "734010",
];

/**
 * Serviceable Siliguri areas under the strict 12-hour delivery commitment.
 */
export const SILIGURI_DELIVERY_ZONES: DeliveryZone[] = [
  {
    pincode: "734001",
    area: "Sevoke Road, Hakim Para & Bidhan Market",
    active: true,
    deliveryFee: STANDARD_DELIVERY_FEE,
    minFreeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    deliveryCommitment: DELIVERY_PROMISE,
  },
  {
    pincode: "734003",
    area: "Pradhan Nagar & Champasari",
    active: true,
    deliveryFee: STANDARD_DELIVERY_FEE,
    minFreeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    deliveryCommitment: DELIVERY_PROMISE,
  },
  {
    pincode: "734004",
    area: "Hill Cart Road, Khalpara & Mahabirsthan",
    active: true,
    deliveryFee: STANDARD_DELIVERY_FEE,
    minFreeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    deliveryCommitment: DELIVERY_PROMISE,
  },
  {
    pincode: "734005",
    area: "Ashram Para, Deshbandhu Para & Milanpally",
    active: true,
    deliveryFee: STANDARD_DELIVERY_FEE,
    minFreeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    deliveryCommitment: DELIVERY_PROMISE,
  },
  {
    pincode: "734006",
    area: "Matigara, City Centre & Uttorayon",
    active: true,
    deliveryFee: STANDARD_DELIVERY_FEE,
    minFreeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    deliveryCommitment: DELIVERY_PROMISE,
  },
  {
    pincode: "734007",
    area: "Salugara & Dabgram",
    active: true,
    deliveryFee: STANDARD_DELIVERY_FEE,
    minFreeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    deliveryCommitment: DELIVERY_PROMISE,
  },
  {
    pincode: "734008",
    area: "Shivmandir, Bagdogra & Medical More",
    active: true,
    deliveryFee: STANDARD_DELIVERY_FEE,
    minFreeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    deliveryCommitment: DELIVERY_PROMISE,
  },
  {
    pincode: "734010",
    area: "Bhaktinagar & Eastern Bypass",
    active: true,
    deliveryFee: STANDARD_DELIVERY_FEE,
    minFreeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    deliveryCommitment: DELIVERY_PROMISE,
  },
];

/**
 * Checks if a customer pincode or area is serviceable in Siliguri.
 */
export function isServiceableSiliguri(pincode: string, locality?: string): {
  serviceable: boolean;
  zone?: DeliveryZone;
  reason?: string;
} {
  const cleanPin = (pincode || "").trim();
  const matchedZone = SILIGURI_DELIVERY_ZONES.find(
    (z) => z.active && z.pincode === cleanPin
  );

  if (matchedZone) {
    return { serviceable: true, zone: matchedZone };
  }

  // Check locality match if pincode is generic
  if (locality) {
    const locLower = locality.toLowerCase();
    const locMatch = SILIGURI_DELIVERY_ZONES.find(
      (z) => z.active && locLower.includes(z.area.toLowerCase().split(",")[0].trim())
    );
    if (locMatch) {
      return { serviceable: true, zone: locMatch };
    }
  }

  return {
    serviceable: false,
    reason: `Pincode ${cleanPin || "provided"} is outside our current 12-hour Siliguri operational coverage. We only deliver within active Siliguri wards (734001–734010).`,
  };
}

/**
 * Calculates delivery fee based on order subtotal and serviceable zone.
 */
export function calculateDeliveryFee(subtotal: number, zone?: DeliveryZone): number {
  if (subtotal <= 0) return 0;
  const threshold = zone?.minFreeDeliveryThreshold ?? FREE_DELIVERY_THRESHOLD;
  const fee = zone?.deliveryFee ?? STANDARD_DELIVERY_FEE;
  return subtotal >= threshold ? 0 : fee;
}

/**
 * Calculates the exact 12-hour delivery SLA deadline.
 * CRITICAL RULE:
 * The 12-hour SLA clock begins ONLY after:
 * 1. The order has been accepted/confirmed by pharmacist.
 * 2. If prescription was required, it must be approved.
 * If prescription is pending review or rejected, SLA deadline must NOT be started.
 */
export function computeOrderSla(order: Partial<OrderRecord>): {
  slaActive: boolean;
  slaDeadline?: string;
  isDelayed?: boolean;
  remainingMinutes?: number;
  statusMessage: string;
} {
  const requiresRx = (order.items || []).some((i) => i.rxRequired) || (order.prescriptions && order.prescriptions.length > 0);
  const rxApproved = !requiresRx || order.prescriptionStatus === "Approved";

  if (!rxApproved) {
    return {
      slaActive: false,
      statusMessage: "12-Hour delivery countdown begins once your prescription is reviewed & verified by our pharmacist.",
    };
  }

  const confirmedDate = order.confirmedAt ? new Date(order.confirmedAt) : null;
  if (!confirmedDate || isNaN(confirmedDate.getTime())) {
    return {
      slaActive: false,
      statusMessage: "12-Hour delivery countdown starts immediately upon pharmacist order confirmation.",
    };
  }

  // SLA is 12 hours from confirmation
  const deadline = new Date(confirmedDate.getTime() + 12 * 60 * 60 * 1000);
  const now = new Date();
  const diffMs = deadline.getTime() - now.getTime();
  const remainingMinutes = Math.round(diffMs / (60 * 1000));
  const isDelayed = remainingMinutes < 0 && order.status !== "Delivered" && order.status !== "Cancelled" && order.status !== "Rejected";

  return {
    slaActive: true,
    slaDeadline: deadline.toISOString(),
    isDelayed,
    remainingMinutes,
    statusMessage: isDelayed
      ? "Delivery exceeds standard 12-hour window. Our local Siliguri dispatch team is expediting."
      : `Target delivery deadline: ${deadline.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })} (within 12 hours of confirmation).`,
  };
}
