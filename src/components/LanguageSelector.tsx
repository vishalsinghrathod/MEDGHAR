"use client";

import React, { useEffect, useRef, useState } from "react";
import { Languages, Check, ChevronDown, Pill } from "lucide-react";
import { LANGUAGE_OPTIONS } from "@/lib/i18n";
import { useLanguage } from "./LanguageContext";

interface LanguageSelectorProps {
  theme?: "dark" | "light";
}

export function LanguageSelector({ theme = "dark" }: LanguageSelectorProps) {
  const { language, setLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const activeOption =
    LANGUAGE_OPTIONS.find((opt) => opt.code === language) || LANGUAGE_OPTIONS[0];

  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const isLight = theme === "light";

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t.meta.selectLanguage}
        className={`inline-flex h-9 items-center gap-1 md:gap-1.5 rounded-xl border px-2 md:px-2.5 text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
          isLight
            ? "border-slate-200 bg-white text-slate-700 hover:border-emerald-400 hover:bg-emerald-50/60 shadow-2xs"
            : "border-emerald-500/25 bg-[#0C1D18] text-slate-200 hover:border-emerald-400/50 hover:bg-[#122A22]"
        }`}
      >
        <Languages className={`h-3.5 w-3.5 shrink-0 ${isLight ? "text-emerald-600" : "text-emerald-400"}`} />
        <span className="md:hidden font-bold">{activeOption.shortCode}</span>
        <span className="hidden md:inline max-w-[70px] truncate font-semibold">
          {activeOption.nativeName}
        </span>
        <ChevronDown
          className={`h-3 w-3 shrink-0 transition-transform ${open ? "rotate-180" : ""} ${
            isLight ? "text-slate-400" : "text-slate-400"
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t.meta.selectLanguage}
          className={`animate-modal-pop absolute left-1/2 -translate-x-1/2 sm:left-auto sm:right-0 sm:translate-x-0 mt-2 w-60 max-w-[calc(100vw-1.5rem)] rounded-2xl border p-2 shadow-2xl z-50 ${
            isLight
              ? "border-slate-200 bg-white text-slate-800"
              : "border-emerald-500/30 bg-[#091D17] text-slate-100"
          }`}
        >
          <div
            className={`px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider border-b mb-1 ${
              isLight
                ? "text-slate-500 border-slate-100"
                : "text-emerald-400 border-emerald-500/20"
            }`}
          >
            {t.meta.selectLanguage}
          </div>

          <div className="space-y-1">
            {LANGUAGE_OPTIONS.map((option) => {
              const selected = option.code === language;
              return (
                <button
                  key={option.code}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    setLanguage(option.code);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition cursor-pointer ${
                    selected
                      ? isLight
                        ? "bg-emerald-50 text-emerald-800 font-bold border border-emerald-200"
                        : "bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/35"
                      : isLight
                      ? "hover:bg-slate-50 text-slate-700"
                      : "hover:bg-white/5 text-slate-200"
                  }`}
                >
                  <div className="min-w-0">
                    <span className="block text-xs font-bold leading-tight">
                      {option.nativeName}
                    </span>
                    <span
                      className={`block text-[10px] ${
                        isLight ? "text-slate-500" : "text-slate-400"
                      }`}
                    >
                      {option.label}
                    </span>
                  </div>
                  {selected && (
                    <Check
                      className={`h-4 w-4 shrink-0 ${
                        isLight ? "text-emerald-600" : "text-emerald-400"
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div
            className={`mt-2 rounded-xl border px-2.5 py-2 text-[10px] leading-snug flex items-start gap-1.5 ${
              isLight
                ? "border-slate-200 bg-slate-50 text-slate-600"
                : "border-emerald-500/20 bg-[#06130F] text-emerald-200/80"
            }`}
          >
            <Pill className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
            <span>{t.meta.englishMedsNote}</span>
          </div>
        </div>
      )}
    </div>
  );
}
