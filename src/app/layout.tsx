import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MEDGHAR Siliguri — 1-Day Local Medicine Delivery",
  description:
    "Order genuine medicines in Siliguri (Sevoke Road, Pradhan Nagar, Matigara, Shivmandir, Hakim Para & nearby areas) with guaranteed 1-day doorstep delivery and instant WhatsApp & Email order alerts.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full bg-[#060d0b] text-slate-100 antialiased">{children}</body>
    </html>
  );
}
