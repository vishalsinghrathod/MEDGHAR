import React from "react";

interface MedgharLogoProps {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
}

export function MedgharLogo({ size = "md", showTagline = true }: MedgharLogoProps) {
  const iconDim = size === "sm" ? 34 : size === "lg" ? 46 : 40;
  const titleClass =
    size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl";

  return (
    <div className="inline-flex items-center gap-2 sm:gap-2.5 select-none min-w-0">
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-xs w-8 h-8 sm:w-9 sm:h-9"
      >
        <defs>
          <linearGradient id="medgharBg" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0B6E58" />
            <stop offset="100%" stopColor="#064E3B" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="44" height="44" rx="13" fill="url(#medgharBg)" />
        {/* Home roof silhouette ("Ghar") */}
        <path
          d="M11 22.5L24 11.5L37 22.5"
          stroke="#A7F3D0"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* House body */}
        <path
          d="M14.5 21.5V34.5C14.5 35.6046 15.3954 36.5 16.5 36.5H31.5C32.6046 36.5 33.5 35.6046 33.5 34.5V21.5"
          fill="#FFFFFF"
          fillOpacity="0.12"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Medical Cross inside home ("Med") */}
        <path
          d="M24 22.5V31.5M19.5 27H28.5"
          stroke="#FFFFFF"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {/* Fast 1-day pulse dot */}
        <circle cx="36" cy="12" r="3.5" fill="#34D399" stroke="#065F46" strokeWidth="1.5" className="animate-pulse" />
      </svg>

      <div className="leading-none min-w-0">
        <div className={`font-extrabold tracking-tight text-slate-900 ${titleClass}`}>
          MED<span className="text-[#0B6E58]">GHAR</span>
        </div>
        {showTagline && (
          <div className="mt-0.5 text-[9px] sm:text-[10px] font-semibold tracking-[0.06em] sm:tracking-[0.14em] text-[#0B6E58] uppercase truncate">
            Siliguri • 1-Day
          </div>
        )}
      </div>
    </div>
  );
}
