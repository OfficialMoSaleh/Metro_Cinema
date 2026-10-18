import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import Cookies from "js-cookie";
import { getAuth, signOut } from "firebase/auth";
import { app } from "../../firebase";
import ContentWrapper from "../contentWrapper/ContentWrapper";
import logo from "../../assets/Black_Modern_Business_Logo-removebg-preview.png";
import PosterFallback from "../../assets/no-poster.png";
import toast from "react-hot-toast";
import { useFavorites } from "../../context/FavoritesContext";
import { fetchDataFromApi } from "../../utils/api";
import MovieRoulette from "../movieRoulette/MovieRoulette";
import "./style.scss";

const Header = () => {
  const { setFavorites } = useFavorites();
  const [show, setShow] = useState("top");
  const [lastScrollY, setLastScrollY] = useState(0);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [query, setQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userName, setUserName] = useState("");

  // Live Search Autocomplete state
  const [liveResults, setLiveResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchTimeoutRef = useRef(null);

  // Movie Roulette Modal state
  const [showRoulette, setShowRoulette] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const auth = getAuth(app);

  useEffect(() => {
    const token = Cookies.get("authToken");
    setIsAuthenticated(!!token);
    setUserName(Cookies.get("userName") || "");
  }, [location]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  useEffect(() => {
    const controlNavbar = () => {
      if (window.scrollY > 160) {
        setShow(window.scrollY > lastScrollY && !mobileMenu ? "hide" : "show");
      } else {
        setShow("top");
      }
      setLastScrollY(window.scrollY);
    };
    window.addEventListener("scroll", controlNavbar);
    return () => window.removeEventListener("scroll", controlNavbar);
  }, [lastScrollY, mobileMenu]);

  // Handle live search as user types
  const handleSearchChange = (e) => {
    const val = e.target.value;
    setQuery(val);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (val.trim().length > 1) {
      setIsSearching(true);
      searchTimeoutRef.current = setTimeout(() => {
        fetchDataFromApi(`/search/multi?query=${encodeURIComponent(val.trim())}&page=1`)
          .then((res) => {
            if (res?.results) {
              setLiveResults(res.results.slice(0, 6));
            } else {
              setLiveResults([]);
            }
            setIsSearching(false);
          })
          .catch(() => {
            setLiveResults([]);
            setIsSearching(false);
          });
      }, 250);
    } else {
      setLiveResults([]);
      setIsSearching(false);
    }
  };

  const searchQueryHandler = (event) => {
    if (event.key === "Enter" && query.trim().length > 0) {
      navigate(`/search/${query.trim()}`);
      setShowSearch(false);
      setLiveResults([]);
    }
  };

  const handleLiveResultClick = (item) => {
    setShowSearch(false);
    setLiveResults([]);
    if (item.media_type === "person") {
      navigate(`/person/${item.id}`);
      return;
    }
    const token = Cookies.get("authToken");
    if (!token) {
      toast.error("Please login to view details and stream");
      navigate("/login");
      return;
    }
    navigate(`/${item.media_type || "movie"}/${item.id}`);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      Cookies.remove("authToken");
      Cookies.remove("userName");
      Cookies.remove("userEmail");
      setIsAuthenticated(false);
      setFavorites({});
      toast.success("Logged out successfully");
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <header className={`header ${mobileMenu ? "mobileView" : ""} ${show}`}>
        <ContentWrapper>
          <div className="logo">
            <Link to="/" onClick={() => setMobileMenu(false)}>
              <img src={logo} alt="Metro Cinema" />
            </Link>
          </div>

          <ul className="menuItems">
            <li
              className={`menuItem ${isActive("/explore/movie") ? "active" : ""}`}
              onClick={() => {
                navigate("/explore/movie");
                setMobileMenu(false);
              }}
            >
              Movies
            </li>

            <li
              className={`menuItem ${isActive("/explore/tv") ? "active" : ""}`}
              onClick={() => {
                navigate("/explore/tv");
                setMobileMenu(false);
              }}
            >
              TV Shows
            </li>

            {isAuthenticated && (
              <li
                className={`menuItem ${isActive("/wishlist") ? "active" : ""}`}
                onClick={() => {
                  navigate("/wishlist");
                  setMobileMenu(false);
                }}
              >
                Wishlist
              </li>
            )}

            {isAuthenticated && (
              <li
                className={`menuItem ${isActive("/watch-later") ? "active" : ""}`}
                onClick={() => {
                  navigate("/watch-later");
                  setMobileMenu(false);
                }}
              >
                Watch Later
              </li>
            )}

            {/* Movie Roulette Mood Matcher trigger */}
            <li className="menuItem rouletteTrigger">
              <button
                className="rouletteBtn"
                onClick={() => {
                  setShowRoulette(true);
                  setMobileMenu(false);
                }}
              >
                Suggest Movie
              </button>
            </li>

            {isAuthenticated && (
              <li
                className={`menuItem profileLink ${isActive("/profile") ? "active" : ""}`}
                onClick={() => {
                  navigate("/profile");
                  setMobileMenu(false);
                }}
              >
                <span className="profilePill">Profile</span>
              </li>
            )}

            <li className="menuItem searchTrigger">
              <button
                className="searchBtn"
                onClick={() => {
                  setMobileMenu(false);
                  setShowSearch(true);
                  setLiveResults([]);
                }}
              >
                Search
              </button>
            </li>

            <li className="out">
              {isAuthenticated ? (
                <button
                  className="btn-header logoutBtn"
                  onClick={() => {
                    handleLogout();
                    setMobileMenu(false);
                  }}
                >
                  Logout
                </button>
              ) : (
                <button
                  className="btn-header loginBtn"
                  onClick={() => {
                    navigate("/login");
                    setMobileMenu(false);
                  }}
                >
                  Login
                </button>
              )}
            </li>
          </ul>

          {/* Mobile Menu Text Toggle */}
          <div className="mobileMenuToggle">
            <button
              className="mobileToggleBtn"
              onClick={() => {
                setMobileMenu(!mobileMenu);
                setShowSearch(false);
              }}
            >
              {mobileMenu ? "CLOSE" : "MENU"}
            </button>
          </div>
        </ContentWrapper>

        {/* Modern Live Search & Autocomplete Overlay */}
        {showSearch && (
          <div className="searchBar">
            <ContentWrapper>
              <div className="searchInputWrapper">
                <div className="searchInput">
                  <input
                    type="text"
                    autoFocus
                    value={query}
                    placeholder="Search movies, TV shows, actors..."
                    onChange={handleSearchChange}
                    onKeyUp={searchQueryHandler}
                  />
                  <button
                    className="searchCloseText"
                    onClick={() => {
                      setShowSearch(false);
                      setLiveResults([]);
                      setQuery("");
                    }}
                  >
                    CLOSE
                  </button>
                </div>

                {/* Instant Live Autocomplete Dropdown */}
                {(liveResults.length > 0 || isSearching) && (
                  <div className="liveSearchDropdown">
                    {isSearching ? (
                      <div className="liveSearchingState">Searching library...</div>
                    ) : (
                      <>
                        <div className="liveResultsList">
                          {liveResults.map((item) => {
                            const imagePath =
                              item.poster_path || item.profile_path;
                            const imgUrl = imagePath
                              ? `https://image.tmdb.org/t/p/w200${imagePath}`
                              : PosterFallback;
                            const titleText =
                              item.title || item.name || "Untitled";
                            const year = item.release_date || item.first_air_date
                              ? (item.release_date || item.first_air_date).split("-")[0]
                              : item.known_for_department || null;
                            const rating = item.vote_average
                              ? item.vote_average.toFixed(1)
                              : null;

                            return (
                              <div
                                key={`${item.media_type}-${item.id}`}
                                className="liveItem"
                                onClick={() => handleLiveResultClick(item)}
                              >
                                <img
                                  src={imgUrl}
                                  alt={titleText}
                                  className="liveThumbnail"
                                />
                                <div className="liveItemMeta">
                                  <div className="liveTitle">{titleText}</div>
                                  <div className="liveSub">
                                    <span className="liveBadge">
                                      {item.media_type === "person"
                                        ? "PERSON"
                                        : item.media_type === "tv"
                                        ? "TV"
                                        : "MOVIE"}
                                    </span>
                                    {year && <span className="liveYear">{year}</span>}
                                  </div>
                                </div>
                                {rating && (
                                  <span className="liveRating">{rating}</span>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        <div
                          className="viewAllResults"
                          onClick={() => {
                            navigate(`/search/${query.trim()}`);
                            setShowSearch(false);
                            setLiveResults([]);
                          }}
                        >
                          View all results for "{query}" &rarr;
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </ContentWrapper>
          </div>
        )}
      </header>

      {/* Movie Roulette Modal */}
      {showRoulette && (
        <MovieRoulette onClose={() => setShowRoulette(false)} />
      )}
    </>
  );
};

export default Header;
