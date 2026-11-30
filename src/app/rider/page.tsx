import { Metadata } from "next";
import RiderClient from "./RiderClient";

export const metadata: Metadata = {
  title: "Rider Delivery Portal | MED GHAR Siliguri",
  description: "Dedicated delivery agent portal for MED GHAR 12-hour medicine fulfillment in Siliguri.",
  robots: { index: false, follow: false },
};

export default function RiderPage() {
  return <RiderClient />;
}
