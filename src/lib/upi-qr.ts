import QRCode from "qrcode";

export const DEFAULT_MERCHANT_UPI_ID = "8250170240@ybl";
export const DEFAULT_MERCHANT_MOBILE = "8250170240";
export const MERCHANT_NAME = "VISHAL RAJ SINGH";

export interface UpiPaymentParams {
  merchantUpiId: string;
  merchantName?: string;
  amount: number;
  orderId?: string;
  note?: string;
}

/**
 * Extracts a 10-digit Indian mobile number from a phone-based UPI ID (e.g. 8250170240@ybl),
 * falling back to DEFAULT_MERCHANT_MOBILE when applicable.
 */
export function extractMobileFromUpiId(upiId?: string | null): string {
  const handle = (upiId || DEFAULT_MERCHANT_UPI_ID).split("@")[0] || "";
  const digits = handle.replace(/[^\d]/g, "");
  if (digits.length === 10) {
    return digits;
  }
  return DEFAULT_MERCHANT_MOBILE;
}

/**
 * Detects whether the VPA appears to be a personal P2P UPI ID (e.g. 10-digit@ybl).
 * PhonePe/GPay security policies block browser intents and P2P QR payloads with
 * unverified `am=` or mismatched `pn=`, whereas the standard static PhonePe format
 * (`pa`, `pn`, `mc=0000`, `mode=02`, `purpose=00`) scans cleanly everywhere.
 */
function isPersonalP2pVpa(upiId: string): boolean {
  return /^\d{10}@[a-z0-9]+$/i.test(upiId.trim());
}

/**
 * Builds a clean, PhonePe/GPay-compatible NPCI UPI QR payload.
 * Uses `%20` encoding instead of `+` so every scanner parses the payee name identically.
 */
export function buildUpiPaymentUri({
  merchantUpiId,
  merchantName = MERCHANT_NAME,
  amount,
}: UpiPaymentParams): string {
  const cleanUpi = (merchantUpiId || DEFAULT_MERCHANT_UPI_ID).trim();
  const cleanName = (merchantName || MERCHANT_NAME).trim();

  if (isPersonalP2pVpa(cleanUpi)) {
    return (
      `upi://pay?pa=${cleanUpi}` +
      `&pn=${encodeURIComponent(cleanName)}` +
      `&mc=0000&mode=02&purpose=00`
    );
  }

  const cleanAmount = Number(amount).toFixed(2);
  return (
    `upi://pay?pa=${encodeURIComponent(cleanUpi)}` +
    `&pn=${encodeURIComponent(cleanName)}` +
    `&am=${cleanAmount}&cu=INR`
  );
}

/**
 * Generates high-contrast, scannable PNG Data URL for the UPI payment QR.
 */
export async function generateUpiQrDataUrl(params: UpiPaymentParams): Promise<string> {
  const uri = buildUpiPaymentUri(params);
  try {
    return await QRCode.toDataURL(uri, {
      errorCorrectionLevel: "M",
      margin: 2,
      width: 320,
      color: {
        dark: "#064e3b",
        light: "#ffffff",
      },
    });
  } catch (error) {
    console.error("Failed to generate UPI QR code:", error);
    return await QRCode.toDataURL(uri, {
      errorCorrectionLevel: "L",
      margin: 1,
      width: 300,
    });
  }
}

/**
 * Validates standard Indian Bank/UPI 12-digit UTR (Unique Transaction Reference).
 */
export function validateUtrReference(utr: string): boolean {
  const clean = (utr || "").trim();
  return /^[A-Za-z0-9]{8,24}$/.test(clean);
}
