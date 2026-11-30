import { Suspense } from "react";
import TrackOrderClient from "../track/TrackOrderClient";

export default function OrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm font-semibold text-slate-500">
          Loading order history...
        </div>
      }
    >
      <TrackOrderClient />
    </Suspense>
  );
}
