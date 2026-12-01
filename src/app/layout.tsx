import type { Metadata } from "next";
import "./globals.css";
import { DELIVERY_PROMISE, DELIVERY_PROMISE_FULL } from "@/lib/delivery-config";
import { LanguageProvider } from "@/components/LanguageContext";

export const metadata: Metadata = {
  title: "MED GHAR — Local Medicine Delivery in Siliguri | Within 12 Hours",
  description:
    "Get your medicines delivered within 12 hours in our serviceable areas in Siliguri (Sevoke Road, Pradhan Nagar, Hakim Para, Matigara, Shivmandir). Genuine medicines, licensed pharmacist dispensing, Cash on Delivery & Dynamic UPI QR.",
  keywords: [
    "medicine delivery siliguri",
    "online pharmacy siliguri",
    "med ghar",
    "12 hour medicine delivery siliguri",
    "dolo 650 siliguri",
    "pharmacy sevoke road",
    "chemist pradhan nagar siliguri",
  ],
  metadataBase: new URL("https://www.medghar.in"),
  openGraph: {
    title: "MED GHAR Siliguri — Delivery Within 12 Hours",
    description: "Local online pharmacy delivery across Siliguri within 12 hours. Cash on Delivery & UPI Dynamic QR.",
    url: "https://www.medghar.in",
    siteName: "MED GHAR",
    locale: "en_IN",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pharmacySchema = {
    "@context": "https://schema.org",
    "@type": "Pharmacy",
    name: "MED GHAR",
    url: "https://www.medghar.in",
    logo: "https://www.medghar.in/logo.png",
    description: "Local online pharmacy and medicine delivery platform serving Siliguri, West Bengal within 12 hours.",
    areaServed: {
      "@type": "AdministrativeArea",
      name: "Siliguri, West Bengal, India",
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Siliguri",
      addressRegion: "West Bengal",
      postalCode: "734001",
      addressCountry: "IN",
    },
    paymentAccepted: "Cash on Delivery, UPI Dynamic QR Code",
    priceRange: "₹",
  };

  return (
    <html lang="en" className="h-full">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(pharmacySchema) }}
        />
      </head>
      <body className="min-h-full bg-[#060D0B] text-slate-100 antialiased selection:bg-emerald-500 selection:text-slate-950">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
