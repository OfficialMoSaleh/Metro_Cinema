import React, { useState, useEffect } from "react";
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

let filters = {};

const sortbyData = [
  { value: "popularity.desc", label: "Popularity Descending" },
  { value: "popularity.asc", label: "Popularity Ascending" },
  { value: "vote_average.desc", label: "Rating Descending" },
  { value: "vote_average.asc", label: "Rating Ascending" },
  {
    value: "primary_release_date.desc",
    label: "Release Date Descending",
  },
  { value: "primary_release_date.asc", label: "Release Date Ascending" },
  { value: "original_title.asc", label: "Title (A-Z)" },
];

const languageData = [
  { value: "", label: "All Languages" },
  { value: "en", label: "English" },
  { value: "ar", label: "Arabic (العربية)" },
  { value: "ko", label: "Korean (K-Drama)" },
  { value: "ja", label: "Japanese (Anime)" },
  { value: "es", label: "Spanish" },
  { value: "fr", label: "French" },
  { value: "hi", label: "Hindi (Bollywood)" },
  { value: "tr", label: "Turkish" },
];

const ratingData = [
  { value: "", label: "All Ratings" },
  { value: "8", label: "8+ Masterpiece" },
  { value: "7", label: "7+ Highly Rated" },
  { value: "6", label: "6+ Good" },
];

const Explore = () => {
  const [data, setData] = useState(null);
  const [pageNum, setPageNum] = useState(1);
  const [loading, setLoading] = useState(false);
  const [genre, setGenre] = useState(null);
  const [sortby, setSortby] = useState(null);
  const [language, setLanguage] = useState(null);
  const [rating, setRating] = useState(null);

  const { mediaType } = useParams();
  const { data: genresData } = useFetch(`/genre/${mediaType}/list`);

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

  return (
    <div className="explorePage">
      <ContentWrapper>
        <div className="exploreHeader">
          <div className="headerLeft">
            <span className="accentTag">
              {mediaType === "tv" ? "SERIES DIRECTORY" : "FILM DIRECTORY"}
            </span>
            <h1 className="pageTitle">
              {mediaType === "tv" ? "Explore TV Shows" : "Explore Movies"}
            </h1>
            <p className="pageSubtitle">
              Discover and stream curated titles, filter by genres, languages, and ratings.
            </p>
          </div>
          {data?.total_results && (
            <div className="headerRight">
              <span className="countBadge">
                {data.total_results.toLocaleString()} Titles Available
              </span>
            </div>
          )}
        </div>

        {/* Modern Organized Filter Deck */}
        <div className="filterDeck">
          <div className="filterItem genresItem">
            <label className="filterLabel">GENRES</label>
            <Select
              isMulti
              name="genres"
              value={genre}
              closeMenuOnSelect={false}
              options={genresData?.genres}
              getOptionLabel={(option) => option.name}
              getOptionValue={(option) => option.id}
              onChange={onChange}
              placeholder="All Genres"
              className="react-select-container"
              classNamePrefix="react-select"
            />
          </div>

          <div className="filterItem">
            <label className="filterLabel">LANGUAGE</label>
            <Select
              name="language"
              value={language}
              options={languageData}
              onChange={onChange}
              isClearable={true}
              placeholder="All Languages"
              className="react-select-container"
              classNamePrefix="react-select"
            />
          </div>

          <div className="filterItem">
            <label className="filterLabel">MIN RATING</label>
            <Select
              name="rating"
              value={rating}
              options={ratingData}
              onChange={onChange}
              isClearable={true}
              placeholder="All Ratings"
              className="react-select-container"
              classNamePrefix="react-select"
            />
          </div>

          <div className="filterItem sortItem">
            <label className="filterLabel">SORT BY</label>
            <Select
              name="sortby"
              value={sortby}
              options={sortbyData}
              onChange={onChange}
              isClearable={true}
              placeholder="Sort by"
              className="react-select-container"
              classNamePrefix="react-select"
            />
          </div>

          {hasActiveFilters && (
            <div className="filterItem resetItem">
              <label className="filterLabel">&nbsp;</label>
              <button
                className="resetFiltersBtn"
                onClick={handleResetFilters}
                title="Reset all active filters"
              >
                Reset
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
                Sorry, no titles found matching your filter criteria.
              </div>
            )}
          </>
        )}
      </ContentWrapper>
    </div>
  );
};

export default Explore;