"use client";

import React, { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from "react";
import {
  SupportedLanguage,
  TRANSLATIONS,
  TranslationDictionary,
} from "@/lib/i18n";

const STORAGE_KEY = "medghar_language";
const LANGUAGE_EVENT = "medghar-language-change";

interface LanguageContextValue {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: TranslationDictionary;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: "en",
  setLanguage: () => {},
  t: TRANSLATIONS.en,
});

function isValidLanguage(val: string | null): val is SupportedLanguage {
  return val === "en" || val === "hi" || val === "bn" || val === "ne";
}

function getClientSnapshot(): SupportedLanguage {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isValidLanguage(saved)) return saved;
  } catch {
    // Ignore storage errors
  }
  return "en";
}

function getServerSnapshot(): SupportedLanguage {
  return "en";
}

function subscribe(callback: () => void): () => void {
  const handleChange = () => callback();
  window.addEventListener("storage", handleChange);
  window.addEventListener(LANGUAGE_EVENT, handleChange);
  return () => {
    window.removeEventListener("storage", handleChange);
    window.removeEventListener(LANGUAGE_EVENT, handleChange);
  };
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const language = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((lang: SupportedLanguage) => {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
      document.documentElement.lang = lang;
      window.dispatchEvent(new Event(LANGUAGE_EVENT));
    } catch {
      // Ignore storage errors
    }
  }, []);

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t: TRANSLATIONS[language],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
