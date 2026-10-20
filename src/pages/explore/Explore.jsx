import React, { useState, useEffect, useMemo } from "react";
import { useParams } from "react-router-dom";
import InfiniteScroll from "react-infinite-scroll-component";
import Select from "react-select";

import "./style.scss";

import useFetch from "../../hooks/useFetch";
import { fetchDataFromApi } from "../../utils/api";
import ContentWrapper from "../../components/contentWrapper/ContentWrapper";
import MovieCard from "../../components/movieCard/MovieCard";
import Spinner from "../../components/spinner/Spinner";
import { MovieGridSkeleton } from "../../components/skeleton/MovieCardSkeleton";
import SEO from "../../components/seo/SEO";
import { useLanguage } from "../../context/LanguageContext";

let filters = {};

// Arabic mapping for TMDB Movie & TV genres
const GENRE_ARABIC_MAP = {
  28: "أكشن",
  12: "مغامرة",
  16: "رسوم متحركة (أنمي)",
  35: "كوميديا",
  80: "جريمة",
  99: "وثائقي",
  18: "دراما",
  10751: "عائلي",
  14: "فانتازيا وخيال",
  36: "تاريخي",
  27: "رعب",
  10402: "موسيقي",
  9648: "غموض",
  10749: "رومانسي",
  878: "خيال علمي",
  10770: "أفلام تلفزيونية",
  53: "إثارة وتشويق",
  10752: "حرب",
  37: "ويسترن (غربي)",
  10759: "أكشن ومغامرات",
  10762: "أطفال",
  10763: "أخبار",
  10764: "تلفزيون واقع",
  10765: "خيال علمي وفانتازيا",
  10766: "مسلسلات درامية",
  10767: "حوار وبرامج",
  10768: "سياسة وحرب",
};

const GENRE_NAME_MAP = {
  Action: "أكشن",
  Adventure: "مغامرة",
  Animation: "رسوم متحركة (أنمي)",
  Comedy: "كوميديا",
  Crime: "جريمة",
  Documentary: "وثائقي",
  Drama: "دراما",
  Family: "عائلي",
  Fantasy: "فانتازيا وخيال",
  History: "تاريخي",
  Horror: "رعب",
  Music: "موسيقي",
  Mystery: "غموض",
  Romance: "رومانسي",
  "Science Fiction": "خيال علمي",
  "TV Movie": "فيلم تلفزيوني",
  Thriller: "إثارة وتشويق",
  War: "حرب",
  Western: "ويسترن",
  "Action & Adventure": "أكشن ومغامرات",
  Kids: "أطفال",
  News: "أخبار",
  Reality: "تلفزيون واقع",
  "Sci-Fi & Fantasy": "خيال علمي وفانتازيا",
  Soap: "مسلسلات درامية",
  Talk: "حوار وبرامج",
  "War & Politics": "سياسة وحرب",
};

