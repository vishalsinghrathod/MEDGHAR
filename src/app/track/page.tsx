import { Suspense } from "react";
import TrackOrderClient from "./TrackOrderClient";

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm font-semibold text-slate-500">
          Loading order tracking...
        </div>
      }
    >
      <TrackOrderClient />
    </Suspense>
  );
}
