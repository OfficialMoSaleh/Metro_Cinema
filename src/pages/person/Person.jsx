import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import dayjs from "dayjs";
import useFetch from "../../hooks/useFetch";
import ContentWrapper from "../../components/contentWrapper/ContentWrapper";
import Img from "../../components/lazyLoadImage/img";
import PosterFallback from "../../assets/no-poster.png";
import AvatarFallback from "../../assets/avatar.png";
import MovieCard from "../../components/movieCard/MovieCard";
import { MovieGridSkeleton } from "../../components/skeleton/MovieCardSkeleton";
import SEO from "../../components/seo/SEO";
import { useLanguage } from "../../context/LanguageContext";
import "./Person.scss";

const Person = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAr } = useLanguage();
  const { url } = useSelector((state) => state.home);

  const [showFullBio, setShowFullBio] = useState(false);
  const [filterType, setFilterType] = useState("all");

  const { data: person, loading: personLoading } = useFetch(`/person/${id}`);
  const { data: credits, loading: creditsLoading } = useFetch(
    `/person/${id}/combined_credits`
  );

  const profileImg = person?.profile_path
    ? `https://image.tmdb.org/t/p/h632${person.profile_path}`
    : AvatarFallback;

  // Filter & sort credits
  const castWorks = credits?.cast || [];
  const sortedWorks = [...castWorks]
    .filter((item) => {
      if (filterType === "movie") return item.media_type === "movie";
      if (filterType === "tv") return item.media_type === "tv";
      return true;
    })
    .sort((a, b) => (b.popularity || 0) - (a.popularity || 0));

  const bio = person?.biography || "";
  const isLongBio = bio.length > 450;
  const displayedBio = isLongBio && !showFullBio ? bio.slice(0, 450) + "..." : bio;

  const personSchema = person ? {
    "@context": "https://schema.org",
    "@type": "Person",
    "name": person.name,
    "description": person.biography,
    "image": person.profile_path ? `https://image.tmdb.org/t/p/h632${person.profile_path}` : undefined,
    "jobTitle": person.known_for_department,
    "birthDate": person.birthday,
    "birthPlace": person.place_of_birth,
  } : null;

  return (
    <div className="personPage">
      <SEO
        title={
          person?.name
            ? isAr
              ? `${person.name} - السيرة الذاتية وقائمة الأعمال`
              : `${person.name} - Biography & Filmography`
            : isAr
              ? "صناع العمل والنجوم"
              : "Stars & Cast"
        }
        description={
          person?.name
            ? isAr
              ? `تعرف على السيرة الذاتية للنجم ${person.name}، وأهم أعماله السينمائية والتلفزيونية والجوائز على مترو سينما.`
              : `Explore biography, movies, TV series and credits of ${person.name} on Metro Cinema.`
            : isAr
              ? "ملفات النجوم وصناع السينما على مترو سينما."
              : "Celebrity profiles and filmography on Metro Cinema."
        }
        image={profileImg}
        url={`/person/${id}`}
        type="profile"
        schemaData={personSchema}
      />
      <ContentWrapper>
        {/* Person Header Banner */}
        {!personLoading && person ? (
          <div className="personHeroCard">
            <div className="personPoster">
              <Img src={profileImg} />
            </div>

            <div className="personInfo">
              <span className="deptBadge">
                {person.known_for_department || (isAr ? "ممثل / فنان" : "ACTOR / ARTIST")}
              </span>

              <h1 className="personName">{person.name}</h1>

              <div className="personFacts">
                {person.birthday && (
                  <div className="factItem">
                    <span className="factLabel">{isAr ? "تاريخ الميلاد:" : "BORN:"}</span>
                    <span className="factValue">
                      {dayjs(person.birthday).format("MMMM D, YYYY")}
                      {person.deathday
                        ? ` - ${isAr ? "توفي" : "Died"} ${dayjs(person.deathday).format("YYYY")}`
                        : ` (${dayjs().diff(dayjs(person.birthday), "year")} ${isAr ? "سنة" : "years old"})`}
                    </span>
                  </div>
                )}

                {person.place_of_birth && (
                  <div className="factItem">
                    <span className="factLabel">{isAr ? "مكان الميلاد:" : "PLACE OF BIRTH:"}</span>
                    <span className="factValue">{person.place_of_birth}</span>
                  </div>
                )}
              </div>

              {bio && (
                <div className="bioSection">
                  <h4 className="bioTitle">{isAr ? "السيرة الذاتية" : "BIOGRAPHY"}</h4>
                  <p className="bioText">{displayedBio}</p>
                  {isLongBio && (
                    <button
                      className="readMoreBtn"
                      onClick={() => setShowFullBio(!showFullBio)}
                    >
                      {showFullBio
                        ? isAr ? "عرض أقل" : "SHOW LESS"
                        : isAr ? "قراءة السيرة الذاتية كاملة" : "READ FULL BIOGRAPHY"}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="personHeroSkeleton skeleton"></div>
        )}

        {/* Filmography Section */}
        <div className="filmographySection">
          <div className="sectionHeader">
            <div className="titleArea">
              <h2>{isAr ? "الأعمال والمسيرة الفنية" : "Known For & Filmography"}</h2>
              <span className="worksCount">
                {isAr
                  ? `${sortedWorks.length} ${sortedWorks.length === 1 ? "عمل" : "أعمال"}`
                  : `${sortedWorks.length} ${sortedWorks.length === 1 ? "title" : "titles"}`}
              </span>
            </div>

            <div className="filterTabs">
              <button
                className={`tabBtn ${filterType === "all" ? "active" : ""}`}
                onClick={() => setFilterType("all")}
              >
                {isAr ? "جميع الأعمال" : "All Works"}
              </button>
              <button
                className={`tabBtn ${filterType === "movie" ? "active" : ""}`}
                onClick={() => setFilterType("movie")}
              >
                {isAr ? "الأفلام" : "Movies"}
              </button>
              <button
                className={`tabBtn ${filterType === "tv" ? "active" : ""}`}
                onClick={() => setFilterType("tv")}
              >
                {isAr ? "المسلسلات" : "TV Series"}
              </button>
            </div>
          </div>

          {creditsLoading ? (
            <MovieGridSkeleton count={10} />
          ) : sortedWorks.length > 0 ? (
            <div className="worksGrid">
              {sortedWorks.map((item) => (
                <MovieCard
                  key={`${item.media_type}-${item.id}`}
                  data={item}
                  mediaType={item.media_type}
                />
              ))}
            </div>
          ) : (
            <div className="noWorks">
              {isAr ? "لا توجد أعمال في هذا التصنيف." : "No titles found for this category."}
            </div>
          )}
        </div>
      </ContentWrapper>
    </div>
  );
};

export default Person;
