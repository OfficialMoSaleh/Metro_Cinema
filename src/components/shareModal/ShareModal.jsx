import React, { useState } from "react";
import toast from "react-hot-toast";
import "./ShareModal.scss";

// Smart Share & Mobile QR Modal component for Metro Cinema

const ShareModal = ({ show, setShow, title, overview, poster, mediaType, id }) => {
  const [copied, setCopied] = useState(false);

  if (!show) return null;

  const currentUrl = typeof window !== "undefined" ? window.location.href : "";
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(
    currentUrl
  )}&color=f89e00&bgcolor=020c1b&margin=8`;

  const handleCopyLink = () => {
    try {
      navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      toast.success("Copied to clipboard! تم نسخ الرابط");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Failed to copy link");
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Metro Cinema | ${title}`,
          text: `شاهد ${title} مترجم على مترو سينما:`,
          url: currentUrl,
        });
      } catch (err) {
        if (err.name !== "AbortError") {
          toast.error("Sharing failed");
        }
      }
    } else {
      handleCopyLink();
    }
  };

  const shareText = encodeURIComponent(`شاهد ${title} مترجم على مترو سينما:\n${currentUrl}`);

  return (
    <div className="shareModalOverlay" onClick={() => setShow(false)}>
      <div className="shareModalCard" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modalHeader">
          <div className="headerLeft">
            <div className="modalBadge">
              <span className="arBadgePart">مشاركة الفيلم</span>
              <span className="badgeDot">•</span>
              <span className="enBadgePart">SMART SHARE</span>
            </div>
            <h3 className="modalTitle">
              <span className="titleArLabel">مشاركة: </span>
              <span className="titleMainText">{title}</span>
            </h3>
          </div>
          <button className="closeBtn" onClick={() => setShow(false)}>
            <span className="closeAr">إغلاق</span>
            <span className="closeEn">CLOSE</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="modalBody">
          {/* Section 1: Mobile QR Code */}
          <div className="qrSection">
            <div className="qrWrapper">
              <img
                src={qrCodeUrl}
                alt={`QR code for ${title}`}
                className="qrImage"
                loading="lazy"
              />
              <span className="qrBadge">SCAN & WATCH</span>
            </div>

            <div className="qrInfo">
              <div className="infoBadge">
                <span className="arPart">المشاهدة على الموبايل</span>
                <span className="enPart">MOBILE SYNC</span>
              </div>
              <h4 className="qrTitle">المتابعة الفورية على الهاتف</h4>
              <p className="qrDesc">
                وجّه كاميرا هاتفك أو قارئ QR لمسح الرمز ومتابعة المشاهدة فوراً بدون الحاجة لإعادة البحث.
              </p>
              <span className="subNote">
                Works with iPhone Camera, Android Lens & any QR scanner.
              </span>
            </div>
          </div>

          {/* Section 2: Direct Link Copy */}
          <div className="copyLinkSection">
            <div className="sectionLabelRow">
              <span className="labelAr">رابط الفيلم المباشر</span>
              <span className="labelEn">PAGE URL</span>
            </div>
            <div className="copyInputRow">
              <input
                type="text"
                readOnly
                value={currentUrl}
                className="urlInput"
                onClick={(e) => e.target.select()}
              />
              <button
                className={`copyBtn ${copied ? "copied" : ""}`}
                onClick={handleCopyLink}
              >
                <span className="btnAr">{copied ? "تم النسخ" : "نسخ الرابط"}</span>
                <span className="btnEn">{copied ? "COPIED" : "COPY LINK"}</span>
              </button>
            </div>
          </div>

          {/* Section 3: Social Sharing Hub */}
          <div className="socialShareSection">
            <div className="sectionLabelRow">
              <span className="labelAr">المشاركة عبر شبكات التواصل</span>
              <span className="labelEn">SOCIAL NETWORKS</span>
            </div>
            <div className="socialButtonsGrid">
              <a
                href={`https://api.whatsapp.com/send?text=${shareText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="socialShareBtn whatsapp"
              >
                <span className="btnAr">واتساب</span>
                <span className="btnEn">WhatsApp</span>
              </a>

              <a
                href={`https://t.me/share/url?url=${encodeURIComponent(currentUrl)}&text=${encodeURIComponent(`شاهد ${title} مترجم على مترو سينما`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="socialShareBtn telegram"
              >
                <span className="btnAr">تيليجرام</span>
                <span className="btnEn">Telegram</span>
              </a>

              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`مشاهدة ${title} مترجم على مترو سينما:`)}&url=${encodeURIComponent(currentUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="socialShareBtn twitter"
              >
                <span className="btnAr">تويتر</span>
                <span className="btnEn">Twitter / X</span>
              </a>

              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="socialShareBtn facebook"
              >
                <span className="btnAr">فيسبوك</span>
                <span className="btnEn">Facebook</span>
              </a>

              {typeof navigator !== "undefined" && typeof navigator.share === "function" && (
                <button
                  className="socialShareBtn native"
                  onClick={handleNativeShare}
                >
                  <span className="btnAr">مشاركة الهاتف</span>
                  <span className="btnEn">Device Share</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
