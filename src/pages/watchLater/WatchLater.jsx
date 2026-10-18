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
import "./WatchLater.scss";

const WatchLater = () => {
  const { items, remove } = useWatchLater();
  const { url } = useSelector((state) => state.home);
  const navigate = useNavigate();
  const token = Cookies.get("authToken");

  useEffect(() => {
    if (!token) {
      toast.error("Please login to view your Watch Later list");
      navigate("/login");
    }
  }, [token, navigate]);

  if (!token) {
    return null;
  }

  const handleCardClick = (item) => {
    navigate(`/${item.media_type || "movie"}/${item.id}`);
  };

  const handleRemove = (e, id) => {
    e.stopPropagation();
    remove(id);
  };

  return (
    <div className="watchLaterPage">
      <ContentWrapper>
        <div className="pageHeader">
          <div className="headerLeft">
            <span className="accentTag">QUEUE</span>
            <h1 className="pageTitle">Watch Later</h1>
            <p className="pageSubtitle">
              Your personal cinematic queue — movies and series saved to watch later.
            </p>
          </div>
          {items.length > 0 && (
            <div className="headerRight">
              <span className="countBadge">{items.length} titles saved</span>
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
                        {item.media_type === "tv" ? "TV" : "MOVIE"}
                      </span>
                    </div>

                    <div className="cardHoverOverlay">
                      <button
                        className="playBtn"
                        onClick={() => handleCardClick(item)}
                      >
                        STREAM NOW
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
                        Added {dayjs(item.addedAt).format("MMM D")}
                      </span>
                    </div>

                    <div className="cardActions">
                      <button
                        className="actionBtn playAction"
                        onClick={() => handleCardClick(item)}
                      >
                        Play
                      </button>
                      <button
                        className="actionBtn removeAction"
                        onClick={(e) => handleRemove(e, item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="emptyState">
            <div className="emptyQueueTag">QUEUE IS EMPTY</div>
            <h2 className="emptyTitle">No titles in your Watch Later list</h2>
            <p className="emptyDesc">
              Found a movie or TV show you want to save for movie night? Click the
              "+ LATER" button on any movie details page or card to build your queue.
            </p>
            <div className="emptyActions">
              <button
                className="exploreBtn primary"
                onClick={() => navigate("/explore/movie")}
              >
                Browse Movies
              </button>
              <button
                className="exploreBtn secondary"
                onClick={() => navigate("/explore/tv")}
              >
                Browse TV Shows
              </button>
            </div>
          </div>
        )}
      </ContentWrapper>
    </div>
  );
};

export default WatchLater;
