# MEDGHAR Siliguri — 1-Day Local Medicine Delivery

MEDGHAR is a Next.js + TypeScript web application built for **Siliguri** local pharmacies offering **1-day doorstep medicine delivery** (Sevoke Road, Hakim Para, Pradhan Nagar, Hill Cart Road, Ashram Para, Matigara, Shivmandir, Salugara, Bhaktinagar), complete catalog search + unlisted medicine requests, cart & checkout with GPS geolocation, and **instant WhatsApp & Email order alerts** with the full medicine list and delivery address.

## Features

- **MEDGHAR Brand & Logo**: Custom SVG logo blending a home roof ("Ghar") and medical cross ("Med").
- **1-Day Local Delivery**: Local area & pincode delivery checker (`src/data/medicines.ts`), express 4-hour / evening / next-morning delivery slots, and free delivery above ₹499.
- **All Medicines Available**: Searchable categorized catalog (Fever & Pain, Cold & Cough, Gastric, Diabetes, Heart & BP, Vitamins, Antibiotics Rx, Skin & First Aid, Baby Care) plus a **Request Any Unlisted Medicine** modal so customers can order any medicine.
- **Cart & Checkout (`src/components/CartDrawer.tsx`)**: Add/remove items, adjust quantities, choose Cash or UPI on Delivery, and place orders.
- **WhatsApp & Email Notifications (`src/lib/notifications.ts`)**:
  - **WhatsApp**: Supports Twilio WhatsApp API, Meta WhatsApp Cloud API, CallMeBot (free personal WhatsApp alert), and always includes a 1-click `wa.me` formatted order slip fallback.
  - **Email**: Supports Nodemailer SMTP (including Gmail App Password) and Resend API with a styled HTML itemized medicine list.
- **Dedicated Admin Panel (`/admin`)**: Separate tracking dashboard with live KPI cards (total orders, today's orders, preparing, out for delivery, delivered, total order value), search & slot/status filters, CSV export, clickable customer phone/WhatsApp/Google Maps GPS pin links, 1-click alert resend, order deletion, auto-sync polling, and optional `ADMIN_PASSCODE` lock.
- **Owner Order & Alert Desk (`/orders`)**: Quick order log view linked to the full Admin Panel.

## Notification Setup (`.env.local`)

Copy `.env.example` to `.env.local` and fill in your shop details:

```bash
cp .env.example .env.local
```

1. **Shop Owner Contact**:
   - `OWNER_WHATSAPP_NUMBER=91XXXXXXXXXX` (country code + 10 digits, no `+`)
   - `OWNER_EMAIL=yourshop@gmail.com`
2. **Automatic Email (Gmail SMTP example)**:
   - Turn on 2-Step Verification on Google Account → create an App Password.
   - Set `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_USER=yourshop@gmail.com`, `SMTP_PASS=your-16-char-app-password`.
   - Alternatively, set `RESEND_API_KEY`.
3. **Automatic WhatsApp**:
   - Configure **Twilio** (`TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_FROM`), **Meta WhatsApp Cloud API** (`WHATSAPP_CLOUD_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`), or **CallMeBot** (`CALLMEBOT_PHONE`, `CALLMEBOT_APIKEY`).

## Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` for the storefront and `http://localhost:3000/orders` for the Owner Order Desk.
