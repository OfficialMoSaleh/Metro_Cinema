import React, { useState } from "react";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import { useFavorites } from "../../context/FavoritesContext";
import { useWatchLater } from "../../utils/watchLater";
import { useLanguage } from "../../context/LanguageContext";
import Img from "../lazyLoadImage/img";
import PosterFallback from "../../assets/no-poster.png";
import { MiniSpinner } from "../avata/Avata";
import "./style.scss";

const MovieCard = ({ data, fromSearch, mediaType }) => {
  const { isAr } = useLanguage();
  const { url, genres } = useSelector((state) => state.home);
  const navigate = useNavigate();
  const { favorites, toggleFavorite } = useFavorites();
  const { isSaved: isWatchLater, toggle: toggleWatchLater } = useWatchLater();
  const [isLoadingFav, setIsLoadingFav] = useState(false);

  const posterUrl = data?.poster_path
    ? url.poster + data.poster_path
    : PosterFallback;

  const targetMediaType = data?.media_type || mediaType || "movie";

  const handleCardClick = (e) => {
    e.stopPropagation();
    const token = Cookies.get("authToken");
    if (!token) {
      toast.error(
        isAr
          ? "يرجى تسجيل الدخول للمشاهدة"
          : "Please login to view details and stream"
      );
      navigate("/login");
      return;
    }
    navigate(`/${targetMediaType}/${data.id}`);
  };

  const handleFavoriteClick = async (e) => {
    e.stopPropagation();
    const token = Cookies.get("authToken");
    if (!token) {
      toast.error(
        isAr
          ? "يرجى تسجيل الدخول لحفظ الفيلم في المفضلة"
          : "Please login to save to favorites"
      );
      navigate("/login");
      return;
    }

    setIsLoadingFav(true);
    try {
      await toggleFavorite(data, navigate);
    } catch (error) {
      console.error("Error toggling favorite:", error);
    } finally {
      setIsLoadingFav(false);
    }
  };

  const isInLater = data?.id ? isWatchLater(data.id) : false;

  const handleWatchLaterClick = (e) => {
    e.stopPropagation();
    const token = Cookies.get("authToken");
    if (!token) {
      toast.error(
        isAr
          ? "يرجى تسجيل الدخول للحفظ في المشاهدة لاحقاً"
          : "Please login to save to Watch Later"
      );
      navigate("/login");
      return;
    }
    toggleWatchLater({
      id: data.id,
      title: data.title || data.name,
      name: data.name || data.title,
      poster_path: data.poster_path,
      media_type: targetMediaType,
      vote_average: data.vote_average,
      release_date: data.release_date || data.first_air_date,
    });
  };

  if (!data) return null;

  const isFavorite = !!favorites[data.id];
  const rating = data.vote_average ? data.vote_average.toFixed(1) : null;
  const releaseYear = data.release_date || data.first_air_date
    ? dayjs(data.release_date || data.first_air_date).format("YYYY")
    : null;
  const rawGenre = data.genre_ids?.[0] ? genres?.[data.genre_ids[0]]?.name : null;
  const genreId = data.genre_ids?.[0];
  const GENRE_MAP = {
    28: "أكشن", 12: "مغامرة", 16: "أنمي", 35: "كوميديا", 80: "جريمة",
    99: "وثائقي", 18: "دراما", 10751: "عائلي", 14: "فانتازيا", 36: "تاريخي",
    27: "رعب", 10402: "موسيقي", 9648: "غموض", 10749: "رومانسي", 878: "خيال علمي",
    10770: "تلفزيوني", 53: "إثارة", 10752: "حرب", 37: "ويسترن",
    10759: "أكشن ومغامرات", 10762: "أطفال", 10765: "خيال وفانتازيا"
  };
  const firstGenre = rawGenre
    ? isAr
      ? (GENRE_MAP[genreId] || rawGenre)
      : rawGenre
    : null;

  return (
    <div className="movieCard" onClick={handleCardClick}>
      <div className="posterBlock">
        <Img className="posterImg" src={posterUrl} />

        {/* Top Badges */}
        <div className="topBadges">
          {rating && (
            <span className="ratingBadge">{rating}</span>
          )}
          <span className="typeBadge">
            {targetMediaType === "tv"
              ? isAr ? "مسلسل" : "TV"
              : isAr ? "فيلم" : "MOVIE"}
          </span>
        </div>

        {/* Hover Action Overlay */}
        <div className="cardHoverOverlay">
          <button
            className="quickWatchBtn"
            onClick={handleCardClick}
          >
            {isAr ? "شاهد الآن" : "STREAM NOW"}
          </button>

          <div className="quickActionsRow">
            <button
              className={`actionTextBtn fav ${isFavorite ? "active" : ""}`}
              onClick={handleFavoriteClick}
              disabled={isLoadingFav}
              title={
                isAr
                  ? isFavorite ? "إزالة من المفضلة" : "إضافة للمفضلة"
                  : isFavorite ? "Remove from Wishlist" : "Save to Wishlist"
              }
            >
              {isLoadingFav ? (
                <MiniSpinner />
              ) : isFavorite ? (
                isAr ? "محفوظ" : "SAVED"
              ) : (
                isAr ? "+ المفضلة" : "+ WISH"
              )}
            </button>
            <button
              className={`actionTextBtn later ${isInLater ? "active" : ""}`}
              onClick={handleWatchLaterClick}
              title={
                isAr
                  ? isInLater ? "إزالة من المشاهدة لاحقاً" : "إضافة للمشاهدة لاحقاً"
                  : isInLater ? "Remove from Watch Later" : "Add to Watch Later"
              }
            >
              {isInLater
                ? isAr ? "في القائمة" : "QUEUED"
                : isAr ? "+ لاحقاً" : "+ LATER"}
            </button>
            <button
              className="actionTextBtn details"
              onClick={handleCardClick}
            >
              {isAr ? "تفاصيل" : "INFO"}
            </button>
          </div>
        </div>
      </div>

      <div className="textBlock">
        <div className="title" title={data.title || data.name}>
          {data.title || data.name}
        </div>
        <div className="metaRow">
          {releaseYear && <span className="year">{releaseYear}</span>}
          {firstGenre && <span className="genreTag">{firstGenre}</span>}
        </div>
      </div>
    </div>
  );
};

export default MovieCard;
