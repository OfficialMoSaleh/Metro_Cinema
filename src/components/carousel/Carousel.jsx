import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import dayjs from "dayjs";

import { useFavorites } from "../../context/FavoritesContext";
import { useWatchLater } from "../../utils/watchLater";
import { useLanguage } from "../../context/LanguageContext";
import ContentWrapper from "../contentWrapper/ContentWrapper";
import Img from "../lazyLoadImage/img";
import PosterFallback from "../../assets/no-poster.png";
import { MiniSpinner } from "../avata/Avata";
import "./style.scss";

const Carousel = ({ data, loading, endpoint, title }) => {
  const { isAr } = useLanguage();
  const carouselContainer = useRef();
  const { url, genres } = useSelector((state) => state.home);
  const navigate = useNavigate();
  const { favorites, toggleFavorite } = useFavorites();
  const { isSaved: isWatchLater, toggle: toggleWatchLater } = useWatchLater();
  const [loadingFavMap, setLoadingFavMap] = useState({});

  const navigation = (direction) => {
    const container = carouselContainer.current;
    if (!container) return;
    const step = container.offsetWidth - 100;
    const factor = isAr
      ? (direction === "prev" ? step : -step)
      : (direction === "prev" ? -step : step);

    container.scrollBy({
      left: factor,
      behavior: "smooth",
    });
  };

  const skItem = () => {
    return (
      <div className="skeletonItem">
        <div className="posterBlock skeleton"></div>
        <div className="textBlock">
          <div className="title skeleton"></div>
          <div className="date skeleton"></div>
        </div>
      </div>
    );
  };

  const handleCardClick = (itemId, mediaType) => {
    const token = Cookies.get("authToken");
    if (!token) {
      toast.error("Please login to view details and stream");
      navigate("/login");
      return;
    }
    navigate(`/${mediaType || endpoint || "movie"}/${itemId}`);
  };

  const handleFavoriteClick = async (e, item) => {
    e.stopPropagation();
    const token = Cookies.get("authToken");
    if (!token) {
      toast.error("Please login to save to favorites");
      navigate("/login");
      return;
    }

    setLoadingFavMap((prev) => ({ ...prev, [item.id]: true }));
    try {
      await toggleFavorite(item, navigate);
    } catch (error) {
      console.error("Error toggling favorite:", error);
    } finally {
      setLoadingFavMap((prev) => ({ ...prev, [item.id]: false }));
    }
  };

  return (
    <div className="carousel">
      <ContentWrapper>
        <div className="carouselHeader">
          {title && <div className="carouselTitle">{title}</div>}
          <div className="carouselControls">
            <button
              className="carouselNavBtn"
              onClick={() => navigation("prev")}
              aria-label="Previous items"
            >
              {isAr ? "السابق" : "PREV"}
            </button>
            <button
              className="carouselNavBtn"
              onClick={() => navigation("next")}
              aria-label="Next items"
            >
              {isAr ? "التالي" : "NEXT"}
            </button>
          </div>
        </div>

        {!loading ? (
          <div className="carouselItems" ref={carouselContainer}>
            {data?.map((item) => {
              const posterUrl = item.poster_path
                ? url.poster + item.poster_path
                : PosterFallback;
              const isFavorite = !!favorites[item.id];
              const isLoadingFav = !!loadingFavMap[item.id];
              const isInLater = isWatchLater(item.id);
              const itemMediaType = item.media_type || item.mediaType || endpoint || "movie";
              const rating = item.vote_average ? item.vote_average.toFixed(1) : null;
              const releaseYear = item.release_date || item.first_air_date
                ? dayjs(item.release_date || item.first_air_date).format("YYYY")
                : null;
              const firstGenre = item.genre_ids?.[0] && genres?.[item.genre_ids[0]]?.name;

              return (
                <div
                  key={item.id}
                  className="carouselItem"
                  onClick={() => handleCardClick(item.id, itemMediaType)}
                >
                  <div className="posterBlock">
                    <Img src={posterUrl} />

                    {/* Top Badges */}
                    <div className="topBadges">
                      {rating && (
                        <span className="ratingBadge">
                          {rating}
                        </span>
                      )}
                      <span className="typeBadge">
                        {itemMediaType === "tv" ? "TV" : "MOVIE"}
                      </span>
                    </div>

                    {/* Hover Cinema Action Layer */}
                    <div className="cardHoverOverlay">
                      <button
                        className="quickWatchBtn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCardClick(item.id, itemMediaType);
                        }}
                      >
                        STREAM NOW
                      </button>

                      <div className="quickActionsRow">
                        <button
                          className={`actionTextBtn fav ${isFavorite ? "active" : ""}`}
                          onClick={(e) => handleFavoriteClick(e, item)}
                          disabled={isLoadingFav}
                          title={isFavorite ? "Remove from Wishlist" : "Save to Wishlist"}
                        >
                          {isLoadingFav ? (
                            <MiniSpinner />
                          ) : isFavorite ? (
                            "SAVED"
                          ) : (
                            "+ WISH"
                          )}
                        </button>
                        <button
                          className={`actionTextBtn later ${isInLater ? "active" : ""}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            const token = Cookies.get("authToken");
                            if (!token) {
                              toast.error("Please login to save to Watch Later");
                              navigate("/login");
                              return;
                            }
                            toggleWatchLater({
                              id: item.id,
                              title: item.title || item.name,
                              name: item.name || item.title,
                              poster_path: item.poster_path,
                              media_type: itemMediaType,
                              vote_average: item.vote_average,
                              release_date: item.release_date || item.first_air_date,
                            });
                          }}
                          title={isInLater ? "Remove from Watch Later" : "Add to Watch Later"}
                        >
                          {isInLater ? "QUEUED" : "+ LATER"}
                        </button>
                        <button
                          className="actionTextBtn details"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCardClick(item.id, itemMediaType);
                          }}
                        >
                          INFO
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Card Info Below Poster */}
                  <div className="textBlock">
                    <div className="title" title={item.title || item.name}>
                      {item.title || item.name}
                    </div>

                    <div className="metaRow">
                      {releaseYear && <span className="year">{releaseYear}</span>}
                      {firstGenre && <span className="genreTag">{firstGenre}</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="loadingSkeleton">
            {skItem()}
            {skItem()}
            {skItem()}
            {skItem()}
            {skItem()}
          </div>
        )}
      </ContentWrapper>
    </div>
  );
};

export default Carousel;
