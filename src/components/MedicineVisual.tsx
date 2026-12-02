"use client";

import React from "react";

interface MedicineVisualProps {
  dosageForm: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

function getMedicineImagePath(dosageForm: string): string {
  const form = (dosageForm || "").toLowerCase();
  if (form.includes("capsule")) return "/images/medicines/capsule.jpg";
  if (form.includes("syrup") || form.includes("liquid")) return "/images/medicines/syrup.jpg";
  if (form.includes("drop")) return "/images/medicines/drops.jpg";
  if (form.includes("gel") || form.includes("cream")) return "/images/medicines/cream.jpg";
  if (form.includes("device") || form.includes("strip")) return "/images/medicines/device.jpg";
  if (form.includes("care")) return "/images/medicines/care.jpg";
  return "/images/medicines/tablet.jpg";
}

/**
 * Renders a studio product photo for the medicine based on its dosage form.
 */
export function MedicineVisual({
  dosageForm,
  size = "md",
  className = "",
}: MedicineVisualProps) {
  const src = getMedicineImagePath(dosageForm);

  const sizeClasses =
    size === "sm"
      ? "h-11 w-11 rounded-xl p-1"
      : size === "lg"
      ? "h-20 w-20 rounded-2xl p-1.5"
      : "h-28 w-full rounded-xl p-2";

  return (
    <div
      className={`flex items-center justify-center bg-white border border-slate-100 overflow-hidden ${sizeClasses} ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={dosageForm || "Medicine"}
        loading="lazy"
        className="h-full w-full object-contain"
      />
    </div>
  );
}
