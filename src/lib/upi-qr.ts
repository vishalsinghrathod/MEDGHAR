import QRCode from "qrcode";

export const DEFAULT_MERCHANT_UPI_ID = "8250170240@ybl";
export const MERCHANT_NAME = "VISHAL RAJ SINGH";

export interface UpiPaymentParams {
  merchantUpiId: string;
  merchantName?: string;
  amount: number;
  orderId?: string;
  note?: string;
}

/**
 * Builds the official minimal standard NPCI UPI Payment URI
 * e.g. upi://pay?pa=8250170240@ybl&pn=VISHAL%20RAJ%20SINGH&am=499.00&cu=INR
 * Note: Keeping strictly minimal (pa, pn, am, cu) is required by PhonePe & GPay
 * to avoid "Something went wrong" validation crashes.
 */
export function buildUpiPaymentUri({
  merchantUpiId,
  merchantName = MERCHANT_NAME,
  amount,
}: UpiPaymentParams): string {
  const cleanUpi = (merchantUpiId || DEFAULT_MERCHANT_UPI_ID).trim();
  const cleanAmount = Number(amount).toFixed(2);

  const params = new URLSearchParams({
    pa: cleanUpi,
    pn: merchantName,
    am: cleanAmount,
    cu: "INR",
  });

  return `upi://pay?${params.toString()}`;
}

/**
 * Builds Android Chrome Intent URI specifically targeted to the PhonePe package
 * to cleanly launch the app directly without generic chooser failure.
 */
export function buildPhonePeIntentUri({
  merchantUpiId,
  merchantName = MERCHANT_NAME,
  amount,
}: UpiPaymentParams): string {
  const cleanUpi = (merchantUpiId || DEFAULT_MERCHANT_UPI_ID).trim();
  const cleanAmount = Number(amount).toFixed(2);

  const query = new URLSearchParams({
    pa: cleanUpi,
    pn: merchantName,
    am: cleanAmount,
    cu: "INR",
  }).toString();

  return `intent://pay?${query}#Intent;scheme=upi;package=com.phonepe.app;end;`;
}

/**
 * Builds Android Chrome Intent URI specifically targeted to Google Pay
 */
export function buildGPayIntentUri({
  merchantUpiId,
  merchantName = MERCHANT_NAME,
  amount,
}: UpiPaymentParams): string {
  const cleanUpi = (merchantUpiId || DEFAULT_MERCHANT_UPI_ID).trim();
  const cleanAmount = Number(amount).toFixed(2);

  const query = new URLSearchParams({
    pa: cleanUpi,
    pn: merchantName,
    am: cleanAmount,
    cu: "INR",
  }).toString();

  return `intent://pay?${query}#Intent;scheme=upi;package=com.google.android.apps.nbu.paisa.user;end;`;
}

/**
 * Builds Android Chrome Intent URI specifically targeted to Paytm
 */
export function buildPaytmIntentUri({
  merchantUpiId,
  merchantName = MERCHANT_NAME,
  amount,
}: UpiPaymentParams): string {
  const cleanUpi = (merchantUpiId || DEFAULT_MERCHANT_UPI_ID).trim();
  const cleanAmount = Number(amount).toFixed(2);

  const query = new URLSearchParams({
    pa: cleanUpi,
    pn: merchantName,
    am: cleanAmount,
    cu: "INR",
  }).toString();

  return `intent://pay?${query}#Intent;scheme=upi;package=net.one97.paytm;end;`;
}

/**
 * Generates high-contrast, scannable PNG Data URL for the dynamic UPI payment QR
 */
export async function generateUpiQrDataUrl(params: UpiPaymentParams): Promise<string> {
  const uri = buildUpiPaymentUri(params);
  try {
    return await QRCode.toDataURL(uri, {
      errorCorrectionLevel: "M",
      margin: 2,
      width: 320,
      color: {
        dark: "#064e3b", // Deep emerald for brand consistency
        light: "#ffffff",
      },
    });
  } catch (error) {
    console.error("Failed to generate UPI QR code:", error);
    // Fallback black & white QR
    return await QRCode.toDataURL(uri, {
      errorCorrectionLevel: "L",
      margin: 1,
      width: 300,
    });
  }
}

/**
 * Validates standard Indian Bank/UPI 12-digit UTR (Unique Transaction Reference)
 */
export function validateUtrReference(utr: string): boolean {
  const clean = (utr || "").trim();
  // Standard UPI UTRs are 12 digits, but some netbanking ref IDs are alphanumeric (10-22 chars)
  return /^[A-Za-z0-9]{8,24}$/.test(clean);
}

/**
 * Builds app-specific UPI deep link intents for mobile users:
 * - Generic UPI (system app chooser)
 * - Google Pay
 * - PhonePe
 * - Paytm
 * - BHIM
 */
export function buildUpiAppLinks(params: UpiPaymentParams) {
  const genericUri = buildUpiPaymentUri(params);
  const rawQuery = genericUri.replace("upi://pay?", "");

  return {
    generic: genericUri,
    phonepe: `phonepe://pay?${rawQuery}`,
    gpay: `gpay://upi/pay?${rawQuery}`,
    paytm: `paytmmp://pay?${rawQuery}`,
    bhim: `bhim://pay?${rawQuery}`,
  };
}
