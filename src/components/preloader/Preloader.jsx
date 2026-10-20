import React, { useState, useEffect } from "react";
import logo from "../../assets/Black_Modern_Business_Logo-removebg-preview.png";
import { useLanguage } from "../../context/LanguageContext";
import "./Preloader.scss";

const Preloader = ({ isReady }) => {
  const { isAr } = useLanguage();
  const [shouldRender, setShouldRender] = useState(true);
  const [fading, setFading] = useState(false);
  const [progress, setProgress] = useState(15);
  const [statusText, setStatusText] = useState(
    isAr ? "جاري تهيئة منصة المشاهدة..." : "INITIALIZING CINEMA FEED..."
  );

  useEffect(() => {
    if (isReady) return;
    // Simulated realistic progress steps while assets load
    const timer1 = setTimeout(() => {
      setProgress((p) => Math.max(p, 45));
      setStatusText(isAr ? "معايرة محركات البث فائق الجودة 4K..." : "CALIBRATING 4K STREAM ENGINES...");
    }, 350);

    const timer2 = setTimeout(() => {
      setProgress((p) => Math.max(p, 75));
      setStatusText(isAr ? "تحميل مكتبة الأفلام والمسلسلات..." : "LOADING MOVIE DIRECTORY...");
    }, 700);

    const timer3 = setTimeout(() => {
      setProgress((p) => Math.max(p, 90));
      setStatusText(isAr ? "تجهيز الواجهة السينمائية..." : "PREPARING USER INTERFACE...");
    }, 1050);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [isReady, isAr]);

  useEffect(() => {
    if (isReady) {
      setProgress(100);
      setStatusText(isAr ? "أهلاً بك في مترو سينما" : "WELCOME TO METRO CINEMA");
      const fadeTimer = setTimeout(() => {
        setFading(true);
      }, 400);

      const unmountTimer = setTimeout(() => {
        setShouldRender(false);
      }, 1000);

      return () => {
        clearTimeout(fadeTimer);
        clearTimeout(unmountTimer);
      };
    }
  }, [isReady, isAr]);

  if (!shouldRender) return null;

  return (
    <div className={`metroPreloader ${fading ? "fadeOut" : ""}`}>
      {/* Ambient background glows */}
      <div className="ambientGlow primaryGlow" />
      <div className="ambientGlow secondaryGlow" />

      <div className="preloaderContent">
        {/* Glowing Logo Container */}
        <div className="logoWrapper">
          <div className="pulseRing ringOne" />
          <div className="pulseRing ringTwo" />
          <img
            src={logo}
            alt="Metro Cinema"
            className="brandLogo"
          />
        </div>

        {/* Brand Text */}
        <div className="brandTitles">
          <h1 className="brandName">{isAr ? "مترو سينما" : "METRO CINEMA"}</h1>
          <span className="brandTagline">{isAr ? "منصتك السينمائية الأولى للمشاهدة والتحميل" : "PREMIUM STREAMING PLATFORM"}</span>
        </div>

        {/* Progress Tracker */}
        <div className="progressTrack">
          <div
            className="progressBar"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Live Status and Percent */}
        <div className="statusRow">
          <span className="statusText">{statusText}</span>
          <span className="progressPercent">{progress}%</span>
        </div>
      </div>
    </div>
  );
};

export default Preloader;
