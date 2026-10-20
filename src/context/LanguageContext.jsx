// src/context/LanguageContext.jsx
import React, { createContext, useContext, useState, useEffect } from "react";
import { translations } from "../utils/translations";

const LanguageContext = createContext();

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};

export const LanguageProvider = ({ children }) => {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem("metro_lang");
      return saved === "en" || saved === "ar" ? saved : "ar";
    } catch {
      return "ar";
    }
  });

  const [isSwitching, setIsSwitching] = useState(false);
  const [targetLang, setTargetLang] = useState(null);

  const isAr = lang === "ar";
  const isEn = lang === "en";
  const dir = isAr ? "rtl" : "ltr";

  const setLang = (newLang) => {
    if (newLang !== "ar" && newLang !== "en") return;
    if (newLang === lang || isSwitching) return;

    setIsSwitching(true);
    setTargetLang(newLang);
    document.body.classList.add("lang-switching");

    // Smooth transition callback with optional View Transitions API
    const executeSwitch = () => {
      setLangState(newLang);
      try {
        localStorage.setItem("metro_lang", newLang);
      } catch (e) {
        console.error("Failed to save language preference:", e);
      }
    };

    // Midpoint: switch content seamlessly behind the transition flare
    setTimeout(() => {
      if (typeof document !== "undefined" && document.startViewTransition) {
        document.startViewTransition(executeSwitch);
      } else {
        executeSwitch();
      }
    }, 180);

    // Complete transition smoothly
    setTimeout(() => {
      setIsSwitching(false);
      setTargetLang(null);
      document.body.classList.remove("lang-switching");
    }, 480);
  };

  const toggleLang = () => {
    setLang(isAr ? "en" : "ar");
  };

  const t = (key, fallback = "") => {
    return translations[lang]?.[key] ?? translations["en"]?.[key] ?? fallback;
  };

  // Synchronize HTML attributes whenever language changes
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;

    if (isAr) {
      document.body.classList.add("lang-ar");
      document.body.classList.remove("lang-en");
    } else {
      document.body.classList.add("lang-en");
      document.body.classList.remove("lang-ar");
    }
  }, [lang, dir, isAr]);

  const value = {
    lang,
    setLang,
    toggleLang,
    t,
    isAr,
    isEn,
    dir,
    isSwitching,
    targetLang,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export default LanguageContext;
