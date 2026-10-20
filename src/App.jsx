// src/App.jsx
import {useState, useEffect} from "react";
import {BrowserRouter, Routes, Route} from "react-router-dom";
import {fetchDataFromApi} from "./utils/api";
import {useSelector, useDispatch} from "react-redux";
import {getApiConfiguration, getGenres} from "./store/homeSlice";

import Header from "./components/header/Header";
import Footer from "./components/footer/Footer";
import Home from "./pages/home/Home";
import Login from "./pages/login/Login";
import Register from "./pages/register/Register";
import Details from "./pages/details/Details";
import SearchResult from "./pages/searchResult/searchResult";
import Explore from "./pages/explore/Explore";
import PageNotFound from "./pages/404/pageNotFound";
import {FavoritesProvider} from "./context/FavoritesContext"; // Add FavoritesProvider
import {LanguageProvider} from "./context/LanguageContext";
import ForgotPassword from "./pages/ForgotPassword/ForgotPassword";
import Wishlist from "./pages/wishlist/Wishlist";
import Profile from "./pages/profile/Profile";
import Person from "./pages/person/Person";
import WatchLater from "./pages/watchLater/WatchLater";
import Preloader from "./components/preloader/Preloader";
import LanguageTransition from "./components/languageTransition/LanguageTransition";

function App() {
  const dispatch = useDispatch();
  const {url} = useSelector((state) => state.home);
  const [isAppReady, setIsAppReady] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const minDelay = new Promise((resolve) => setTimeout(resolve, 1400));

    const loadData = Promise.all([
      fetchApiConfig(),
      genresCall(),
      fetchDataFromApi("/movie/upcoming")
        .then((res) => {
          const firstBackdrop = res?.results?.[0]?.backdrop_path;
          if (firstBackdrop) {
            const img = new Image();
            img.src = `https://image.tmdb.org/t/p/original${firstBackdrop}`;
          }
        })
        .catch(() => {}),
    ]);

    Promise.all([loadData, minDelay]).finally(() => {
      if (isMounted) {
        setIsAppReady(true);
      }
    });

    const fallbackTimer = setTimeout(() => {
      if (isMounted) {
        setIsAppReady(true);
      }
    }, 3500);

    return () => {
      isMounted = false;
      clearTimeout(fallbackTimer);
    };
  }, []);

  const fetchApiConfig = () => {
    return fetchDataFromApi("/configuration").then((res) => {
      const url = {
        backdrop: res.images.secure_base_url + "original",
        poster: res.images.secure_base_url + "original",
        profile: res.images.secure_base_url + "original",
      };
      dispatch(getApiConfiguration(url));
      return url;
    });
  };

  const genresCall = async () => {
    let promises = [];
    let endPoints = ["tv", "movie"];
    let allGenres = {};

    endPoints.forEach((url) => {
      promises.push(fetchDataFromApi(`/genre/${url}/list`));
    });

    const data = await Promise.all(promises);
    data.map(({genres}) => {
      return genres.map((item) => (allGenres[item.id] = item));
    });

    dispatch(getGenres(allGenres));
    return allGenres;
  };

  return (
    <BrowserRouter>
      <LanguageProvider>
        <FavoritesProvider>
          <LanguageTransition />
          <Preloader isReady={isAppReady} />
          <Header />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/:mediaType/:id" element={<Details />} />
            <Route path="/search/:query" element={<SearchResult />} />
            <Route path="/explore/:mediaType" element={<Explore />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/whish-list" element={<Wishlist />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/person/:id" element={<Person />} />
            <Route path="/watch-later" element={<WatchLater />} />

            <Route path="*" element={<PageNotFound />} />
          </Routes>
          <Footer />
        </FavoritesProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}

export default App;
