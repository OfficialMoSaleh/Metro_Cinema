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
import { useLanguage } from "../../context/LanguageContext";
import { MovieGridSkeleton } from "../../components/skeleton/MovieCardSkeleton";
import "./Wishlist.scss";

const Wishlist = () => {
  const { isAr } = useLanguage();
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
            <span className="accentTag">{isAr ? "المفضلة" : "FAVORITES"}</span>
            <h1 className="pageTitle">{isAr ? "أعمالي المفضلة" : "My Wishlist"}</h1>
            <p className="pageSubtitle">
              {isAr
                ? "مجموعتك السينمائية المختارة — جميع أفلامك ومسلسلاتك المفضلة المحفوظة في مكان واحد."
                : "Your handpicked cinema collection — all your favorite movies and series in one place."}
            </p>
          </div>
          {!loading && favoriteMovies.length > 0 && (
            <div className="headerRight">
              <span className="countBadge">
                {favoriteMovies.length} {isAr ? "عملاً محفوظاً" : (favoriteMovies.length === 1 ? "title saved" : "titles saved")}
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
                        {isAr ? "مشاهدة الآن" : "STREAM NOW"}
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
                          ? (isAr ? `أضيف ${dayjs(movie.addedAt).format("D MMM")}` : `Added ${dayjs(movie.addedAt).format("MMM D")}`)
                          : (isAr ? "محفوظ" : "Saved")}
                      </span>
                    </div>

                    <div className="cardActions">
                      <button
                        className="actionBtn playAction"
                        onClick={() => handleCardClick(movie)}
                      >
                        {isAr ? "تشغيل" : "Play"}
                      </button>
                      <button
                        className="actionBtn removeAction"
                        onClick={handleRemoveFavorite(movie)}
                        disabled={isRemoving}
                      >
                        {isRemoving ? (isAr ? "جاري الحذف..." : "Removing...") : (isAr ? "حذف" : "Remove")}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="emptyState">
            <div className="emptyQueueTag">{isAr ? "قائمة المفضلة فارغة" : "WISHLIST IS EMPTY"}</div>
            <h2 className="emptyTitle">{isAr ? "لم تقم بإضافة أي أعمال للمفضلة بعد" : "Your wishlist is currently empty"}</h2>
            <p className="emptyDesc">
              {isAr
                ? "تصفح مكتبة الأفلام والمسلسلات الضخمة واضغط على زر (+ المفضلة) لحفظها هنا والعودة إليها في أي وقت."
                : "Explore our vast library of movies and TV shows and tap '+ Favorites' or the bookmark button to save them here."}
            </p>
            <div className="emptyActions">
              <button
                className="exploreBtn primary"
                onClick={() => navigate("/explore/movie")}
              >
                {isAr ? "استكشاف الأفلام" : "Browse Movies"}
              </button>
              <button
                className="exploreBtn secondary"
                onClick={() => navigate("/explore/tv")}
              >
                {isAr ? "استكشاف المسلسلات" : "Browse TV Shows"}
              </button>
            </div>
          </div>
        )}
      </ContentWrapper>
    </div>
  );
};

export default Wishlist;
