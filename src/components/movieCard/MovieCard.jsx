import React, { useState } from "react";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import { useFavorites } from "../../context/FavoritesContext";
import { useWatchLater } from "../../utils/watchLater";
import Img from "../lazyLoadImage/img";
import PosterFallback from "../../assets/no-poster.png";
import { MiniSpinner } from "../avata/Avata";
import "./style.scss";

const MovieCard = ({ data, fromSearch, mediaType }) => {
  const { url, genres } = useSelector((state) => state.home);
  const navigate = useNavigate();
  const { favorites, toggleFavorite } = useFavorites();
  const { isSaved: isWatchLater, toggle: toggleWatchLater } = useWatchLater();
  const [isLoadingFav, setIsLoadingFav] = useState(false);

  const posterUrl = data.poster_path
    ? url.poster + data.poster_path
    : PosterFallback;

  const targetMediaType = data.media_type || mediaType || "movie";

  const handleCardClick = (e) => {
    e.stopPropagation();
    const token = Cookies.get("authToken");
    if (!token) {
      toast.error("Please login to view details and stream");
      navigate("/login");
      return;
    }
    navigate(`/${targetMediaType}/${data.id}`);
  };

  const handleFavoriteClick = async (e) => {
    e.stopPropagation();
    const token = Cookies.get("authToken");
    if (!token) {
      toast.error("Please login to save to favorites");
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

  const isInLater = isWatchLater(data.id);

  const handleWatchLaterClick = (e) => {
    e.stopPropagation();
    const token = Cookies.get("authToken");
    if (!token) {
      toast.error("Please login to save to Watch Later");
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

  const isFavorite = !!favorites[data.id];
  const rating = data.vote_average ? data.vote_average.toFixed(1) : null;
  const releaseYear = data.release_date || data.first_air_date
    ? dayjs(data.release_date || data.first_air_date).format("YYYY")
    : null;
  const firstGenre = data.genre_ids?.[0] && genres?.[data.genre_ids[0]]?.name;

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
            {targetMediaType === "tv" ? "TV" : "MOVIE"}
          </span>
        </div>

        {/* Hover Action Overlay */}
        <div className="cardHoverOverlay">
          <button
            className="quickWatchBtn"
            onClick={handleCardClick}
          >
            STREAM NOW
          </button>

          <div className="quickActionsRow">
            <button
              className={`actionTextBtn fav ${isFavorite ? "active" : ""}`}
              onClick={handleFavoriteClick}
              disabled={isLoadingFav}
              title={isFavorite ? "Remove from Wishlist" : "Save to Wishlist"}
            >
              {isLoadingFav ? <MiniSpinner /> : isFavorite ? "SAVED" : "+ WISH"}
            </button>
            <button
              className={`actionTextBtn later ${isInLater ? "active" : ""}`}
              onClick={handleWatchLaterClick}
              title={isInLater ? "Remove from Watch Later" : "Add to Watch Later"}
            >
              {isInLater ? "QUEUED" : "+ LATER"}
            </button>
            <button
              className="actionTextBtn details"
              onClick={handleCardClick}
            >
              INFO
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
