import React from "react";
import { useLanguage } from "../../context/LanguageContext";
import "./LanguageSwitcher.scss";

const LanguageSwitcher = ({ className = "" }) => {
  const { lang, isAr, setLang, isSwitching } = useLanguage();

  return (
    <div
      className={`languageSwitcher ${className} ${isSwitching ? "switching" : ""}`}
      role="group"
      aria-label="Language Selector"
    >
      <button
        type="button"
        disabled={isSwitching}
        className={`langBtn ${isAr ? "active" : ""}`}
        onClick={() => setLang("ar")}
        title="التحويل للغة العربية"
      >
        عربي
      </button>
      <span className="langDivider">|</span>
      <button
        type="button"
        disabled={isSwitching}
        className={`langBtn ${!isAr ? "active" : ""}`}
        onClick={() => setLang("en")}
        title="Switch to English"
      >
        EN
      </button>
    </div>
  );
};

export default LanguageSwitcher;
