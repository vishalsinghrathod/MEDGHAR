import { NextResponse } from "next/server";
import { getEffectiveNotificationConfig } from "@/lib/notification-config";
import { extractMobileFromUpiId } from "@/lib/upi-qr";
import fs from "fs";
import path from "path";

export async function GET() {
  try {
    const config = await getEffectiveNotificationConfig();
    const merchantUpiId = config.merchantUpiId || "8250170240@ybl";
    const upiMobile = extractMobileFromUpiId(merchantUpiId);
    const rawWa = (config.ownerWhatsappNumber || "").replace(/[^\d]/g, "");
    const isRealWa = rawWa.length >= 10 && rawWa !== "919876543210";
    const supportWhatsapp = isRealWa
      ? rawWa.length === 10
        ? `91${rawWa}`
        : rawWa
      : `91${upiMobile}`;
    const supportPhone = supportWhatsapp.slice(-10);

    // Check if custom static QR image file exists in public/
    let staticQrPath: string | null = null;
    const possibleFiles = ["payment-qr.png", "payment-qr.jpg", "custom-qr.png", "upi-qr.png"];
    for (const filename of possibleFiles) {
      const fullPath = path.join(process.cwd(), "public", filename);
      if (fs.existsSync(fullPath)) {
        staticQrPath = `/${filename}`;
        break;
      }
    }

    return NextResponse.json({
      merchantUpiId,
      ownerShopName: config.ownerShopName || "MEDGHAR Siliguri Pharmacy",
      merchantName: "VISHAL RAJ SINGH",
      supportWhatsapp,
      supportPhone,
      customPaymentQrUrl: config.customPaymentQrUrl || staticQrPath || null,
    });
  } catch {
    return NextResponse.json({
      merchantUpiId: "8250170240@ybl",
      ownerShopName: "MEDGHAR Siliguri Pharmacy",
      merchantName: "VISHAL RAJ SINGH",
      supportWhatsapp: "918250170240",
      supportPhone: "8250170240",
      customPaymentQrUrl: null,
    });
  }
}
