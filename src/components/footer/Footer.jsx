import React from "react";
import { Link } from "react-router-dom";
import ContentWrapper from "../contentWrapper/ContentWrapper";
import "./style.scss";

const Footer = () => {
  return (
    <footer className="footer">
      <ContentWrapper>
        <div className="footerTop">
          <div className="footerBrand">
            <span className="brandBadge">METRO CINEMA</span>
            <p className="brandDesc">
              Your ultimate streaming destination for discovering trending movies, binge-worthy TV series, and tracking your personal cinema watchlist with high-speed streaming playback.
            </p>
          </div>

          <div className="footerNav">
            <div className="footerCol">
              <h4>Explore</h4>
              <ul>
                <li><Link to="/explore/movie">Movies</Link></li>
                <li><Link to="/explore/tv">TV Shows</Link></li>
                <li><Link to="/">Trending Now</Link></li>
              </ul>
            </div>

            <div className="footerCol">
              <h4>My Space</h4>
              <ul>
                <li><Link to="/wishlist">My Wishlist</Link></li>
                <li><Link to="/profile">Profile & History</Link></li>
                <li><Link to="/login">Account Access</Link></li>
              </ul>
            </div>

            <div className="footerCol">
              <h4>Connect</h4>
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
            &copy; 2026 <strong>Metro Cinema</strong>. Designed & Developed by Mohamed Saleh. All rights reserved.
          </p>
          <div className="legalLinks">
            <span>Terms of Service</span>
            <span>&bull;</span>
            <span>Privacy Policy</span>
            <span>&bull;</span>
            <span>DMCA</span>
          </div>
        </div>
      </ContentWrapper>
    </footer>
  );
};

export default Footer;