const Explore = () => {
  const { t, isAr } = useLanguage();
  const [data, setData] = useState(null);
  const [pageNum, setPageNum] = useState(1);
  const [loading, setLoading] = useState(false);
  const [genre, setGenre] = useState(null);
  const [sortby, setSortby] = useState(null);
  const [language, setLanguage] = useState(null);
  const [rating, setRating] = useState(null);

  const { mediaType } = useParams();
  const { data: genresData } = useFetch(`/genre/${mediaType}/list`);

  // Localized Sort By Options
  const sortbyOptions = useMemo(
    () => [
      {
        value: "popularity.desc",
        label: isAr ? "الأكثر شعبية (تنازلي)" : "Popularity Descending",
      },
      {
        value: "popularity.asc",
        label: isAr ? "الأقل شعبية (تصاعدي)" : "Popularity Ascending",
      },
      {
        value: "vote_average.desc",
        label: isAr ? "الأعلى تقييماً" : "Rating Descending",
      },
      {
        value: "vote_average.asc",
        label: isAr ? "الأقل تقييماً" : "Rating Ascending",
      },
      {
        value: "primary_release_date.desc",
        label: isAr ? "الأحدث إصداراً" : "Release Date Descending",
      },
      {
        value: "primary_release_date.asc",
        label: isAr ? "الأقدم إصداراً" : "Release Date Ascending",
      },
      {
        value: "original_title.asc",
        label: isAr ? "أبجدياً (أ - ي)" : "Title (A-Z)",
      },
    ],
    [isAr]
  );

  // Localized Language Options
  const languageOptions = useMemo(
    () => [
      { value: "", label: isAr ? "جميع اللغات" : "All Languages" },
      { value: "en", label: isAr ? "الإنجليزية (English)" : "English" },
      { value: "ar", label: isAr ? "العربية (Arabic)" : "Arabic (العربية)" },
      {
        value: "ko",
        label: isAr ? "الكورية (K-Drama / دراما كورية)" : "Korean (K-Drama)",
      },
      {
        value: "ja",
        label: isAr ? "اليابانية (Anime / أنمي ياباني)" : "Japanese (Anime)",
      },
      { value: "es", label: isAr ? "الإسبانية (Spanish)" : "Spanish" },
      { value: "fr", label: isAr ? "الفرنسية (French)" : "French" },
      {
        value: "hi",
        label: isAr ? "الهندية (Bollywood / بوليوود)" : "Hindi (Bollywood)",
      },
      {
        value: "tr",
        label: isAr ? "التركية (Turkish / مسلسلات تركية)" : "Turkish",
      },
      { value: "de", label: isAr ? "الألمانية (German)" : "German" },
      { value: "it", label: isAr ? "الإيطالية (Italian)" : "Italian" },
    ],
    [isAr]
  );

  // Localized Rating Options
  const ratingOptions = useMemo(
    () => [
      { value: "", label: isAr ? "جميع التقييمات" : "All Ratings" },
      {
        value: "8",
        label: isAr ? "8+ تحفة سينمائية (Masterpiece)" : "8+ Masterpiece",
      },
      {
        value: "7",
        label: isAr ? "7+ تقييم عالي وموصى به" : "7+ Highly Rated",
      },
      { value: "6", label: isAr ? "6+ عمل جيد وممتع" : "6+ Good" },
    ],
    [isAr]
  );

  const fetchInitialData = () => {
    setLoading(true);
    fetchDataFromApi(`/discover/${mediaType}`, filters).then((res) => {
      setData(res);
      setPageNum((prev) => prev + 1);
      setLoading(false);
    });
  };

  const fetchNextPageData = () => {
    fetchDataFromApi(`/discover/${mediaType}?page=${pageNum}`, filters).then(
      (res) => {
        if (data?.results) {
          setData({
            ...data,
            results: [...data?.results, ...res.results],
          });
        } else {
          setData(res);
        }
        setPageNum((prev) => prev + 1);
      }
    );
  };

  useEffect(() => {
    filters = {};
    setData(null);
    setPageNum(1);
    setSortby(null);
    setGenre(null);
    setLanguage(null);
    setRating(null);
    fetchInitialData();
  }, [mediaType]);

  const onChange = (selectedItems, action) => {
    if (action.name === "sortby") {
      setSortby(selectedItems);
      if (action.action !== "clear" && selectedItems?.value) {
        filters.sort_by = selectedItems.value;
      } else {
        delete filters.sort_by;
      }
    }

    if (action.name === "genres") {
      setGenre(selectedItems);
      if (action.action !== "clear" && selectedItems?.length > 0) {
        let genreId = selectedItems.map((g) => g.id);
        genreId = JSON.stringify(genreId).slice(1, -1);
        filters.with_genres = genreId;
      } else {
        delete filters.with_genres;
      }
    }

    if (action.name === "language") {
      setLanguage(selectedItems);
      if (action.action !== "clear" && selectedItems?.value) {
        filters.with_original_language = selectedItems.value;
      } else {
        delete filters.with_original_language;
      }
    }

    if (action.name === "rating") {
      setRating(selectedItems);
      if (action.action !== "clear" && selectedItems?.value) {
        filters["vote_average.gte"] = selectedItems.value;
        filters["vote_count.gte"] = 50;
      } else {
        delete filters["vote_average.gte"];
        delete filters["vote_count.gte"];
      }
    }

    setPageNum(1);
    fetchInitialData();
  };

  const hasActiveFilters = Boolean(
    (genre && genre.length > 0) ||
      sortby ||
      (language && language.value) ||
      (rating && rating.value)
  );

  const handleResetFilters = () => {
    filters = {};
    setGenre(null);
    setSortby(null);
    setLanguage(null);
    setRating(null);
    setPageNum(1);
    fetchInitialData();
  };

  // Localized select label helper for genres
  const getGenreLabel = (option) => {
    if (!isAr) return option.name;
    return (
      GENRE_ARABIC_MAP[option.id] ||
      GENRE_NAME_MAP[option.name] ||
      option.name
    );
  };

  const selectStyles = {
    menuPortal: (base) => ({ ...base, zIndex: 99999 }),
  };

  // Find active option objects for reactive label updating on language change
  const currentSortbyValue = sortby
    ? sortbyOptions.find((o) => o.value === sortby.value) || sortby
    : null;

  const currentLanguageValue = language
    ? languageOptions.find((o) => o.value === language.value) || language
    : null;

  const currentRatingValue = rating
    ? ratingOptions.find((o) => o.value === rating.value) || rating
    : null;

  return (
    <div className="explorePage">
      <SEO
        title={
          mediaType === "tv"
            ? isAr
              ? "استكشاف أحدث المسلسلات العالمية والمترجمة"
              : "Explore TV Shows & Series"
            : isAr
              ? "استكشاف أحدث الأفلام العالمية والمترجمة"
              : "Explore Movies & Cinema"
        }
        description={
          mediaType === "tv"
            ? isAr
              ? "استكشف وتصفح أقوى المسلسلات التلفزيونية العالمية والعربية، مسلسلات تركية وكورية وانمي مترجمة بجودة عالية HD على مترو سينما."
              : "Browse the latest TV shows, K-dramas, anime and series on Metro Cinema."
            : isAr
              ? "استكشف وتصفح أحدث وأقوى أفلام السينما العالمية، أفلام هوليوود واكشن ورعب ودراما مترجمة بدقة 4K و 1080p على مترو سينما."
              : "Discover movies, filter by genres, languages, ratings and stream in HD on Metro Cinema."
        }
        url={`/explore/${mediaType}`}
      />
      <ContentWrapper>
        <div className="exploreHeader">
          <div className="headerLeft">
            <span className="accentTag">
              {mediaType === "tv"
                ? isAr
                  ? "دليل المسلسلات"
                  : "SERIES DIRECTORY"
                : isAr
                  ? "دليل الأفلام"
                  : "FILM DIRECTORY"}
            </span>
            <h1 className="pageTitle">
              {mediaType === "tv"
                ? t("exploreTV", "Explore TV Shows")
                : t("exploreMovies", "Explore Movies")}
            </h1>
            <p className="pageSubtitle">
              {isAr
                ? "استكشف وشاهد أحدث الأعمال السينمائية وفلتر حسب النوع واللغة والتقييم."
                : "Discover and stream curated titles, filter by genres, languages, and ratings."}
            </p>
          </div>
          {data?.total_results && (
            <div className="headerRight">
              <span className="countBadge">
                {data.total_results.toLocaleString()}{" "}
                {isAr ? "عملاً متاحاً" : "Titles Available"}
              </span>
            </div>
          )}
        </div>

        {/* Modern Organized Filter Deck */}
        <div className="filterDeck">
          {/* 1. Genres Filter */}
          <div className="filterItem genresItem">
            <label className="filterLabel">
              {isAr ? "التصنيف والنوع" : "GENRES"}
            </label>
            <Select
              isMulti
              isRtl={isAr}
              name="genres"
              value={genre}
              closeMenuOnSelect={false}
              options={genresData?.genres}
              getOptionLabel={getGenreLabel}
              getOptionValue={(option) => option.id}
              onChange={onChange}
              placeholder={isAr ? "جميع التصنيفات" : "All Genres"}
              noOptionsMessage={() =>
                isAr ? "لا توجد تصنيفات متاحة" : "No genres found"
              }
              className="react-select-container"
              classNamePrefix="react-select"
              menuPortalTarget={
                typeof document !== "undefined" ? document.body : null
              }
              menuPosition="fixed"
              styles={selectStyles}
            />
          </div>

          {/* 2. Original Language Filter */}
          <div className="filterItem">
            <label className="filterLabel">
              {isAr ? "اللغة الأصلية" : "LANGUAGE"}
            </label>
            <Select
              name="language"
              isRtl={isAr}
              value={currentLanguageValue}
              options={languageOptions}
              onChange={onChange}
              isClearable={true}
              placeholder={isAr ? "جميع اللغات" : "All Languages"}
              noOptionsMessage={() =>
                isAr ? "لا توجد لغات متاحة" : "No languages found"
              }
              className="react-select-container"
              classNamePrefix="react-select"
              menuPortalTarget={
                typeof document !== "undefined" ? document.body : null
              }
              menuPosition="fixed"
              styles={selectStyles}
            />
          </div>

          {/* 3. Minimum Rating Filter */}
          <div className="filterItem">
            <label className="filterLabel">
              {isAr ? "التقييم الأدنى" : "MIN RATING"}
            </label>
            <Select
              name="rating"
              isRtl={isAr}
              value={currentRatingValue}
              options={ratingOptions}
              onChange={onChange}
              isClearable={true}
              placeholder={isAr ? "جميع التقييمات" : "All Ratings"}
              noOptionsMessage={() =>
                isAr ? "لا توجد خيارات متاحة" : "No options found"
              }
              className="react-select-container"
              classNamePrefix="react-select"
              menuPortalTarget={
                typeof document !== "undefined" ? document.body : null
              }
              menuPosition="fixed"
              styles={selectStyles}
            />
          </div>

          {/* 4. Sort By Filter */}
          <div className="filterItem sortItem">
            <label className="filterLabel">
              {isAr ? "الترتيب حسب" : "SORT BY"}
            </label>
            <Select
              name="sortby"
              isRtl={isAr}
              value={currentSortbyValue}
              options={sortbyOptions}
              onChange={onChange}
              isClearable={true}
              placeholder={isAr ? "الترتيب حسب..." : "Sort by..."}
              noOptionsMessage={() =>
                isAr ? "لا توجد خيارات متاحة" : "No options found"
              }
              className="react-select-container"
              classNamePrefix="react-select"
              menuPortalTarget={
                typeof document !== "undefined" ? document.body : null
              }
              menuPosition="fixed"
              styles={selectStyles}
            />
          </div>

          {/* Reset Filters Button */}
          {hasActiveFilters && (
            <div className="filterItem resetItem">
              <label className="filterLabel">&nbsp;</label>
              <button
                className="resetFiltersBtn"
                onClick={handleResetFilters}
                title={
                  isAr ? "إعادة ضبط جميع الفلاتر" : "Reset all active filters"
                }
              >
                {isAr ? "إعادة ضبط" : "Reset"}
              </button>
            </div>
          )}
        </div>

        {loading && <MovieGridSkeleton count={15} />}

        {!loading && (
          <>
            {data?.results?.length > 0 ? (
              <InfiniteScroll
                className="content"
                dataLength={data?.results?.length || []}
                next={fetchNextPageData}
                hasMore={pageNum <= data?.total_pages}
                loader={<Spinner />}
              >
                {data?.results?.map((item, index) => {
                  if (item.media_type === "person") return null;
                  return (
                    <MovieCard
                      key={`${item.id}-${index}`}
                      data={item}
                      mediaType={mediaType}
                    />
                  );
                })}
              </InfiniteScroll>
            ) : (
              <div className="resultNotFound">
                {isAr
                  ? "عذراً، لم يتم العثور على أي أعمال مطابقة لمعايير الفلترة المحددة."
                  : "Sorry, no titles found matching your filter criteria."}
              </div>
            )}
          </>
        )}
      </ContentWrapper>
    </div>
  );
};

export default Explore;