"use client";

import React from "react";

interface MedicineVisualProps {
  dosageForm: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * Renders a clean, pharmacy-grade product illustration based on medicine dosage form.
 */
export function MedicineVisual({
  dosageForm,
  size = "md",
  className = "",
}: MedicineVisualProps) {
  const form = (dosageForm || "").toLowerCase();

  const sizeClasses =
    size === "sm"
      ? "h-11 w-11 rounded-xl p-1.5"
      : size === "lg"
      ? "h-20 w-20 rounded-2xl p-3"
      : "h-24 w-full rounded-xl p-3";

  if (form.includes("capsule")) {
    return (
      <div
        className={`flex items-center justify-center bg-sky-50 border border-sky-100 ${sizeClasses} ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 80 56" className="h-full w-auto max-h-14" fill="none">
          <rect x="6" y="6" width="68" height="44" rx="8" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="2" />
          <g transform="rotate(-22 26 28)">
            <rect x="14" y="21" width="24" height="12" rx="6" fill="#0284C7" />
            <path d="M26 21h6a6 6 0 0 1 0 12h-6V21z" fill="#38BDF8" />
          </g>
          <g transform="rotate(-22 52 28)">
            <rect x="40" y="21" width="24" height="12" rx="6" fill="#0EA5E9" />
            <path d="M52 21h6a6 6 0 0 1 0 12h-6V21z" fill="#E0F2FE" />
          </g>
        </svg>
      </div>
    );
  }

  if (form.includes("syrup") || form.includes("liquid")) {
    return (
      <div
        className={`flex items-center justify-center bg-amber-50 border border-amber-100 ${sizeClasses} ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 64 64" className="h-full w-auto max-h-16" fill="none">
          <rect x="24" y="6" width="16" height="8" rx="2" fill="#D97706" />
          <rect x="26" y="14" width="12" height="6" fill="#F59E0B" />
          <path d="M20 22a6 6 0 0 1 6-6h12a6 6 0 0 1 6 6v30a6 6 0 0 1-6 6H26a6 6 0 0 1-6-6V22z" fill="#92400E" />
          <rect x="22" y="28" width="20" height="20" rx="2" fill="#FFFBEB" />
          <path d="M32 33v10M27 38h10" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  if (form.includes("drop")) {
    return (
      <div
        className={`flex items-center justify-center bg-cyan-50 border border-cyan-100 ${sizeClasses} ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 64 64" className="h-full w-auto max-h-16" fill="none">
          <path d="M28 8h8l2 10h-12l2-10z" fill="#0891B2" />
          <rect x="23" y="18" width="18" height="6" rx="2" fill="#06B6D4" />
          <rect x="20" y="24" width="24" height="30" rx="6" fill="#FFFFFF" stroke="#A5F3FC" strokeWidth="2" />
          <path d="M32 32c3.5 4.2 5 6.8 5 9a5 5 0 0 1-10 0c0-2.2 1.5-4.8 5-9z" fill="#0891B2" />
        </svg>
      </div>
    );
  }

  if (form.includes("gel") || form.includes("cream")) {
    return (
      <div
        className={`flex items-center justify-center bg-rose-50 border border-rose-100 ${sizeClasses} ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 80 56" className="h-full w-auto max-h-14" fill="none">
          <rect x="8" y="21" width="10" height="14" rx="2" fill="#E11D48" />
          <path d="M18 18l44-4v28l-44-4V18z" fill="#FFFFFF" stroke="#FECDD3" strokeWidth="2" />
          <rect x="62" y="12" width="8" height="32" rx="2" fill="#FB7185" />
          <path d="M34 28h14M41 21v14" stroke="#E11D48" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  if (form.includes("device") || form.includes("strip")) {
    return (
      <div
        className={`flex items-center justify-center bg-indigo-50 border border-indigo-100 ${sizeClasses} ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 64 64" className="h-full w-auto max-h-16" fill="none">
          <rect x="14" y="10" width="36" height="44" rx="8" fill="#FFFFFF" stroke="#C7D2FE" strokeWidth="2" />
          <rect x="20" y="16" width="24" height="14" rx="3" fill="#EEF2FF" />
          <path d="M24 23h4l2-3 3 6 2-3h5" stroke="#4F46E5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="32" cy="42" r="5" fill="#4F46E5" />
        </svg>
      </div>
    );
  }

  if (form.includes("care")) {
    return (
      <div
        className={`flex items-center justify-center bg-teal-50 border border-teal-100 ${sizeClasses} ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 64 64" className="h-full w-auto max-h-16" fill="none">
          <rect x="10" y="16" width="44" height="36" rx="7" fill="#FFFFFF" stroke="#99F6E4" strokeWidth="2" />
          <path d="M24 16v-4a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v4" stroke="#0D9488" strokeWidth="2.5" />
          <path d="M32 26v16M24 34h16" stroke="#0D9488" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  // Default: Tablet blister strip
  return (
    <div
      className={`flex items-center justify-center bg-[#ECF9F5] border border-emerald-100 ${sizeClasses} ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 80 56" className="h-full w-auto max-h-14" fill="none">
        <rect x="8" y="6" width="64" height="44" rx="8" fill="#FFFFFF" stroke="#A7F3D0" strokeWidth="2" />
        <circle cx="24" cy="20" r="6" fill="#10B981" />
        <circle cx="40" cy="20" r="6" fill="#34D399" />
        <circle cx="56" cy="20" r="6" fill="#10B981" />
        <circle cx="24" cy="36" r="6" fill="#34D399" />
        <circle cx="40" cy="36" r="6" fill="#10B981" />
        <circle cx="56" cy="36" r="6" fill="#34D399" />
      </svg>
    </div>
  );
}
