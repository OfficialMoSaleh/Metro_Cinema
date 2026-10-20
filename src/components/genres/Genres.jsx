import React from "react";
import { useSelector } from "react-redux";
import { useLanguage } from "../../context/LanguageContext";
import "./style.scss";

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
  37: "ويسترن",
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
  Animation: "رسوم متحركة",
  Comedy: "كوميديا",
  Crime: "جريمة",
  Documentary: "وثائقي",
  Drama: "دراما",
  Family: "عائلي",
  Fantasy: "فانتازيا",
  History: "تاريخي",
  Horror: "رعب",
  Music: "موسيقي",
  Mystery: "غموض",
  Romance: "رومانسي",
  "Science Fiction": "خيال علمي",
  "TV Movie": "فيلم تلفزيوني",
  Thriller: "إثارة",
  War: "حرب",
  Western: "ويسترن",
  "Action & Adventure": "أكشن ومغامرات",
  Kids: "أطفال",
  News: "أخبار",
  Reality: "تلفزيون واقع",
  "Sci-Fi & Fantasy": "خيال علمي وفانتازيا",
  Soap: "دراما",
  Talk: "حوار",
  "War & Politics": "حرب وسياسة",
};

const Genres = ({ data }) => {
  const { isAr } = useLanguage();
  const { genres } = useSelector((state) => state.home);

  return (
    <div className="genres">
      {data?.map((g) => {
        const item = genres?.[g];
        if (!item?.name) return null;
        const displayName = isAr
          ? GENRE_ARABIC_MAP[g] || GENRE_NAME_MAP[item.name] || item.name
          : item.name;

        return (
          <div key={g} className="genre">
            {displayName}
          </div>
        );
      })}
    </div>
  );
};

export default Genres;