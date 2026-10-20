// src/pages/profile/Profile.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Cookies from "js-cookie";
import { getAuth, signOut, updateProfile } from "firebase/auth";
import { app } from "../../firebase";
import toast from "react-hot-toast";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

import ContentWrapper from "../../components/contentWrapper/ContentWrapper";
import Img from "../../components/lazyLoadImage/img";
import PosterFallback from "../../assets/no-poster.png";
import {
  getWatchHistory,
  removeWatchHistoryItem,
  clearWatchHistory,
} from "../../utils/watchHistory";
import { useFavorites } from "../../context/FavoritesContext";
import { useWatchLater } from "../../utils/watchLater";
import { useLanguage } from "../../context/LanguageContext";
import SEO from "../../components/seo/SEO";
import "./Profile.scss";

dayjs.extend(relativeTime);

const Profile = () => {
  const { isAr } = useLanguage();
  const navigate = useNavigate();
  const auth = getAuth(app);
  const { url } = useSelector((state) => state.home);
  const { favorites } = useFavorites();
  const { count: watchLaterCount } = useWatchLater();

  const [userName, setUserName] = useState(Cookies.get("userName") || "User");
  const [userEmail, setUserEmail] = useState(Cookies.get("userEmail") || "user@example.com");
  const [history, setHistory] = useState([]);
  const [isEditingName, setIsEditingName] = useState(false);
  const [newDisplayName, setNewDisplayName] = useState(userName);

  const token = Cookies.get("authToken");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    setHistory(getWatchHistory());
  }, [token, navigate]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      Cookies.remove("authToken");
      Cookies.remove("userName");
      Cookies.remove("userEmail");
      toast.success(isAr ? "تم تسجيل الخروج بنجاح" : "Logged out successfully");
      navigate("/login");
    } catch (err) {
      toast.error(isAr ? "حدث خطأ أثناء تسجيل الخروج" : "Error logging out");
    }
  };

  const handleUpdateName = async (e) => {
    e.preventDefault();
    if (!newDisplayName.trim()) return;

    try {
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, {
          displayName: newDisplayName.trim(),
        });
      }
      Cookies.set("userName", newDisplayName.trim(), { expires: 7 });
      setUserName(newDisplayName.trim());
      setIsEditingName(false);
      toast.success(isAr ? "تم تحديث الاسم بنجاح!" : "Name updated successfully!");
    } catch (err) {
      toast.error(isAr ? "فشل تحديث الاسم" : "Failed to update name");
    }
  };

  const handleRemoveHistoryItem = (id, mediaType) => {
    const updated = removeWatchHistoryItem(id, mediaType);
    setHistory(updated);
    toast.success(isAr ? "تم الحذف من سجل المشاهدة" : "Removed from watch history");
  };

  const handleClearAllHistory = () => {
    const confirmMsg = isAr
      ? "هل أنت متأكد من رغبتك في مسح كامل سجل المشاهدة؟"
      : "Are you sure you want to clear your entire watch history?";
    if (window.confirm(confirmMsg)) {
      clearWatchHistory();
      setHistory([]);
      toast.success(isAr ? "تم مسح سجل المشاهدة" : "Watch history cleared");
    }
  };

  const getInitials = (name) => {
    if (!name) return "MC";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div className="profilePage">
      <SEO
        title={isAr ? `حسابي - ${userName}` : `My Profile - ${userName}`}
        description={
          isAr
            ? "الملف الشخصي وسجل المشاهدة وقوائم السينما على مترو سينما."
            : "User profile, streaming history and saved cinema lists on Metro Cinema."
        }
        url="/profile"
      />
      <ContentWrapper>
        <div className="profileWrapper">
          {/* User Profile Card */}
          <div className="profileHeroCard">
            <div className="profileAvatarBadge">
              {getInitials(userName)}
            </div>

            <div className="profileDetails">
              <div className="badgeRow">
                <span className="memberBadge">
                  {isAr ? "عضوية مترو سينما VIP" : "METRO CINEMA VIP"}
                </span>
                <span className="statusDot">{isAr ? "نشط" : "ACTIVE"}</span>
              </div>

              {!isEditingName ? (
                <div className="nameRow">
                  <h1 className="profileName">{userName}</h1>
                  <button
                    className="editBtn"
                    onClick={() => setIsEditingName(true)}
                  >
                    {isAr ? "تعديل الاسم" : "Edit Name"}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleUpdateName} className="nameEditForm">
                  <input
                    type="text"
                    value={newDisplayName}
                    onChange={(e) => setNewDisplayName(e.target.value)}
                    placeholder={isAr ? "أدخل الاسم المعروض" : "Enter display name"}
                    autoFocus
                  />
                  <button type="submit" className="saveBtn">
                    {isAr ? "حفظ" : "Save"}
                  </button>
                  <button
                    type="button"
                    className="cancelBtn"
                    onClick={() => {
                      setIsEditingName(false);
                      setNewDisplayName(userName);
                    }}
                  >
                    {isAr ? "إلغاء" : "Cancel"}
                  </button>
                </form>
              )}

              <p className="profileEmail">{userEmail}</p>
            </div>

            <div className="profileActions">
              <button className="logoutBtn" onClick={handleLogout}>
                {isAr ? "تسجيل الخروج" : "Logout"}
              </button>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="statsGrid">
            <div className="statCard">
              <span className="statLabel">{isAr ? "سجل المشاهدة" : "RECENTLY WATCHED"}</span>
              <span className="statValue">{history.length}</span>
              <span className="statHint">
                {isAr ? "أفلام ومسلسلات تمت مشاهدتها" : "Movies & Series Streams"}
              </span>
            </div>

            <div
              className="statCard clickable"
              onClick={() => navigate("/wishlist")}
            >
              <span className="statLabel">{isAr ? "قائمتي المفضلة" : "MY WISHLIST"}</span>
              <span className="statValue">
                {Object.keys(favorites || {}).length}
              </span>
              <span className="statHint">
                {isAr ? "أعمال محفوظة" : "Saved Favorites"}
              </span>
            </div>

            <div
              className="statCard clickable"
              onClick={() => navigate("/watch-later")}
            >
              <span className="statLabel">{isAr ? "المشاهدة لاحقاً" : "WATCH LATER"}</span>
              <span className="statValue">{watchLaterCount}</span>
              <span className="statHint">
                {isAr ? "أعمال في الانتظار" : "Queued Titles"}
              </span>
            </div>

            <div className="statCard">
              <span className="statLabel">{isAr ? "نوع العضوية" : "MEMBERSHIP TIER"}</span>
              <span className="statValue">{isAr ? "غير محدود VIP" : "Unlimited"}</span>
              <span className="statHint">
                {isAr ? "وصول كامل وفائق السرعة" : "Full High-Speed Access"}
              </span>
            </div>
          </div>

          {/* Recently Watched History Section */}
          <div className="historySection">
            <div className="historyHeader">
              <div className="titleGroup">
                <h2 className="historyTitle">
                  {isAr ? "شوهد مؤخراً" : "Recently Watched"}
                </h2>
                <span className="historyCount">
                  {isAr
                    ? `${history.length} ${history.length === 1 ? "عمل" : "أعمال"}`
                    : `${history.length} ${history.length === 1 ? "title" : "titles"}`}
                </span>
              </div>

              {history.length > 0 && (
                <button
                  className="clearHistoryBtn"
                  onClick={handleClearAllHistory}
                >
                  {isAr ? "مسح السجل" : "Clear History"}
                </button>
              )}
            </div>

            {history.length > 0 ? (
              <div className="historyGrid">
                {history.map((item) => {
                  const posterUrl = item.poster_path
                    ? url.poster + item.poster_path
                    : PosterFallback;

                  return (
                    <div
                      key={`${item.mediaType}-${item.id}`}
                      className="historyCard"
                      onClick={() => navigate(`/${item.mediaType}/${item.id}`)}
                    >
                      <div className="historyPoster">
                        <Img src={posterUrl} />
                        <span className="mediaBadge">
                          {item.mediaType === "tv"
                            ? item.season
                              ? `TV S${item.season}:E${item.episode}`
                              : isAr ? "مسلسل" : "TV SHOW"
                            : isAr ? "فيلم" : "MOVIE"}
                        </span>
                        <div className="resumeOverlay">
                          <span className="resumeText">
                            {isAr ? "متابعة" : "RESUME"}
                          </span>
                        </div>
                      </div>

                      <div className="historyInfo">
                        <h4 className="itemTitle" title={item.title}>
                          {item.title}
                        </h4>
                        <span className="watchedTime">
                          {dayjs(item.watchedAt).fromNow()}
                        </span>

                        <div className="cardButtons">
                          <button
                            className="cardActionBtn play"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/${item.mediaType}/${item.id}`);
                            }}
                          >
                            {isAr ? "مشاهدة" : "Watch"}
                          </button>
                          <button
                            className="cardActionBtn remove"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveHistoryItem(item.id, item.mediaType);
                            }}
                          >
                            {isAr ? "حذف" : "Remove"}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="emptyHistory">
                <h3>{isAr ? "لا يوجد سجل مشاهدة بعد" : "No watch history yet"}</h3>
                <p>
                  {isAr
                    ? "ابدأ بمشاهدة الأفلام والمسلسلات وسيجري تتبع نشاطك هنا لتتمكن من المتابعة فوراً."
                    : "Start watching movies or TV series and your streaming activity will appear here so you can pick up right where you left off."}
                </p>
                <button
                  className="exploreBtn"
                  onClick={() => navigate("/explore/movie")}
                >
                  {isAr ? "استكشف الأفلام الشائعة" : "Explore Trending Movies"}
                </button>
              </div>
            )}
          </div>
        </div>
      </ContentWrapper>
    </div>
  );
};

export default Profile;
