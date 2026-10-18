// src/pages/wishlist/Wishlist.jsx
import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import Cookies from "js-cookie";
import dayjs from "dayjs";
import toast from "react-hot-toast";

import { db } from "../../firebase";
import Img from "../../components/lazyLoadImage/img";
import ContentWrapper from "../../components/contentWrapper/ContentWrapper";
import PosterFallback from "../../assets/no-poster.png";
import { useFavorites } from "../../context/FavoritesContext";
import { MovieGridSkeleton } from "../../components/skeleton/MovieCardSkeleton";
import "./Wishlist.scss";

const Wishlist = () => {
  const { toggleFavorite } = useFavorites();
  const { url } = useSelector((state) => state.home);
  const navigate = useNavigate();
  const [favoriteMovies, setFavoriteMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState({});
  const token = Cookies.get("authToken");

  const loadFavoriteMovies = async () => {
    const userEmail = Cookies.get("userEmail");
    const currentToken = Cookies.get("authToken");
    if (!currentToken || !userEmail) {
      setFavoriteMovies([]);
      setLoading(false);
      return;
    }
    try {
      const userDocRef = doc(db, "favorites", userEmail);
      const userDoc = await getDoc(userDocRef);
      if (userDoc.exists()) {
        const movies = userDoc.data().movies || [];
        const adaptedMovies = movies.map((movie) => ({
          id: movie.itemId || movie.id,
          title: movie.title || movie.name,
          name: movie.name || movie.title,
          poster_path: movie.posterPath || movie.poster_path,
          media_type: movie.mediaType || movie.media_type || "movie",
          vote_average: movie.vote_average,
          release_date: movie.release_date || (movie.addedAt ? movie.addedAt.split("T")[0] : null),
          addedAt: movie.addedAt || new Date().toISOString(),
        }));
        setFavoriteMovies(adaptedMovies);
      } else {
        setFavoriteMovies([]);
      }
    } catch (error) {
      console.error("Error loading favorites:", error);
      setFavoriteMovies([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCardClick = (movie) => {
    const currentToken = Cookies.get("authToken");
    if (currentToken) {
      navigate(`/${movie.media_type || "movie"}/${movie.id}`);
    } else {
      toast.error("Please login to view details");
      navigate("/login");
    }
  };

  const handleRemoveFavorite = (movie) => async (e) => {
    e.stopPropagation();
    setRemoving((prev) => ({ ...prev, [movie.id]: true }));
    try {
      await toggleFavorite(
        {
          id: movie.id,
          title: movie.title,
          name: movie.title,
          poster_path: movie.poster_path,
          media_type: movie.media_type,
        },
        navigate
      );
      await loadFavoriteMovies();
    } catch (error) {
      console.error("Error removing favorite:", error);
    } finally {
      setRemoving((prev) => ({ ...prev, [movie.id]: false }));
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    loadFavoriteMovies();
  }, [token]);

  return (
    <div className="wishlistPage">
      <ContentWrapper>
        <div className="pageHeader">
          <div className="headerLeft">
            <span className="accentTag">FAVORITES</span>
            <h1 className="pageTitle">My Wishlist</h1>
            <p className="pageSubtitle">
              Your handpicked cinema collection — all your favorite movies and series in one place.
            </p>
          </div>
          {!loading && favoriteMovies.length > 0 && (
            <div className="headerRight">
              <span className="countBadge">
                {favoriteMovies.length} {favoriteMovies.length === 1 ? "title saved" : "titles saved"}
              </span>
            </div>
          )}
        </div>

        {loading ? (
          <MovieGridSkeleton count={10} />
        ) : favoriteMovies.length > 0 ? (
          <div className="wishlistGrid">
            {favoriteMovies.map((movie) => {
              const posterUrl = movie.poster_path
                ? url.poster + movie.poster_path
                : PosterFallback;
              const isRemoving = removing[movie.id];
              const title = movie.title || movie.name;
              const year = movie.release_date
                ? dayjs(movie.release_date).format("YYYY")
                : null;
              const rating = movie.vote_average
                ? Number(movie.vote_average).toFixed(1)
                : null;

              return (
                <div
                  key={movie.id}
                  className="wishlistCard"
                  onClick={() => handleCardClick(movie)}
                >
                  <div className="posterWrapper">
                    <Img className="posterImg" src={posterUrl} />
                    <div className="badgesOverlay">
                      {rating && <span className="ratingBadge">{rating}</span>}
                      <span className="typeBadge">
                        {movie.media_type === "tv" ? "TV" : "MOVIE"}
                      </span>
                    </div>

                    <div className="cardHoverOverlay">
                      <button
                        className="playBtn"
                        onClick={() => handleCardClick(movie)}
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
                        {movie.addedAt
                          ? `Added ${dayjs(movie.addedAt).format("MMM D")}`
                          : "Saved"}
                      </span>
                    </div>

                    <div className="cardActions">
                      <button
                        className="actionBtn playAction"
                        onClick={() => handleCardClick(movie)}
                      >
                        Play
                      </button>
                      <button
                        className="actionBtn removeAction"
                        onClick={handleRemoveFavorite(movie)}
                        disabled={isRemoving}
                      >
                        {isRemoving ? "Removing..." : "Remove"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="emptyState">
            <div className="emptyQueueTag">WISHLIST IS EMPTY</div>
            <h2 className="emptyTitle">Your wishlist is currently empty</h2>
            <p className="emptyDesc">
              Explore our vast library of movies and TV shows and tap "+ Favorites" or the bookmark button to save them here.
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

export default Wishlist;
