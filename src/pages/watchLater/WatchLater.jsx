import React, { useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import dayjs from "dayjs";
import ContentWrapper from "../../components/contentWrapper/ContentWrapper";
import Img from "../../components/lazyLoadImage/img";
import PosterFallback from "../../assets/no-poster.png";
import { useWatchLater } from "../../utils/watchLater";
import { useLanguage } from "../../context/LanguageContext";
import SEO from "../../components/seo/SEO";
import "./WatchLater.scss";

const WatchLater = () => {
  const { isAr } = useLanguage();
  const { items, remove } = useWatchLater();
  const { url } = useSelector((state) => state.home);
  const navigate = useNavigate();
  const token = Cookies.get("authToken");

  useEffect(() => {
    if (!token) {
      toast.error(
        isAr
          ? "يرجى تسجيل الدخول لعرض قائمة المشاهدة لاحقاً"
          : "Please login to view your Watch Later list"
      );
      navigate("/login");
    }
  }, [token, navigate, isAr]);

  if (!token) {
    return null;
  }

  const handleCardClick = (item) => {
    navigate(`/${item.media_type || "movie"}/${item.id}`);
  };

  const handleRemove = (e, id) => {
    e.stopPropagation();
    remove(id);
    toast.success(
      isAr ? "تم الحذف من المشاهدة لاحقاً" : "Removed from Watch Later"
    );
  };

  return (
    <div className="watchLaterPage">
      <SEO
        title={isAr ? "المشاهدة لاحقاً - مترو سينما" : "Watch Later - Metro Cinema"}
        description={
          isAr
            ? "قائمتك السينمائية المحفوظة للمشاهدة لاحقاً على مترو سينما."
            : "Your saved cinematic queue on Metro Cinema."
        }
        url="/watch-later"
      />
      <ContentWrapper>
        <div className="pageHeader">
          <div className="headerLeft">
            <span className="accentTag">{isAr ? "قائمة الانتظار" : "QUEUE"}</span>
            <h1 className="pageTitle">{isAr ? "المشاهدة لاحقاً" : "Watch Later"}</h1>
            <p className="pageSubtitle">
              {isAr
                ? "قائمتك السينمائية الخاصة — الأفلام والمسلسلات المحفوظة لمشاهدتها في وقت لاحق."
                : "Your personal cinematic queue — movies and series saved to watch later."}
            </p>
          </div>
          {items.length > 0 && (
            <div className="headerRight">
              <span className="countBadge">
                {isAr
                  ? `${items.length} ${items.length === 1 ? "عمل محفوظ" : "أعمال محفوظة"}`
                  : `${items.length} titles saved`}
              </span>
            </div>
          )}
        </div>

        {items.length > 0 ? (
          <div className="watchLaterGrid">
            {items.map((item) => {
              const posterUrl = item.poster_path
                ? url.poster + item.poster_path
                : PosterFallback;
              const title = item.title || item.name;
              const year = item.release_date
                ? dayjs(item.release_date).format("YYYY")
                : null;
              const rating = item.vote_average
                ? item.vote_average.toFixed(1)
                : null;

              return (
                <div
                  key={item.id}
                  className="watchLaterCard"
                  onClick={() => handleCardClick(item)}
                >
                  <div className="posterWrapper">
                    <Img className="posterImg" src={posterUrl} />
                    <div className="badgesOverlay">
                      {rating && <span className="ratingBadge">{rating}</span>}
                      <span className="typeBadge">
                        {item.media_type === "tv"
                          ? isAr ? "مسلسل" : "TV"
                          : isAr ? "فيلم" : "MOVIE"}
                      </span>
                    </div>

                    <div className="cardHoverOverlay">
                      <button
                        className="playBtn"
                        onClick={() => handleCardClick(item)}
                      >
                        {isAr ? "شاهد الآن" : "STREAM NOW"}
                      </button>
                    </div>
                  </div>

                  <div className="cardBody">
                    <h3 className="cardTitle" title={title}>
                      {title}
                    </h3>
                    <div className="cardMeta">
                      {year && <span className="year">{year}</span>}
                      <span className="addedDate">
                        {isAr
                          ? `أضيف ${dayjs(item.addedAt).format("D MMM")}`
                          : `Added ${dayjs(item.addedAt).format("MMM D")}`}
                      </span>
                    </div>

                    <div className="cardActions">
                      <button
                        className="actionBtn playAction"
                        onClick={() => handleCardClick(item)}
                      >
                        {isAr ? "تشغيل" : "Play"}
                      </button>
                      <button
                        className="actionBtn removeAction"
                        onClick={(e) => handleRemove(e, item.id)}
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
          <div className="emptyState">
            <div className="emptyQueueTag">{isAr ? "القائمة فارغة" : "QUEUE IS EMPTY"}</div>
            <h2 className="emptyTitle">
              {isAr
                ? "لا توجد أعمال في قائمة المشاهدة لاحقاً"
                : "No titles in your Watch Later list"}
            </h2>
            <p className="emptyDesc">
              {isAr
                ? "هل أعجبك فيلم أو مسلسل وتريد حفظه لسهرة قادمة؟ اضغط على زر (+ لاحقاً) في أي فيلم لإضافته لقائمتك."
                : "Found a movie or TV show you want to save for movie night? Click the \"+ LATER\" button on any movie details page or card to build your queue."}
            </p>
            <div className="emptyActions">
              <button
                className="exploreBtn primary"
                onClick={() => navigate("/explore/movie")}
              >
                {isAr ? "تصفح الأفلام" : "Browse Movies"}
              </button>
              <button
                className="exploreBtn secondary"
                onClick={() => navigate("/explore/tv")}
              >
                {isAr ? "تصفح المسلسلات" : "Browse TV Shows"}
              </button>
            </div>
          </div>
        )}
      </ContentWrapper>
    </div>
  );
};

export default WatchLater;
