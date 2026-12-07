import { Metadata } from "next";
import ShopClient from "./ShopClient";

export const metadata: Metadata = {
  title: "Medical Shop Partner Portal | MED GHAR Siliguri",
  description: "Dedicated pharmacy partner portal for MED GHAR Siliguri to confirm and pack medicine orders.",
  robots: { index: false, follow: false },
};

export default function ShopPage() {
  return <ShopClient />;
}
