import React from "react";
import { Link } from "react-router-dom";
import ContentWrapper from "../contentWrapper/ContentWrapper";
import { useLanguage } from "../../context/LanguageContext";
import "./style.scss";

const Footer = () => {
  const { t, isAr } = useLanguage();

  return (
    <footer className="footer">
      <ContentWrapper>
        <div className="footerTop">
          <div className="footerBrand">
            <span className="brandBadge">{t("brandName", "METRO CINEMA")}</span>
            <p className="brandDesc">
              {t("footerDesc", "Your ultimate streaming destination for discovering trending movies, binge-worthy TV series, and tracking your personal cinema watchlist with high-speed streaming playback.")}
            </p>
          </div>

          <div className="footerNav">
            <div className="footerCol">
              <h4>{t("footerExplore", "Explore")}</h4>
              <ul>
                <li><Link to="/explore/movie">{t("navMovies", "Movies")}</Link></li>
                <li><Link to="/explore/tv">{t("navTV", "TV Shows")}</Link></li>
                <li><Link to="/">{t("sectionTrending", "Trending Now")}</Link></li>
              </ul>
            </div>

            <div className="footerCol">
              <h4>{t("footerMySpace", "My Space")}</h4>
              <ul>
                <li><Link to="/wishlist">{t("navWishlist", "My Wishlist")}</Link></li>
                <li><Link to="/profile">{t("navProfile", "Profile & History")}</Link></li>
                <li><Link to="/login">{t("navLogin", "Account Access")}</Link></li>
              </ul>
            </div>

            <div className="footerCol">
              <h4>{t("footerConnect", "Connect")}</h4>
              <div className="socialTextPills">
                <a href="https://github.com" target="_blank" rel="noreferrer" className="pill">
                  GITHUB
                </a>
                <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="pill">
                  LINKEDIN
                </a>
                <a href="https://twitter.com" target="_blank" rel="noreferrer" className="pill">
                  TWITTER
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="footerBottom">
          <p className="copyText">
            &copy; 2026 <strong>Metro Cinema</strong>. {t("footerDesignedBy", "Designed & Developed by Mohamed Saleh")}. {t("footerCopyright", "All rights reserved.")}
          </p>
          <div className="legalLinks">
            <span>{t("footerTerms", "Terms of Service")}</span>
            <span>&bull;</span>
            <span>{t("footerPrivacy", "Privacy Policy")}</span>
            <span>&bull;</span>
            <span>DMCA</span>
          </div>
        </div>
      </ContentWrapper>
    </footer>
  );
};

export default Footer;