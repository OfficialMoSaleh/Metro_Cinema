// src/components/languageTransition/LanguageTransition.jsx
import React from "react";
import { useLanguage } from "../../context/LanguageContext";
import "./LanguageTransition.scss";

const LanguageTransition = () => {
  const { isSwitching, targetLang } = useLanguage();

  if (!isSwitching) return null;

  const isSwitchingToAr = targetLang === "ar";

  return (
    <div
      className={`languageTransitionOverlay ${
        isSwitchingToAr ? "to-ar" : "to-en"
      }`}
      aria-live="polite"
      aria-label="Changing language"
    >
      {/* Background cinematic vignette & blur */}
      <div className="cinematicBackdrop" />

      {/* Anamorphic cinema light streak sweep */}
      <div className="anamorphicBeam" />

      {/* Central Creative Holographic Pill */}
      <div className="transitionPillCard">
        <div className="pulseRing" />

        <div className="pillHeader">
          <span className="modeTag">
            {isSwitchingToAr ? "METRO CINEMA AR" : "METRO CINEMA EN"}
          </span>
          <span className="pulseDot" />
        </div>

        <div className="pillBody">
          <h2 className="targetLanguageTitle">
            {isSwitchingToAr ? "العربية" : "ENGLISH"}
          </h2>
          <p className="transitionStatusText">
            {isSwitchingToAr
              ? "جارِ تحويل الواجهة والخطوط..."
              : "Switching layout & fonts..."}
          </p>
        </div>

        {/* Laser Loading Bar */}
        <div className="laserProgressTrack">
          <div className="laserProgressFill" />
        </div>
      </div>
    </div>
  );
};

export default LanguageTransition;
