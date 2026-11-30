import { NextResponse } from "next/server";
import { getEffectiveNotificationConfig } from "@/lib/notification-config";
import fs from "fs";
import path from "path";

export async function GET() {
  try {
    const config = await getEffectiveNotificationConfig();
    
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
      merchantUpiId: config.merchantUpiId || "8250170240@ybl",
      ownerShopName: config.ownerShopName || "MEDGHAR Siliguri Pharmacy",
      merchantName: "VISHAL RAJ SINGH",
      customPaymentQrUrl: config.customPaymentQrUrl || staticQrPath || null,
    });
  } catch {
    return NextResponse.json({
      merchantUpiId: "8250170240@ybl",
      ownerShopName: "MEDGHAR Siliguri Pharmacy",
      merchantName: "VISHAL RAJ SINGH",
      customPaymentQrUrl: null,
    });
  }
}
