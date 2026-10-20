import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import dayjs from "dayjs";
import { fetchDataFromApi } from "../../utils/api";
import Img from "../lazyLoadImage/img";
import PosterFallback from "../../assets/no-poster.png";
import { useLanguage } from "../../context/LanguageContext";
import "./MovieRoulette.scss";

const MOODS = [
  { id: "adrenaline", label: "ADRENALINE", labelAr: "أكشن وإثارة", desc: "Action & High Stakes", descAr: "حركة سريعة ومغامرة شيقة", genres: "28,12" },
  { id: "mindblowing", label: "MIND-BLOWING", labelAr: "خيال علمي والغاز", desc: "Sci-Fi & Mind Twists", descAr: "غموض وتقلبات غير متوقعة", genres: "878,9648" },
  { id: "chilling", label: "CHILLING", labelAr: "رعب وتشويق", desc: "Thrillers & Suspense", descAr: "إثارة وحبس أنفاس", genres: "53,27" },
  { id: "emotional", label: "EMOTIONAL", labelAr: "دراما ومشاعر", desc: "Deep Drama & Feelings", descAr: "قصص إنسانية مؤثرة", genres: "18,10749" },
  { id: "laughs", label: "LAUGHS", labelAr: "ضحك وكوميديا", desc: "Comedy & Fun", descAr: "مواقف مضحكة وترفيه عائلي", genres: "35,16" },
  { id: "surprise", label: "SURPRISE ME", labelAr: "فاجئني باقتراح", desc: "Top Rated Classics (7.8+)", descAr: "روائع سينمائية عالمية", genres: "" },
];

const MovieRoulette = ({ onClose }) => {
  const { t, isAr } = useLanguage();
  const navigate = useNavigate();
  const { url } = useSelector((state) => state.home);

  const [selectedMood, setSelectedMood] = useState(MOODS[0]);
  const [selectedType, setSelectedType] = useState("movie");
  const [isSpinning, setIsSpinning] = useState(false);
  const [pickedResult, setPickedResult] = useState(null);

  const handleSpin = async () => {
    setIsSpinning(true);
    setPickedResult(null);

    try {
      const page = Math.floor(Math.random() * 3) + 1; // page 1-3
      let endpoint = `/discover/${selectedType}?page=${page}&vote_count.gte=100&vote_average.gte=7.0&sort_by=popularity.desc`;

      if (selectedMood.genres) {
        endpoint += `&with_genres=${selectedMood.genres}`;
      } else {
        endpoint += `&vote_average.gte=7.8`;
      }

      const res = await fetchDataFromApi(endpoint);

      setTimeout(() => {
        if (res?.results && res.results.length > 0) {
          const randomIndex = Math.floor(Math.random() * res.results.length);
          setPickedResult(res.results[randomIndex]);
        }
        setIsSpinning(false);
      }, 700);
    } catch (err) {
      console.error("Roulette spin error:", err);
      setIsSpinning(false);
    }
  };

  const handleWatchPicked = () => {
    if (pickedResult) {
      const token = Cookies.get("authToken");
      if (!token) {
        toast.error("Please login to view details and stream");
        navigate("/login");
        onClose();
        return;
      }
      navigate(`/${selectedType}/${pickedResult.id}`);
      onClose();
    }
  };

  return (
    <div className="rouletteModalBackdrop" onClick={onClose}>
      <div
        className="rouletteModalContainer"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="rouletteHeader">
          <div className="titleArea">
            <span className="rouletteBadge">{isAr ? "اقتراح ذكي • METRO MATCHER" : "METRO MATCHER"}</span>
            <h2>{t("rouletteTitle", "Suggest a Movie")}</h2>
            <p className="subtitle">
              {t("rouletteSubtitle", "Can't decide what to watch? Tell us your mood and let the cinema roulette pick for you!")}
            </p>
          </div>
          <button className="closeModalBtn" onClick={onClose}>
            {t("close", "CLOSE")}
          </button>
        </div>

        {/* Controls Step */}
        {!pickedResult && !isSpinning && (
          <div className="rouletteControls">
            <div className="sectionLabel">{isAr ? "1. نوع المحتوى:" : "1. Choose Content Type:"}</div>
            <div className="typeSelector">
              <button
                className={`typeBtn ${selectedType === "movie" ? "active" : ""}`}
                onClick={() => setSelectedType("movie")}
              >
                {t("navMovies", "Movies")}
              </button>
              <button
                className={`typeBtn ${selectedType === "tv" ? "active" : ""}`}
                onClick={() => setSelectedType("tv")}
              >
                {t("navTV", "TV Shows")}
              </button>
            </div>

            <div className="sectionLabel">{isAr ? "2. اختر حالتك ومزاجك اليوم:" : "2. Select Your Mood:"}</div>
            <div className="moodsGrid">
              {MOODS.map((mood) => (
                <div
                  key={mood.id}
                  className={`moodCard ${
                    selectedMood.id === mood.id ? "active" : ""
                  }`}
                  onClick={() => setSelectedMood(mood)}
                >
                  <span className="moodLabel">{isAr ? mood.labelAr : mood.label}</span>
                  <span className="moodDesc">{isAr ? mood.descAr : mood.desc}</span>
                </div>
              ))}
            </div>

            <button className="spinActionBtn" onClick={handleSpin}>
              {t("rouletteSpinBtn", "SPIN ROULETTE NOW")}
            </button>
          </div>
        )}

        {/* Spinning State */}
        {isSpinning && (
          <div className="spinningState">
            <div className="spinRadar"></div>
            <h3>{isAr ? "جاري المسح واختيار أفضل عمل سينمائي..." : "Scanning through thousands of titles..."}</h3>
            <p>{isAr ? "مطابقة مزاجك مع أعلى التقييمات والروائع السينمائية" : "Matching your mood with high-rated cinema masterpieces"}</p>
          </div>
        )}

        {/* Result State */}
        {pickedResult && !isSpinning && (
          <div className="pickedResultCard">
            <div className="resultPoster">
              <Img
                src={
                  pickedResult.poster_path
                    ? url.poster + pickedResult.poster_path
                    : PosterFallback
                }
              />
              <span className="resultRating">
                {pickedResult.vote_average
                  ? pickedResult.vote_average.toFixed(1)
                  : "7.5"}
              </span>
            </div>

            <div className="resultDetails">
              <div className="matchTag">{isAr ? "الاقتراح المناسب لك الليلة" : "YOUR MATCH FOR TONIGHT"}</div>
              <h3 className="resultTitle">
                {pickedResult.title || pickedResult.name}
              </h3>
              <div className="resultMeta">
                <span>
                  {dayjs(
                    pickedResult.release_date || pickedResult.first_air_date
                  ).format("YYYY")}
                </span>
                <span>&bull;</span>
                <span className="resultType uppercase">
                  {selectedType === "tv" ? (isAr ? "مسلسل تلفزيوني" : "TV Series") : (isAr ? "فيلم سينمائي" : "Feature Film")}
                </span>
              </div>
              <p className="resultOverview">
                {pickedResult.overview || (isAr ? "لا يوجد ملخص متاح لهذا العمل حالياً." : "No overview available for this title.")}
              </p>

              <div className="resultActions">
                <button
                  className="watchPickedBtn"
                  onClick={handleWatchPicked}
                >
                  {isAr ? "مشاهدة العمل الآن" : "STREAM THIS NOW"}
                </button>
                <button className="spinAgainBtn" onClick={handleSpin}>
                  {isAr ? "اقتراح آخر" : "SPIN AGAIN"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MovieRoulette;
