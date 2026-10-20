import React, {useState} from "react";
import ContentWrapper from "../../../components/contentWrapper/ContentWrapper";
import SwitchTabs from "../../../components/switchTabs/SwitchTabs";
import useFetch from "../../../hooks/useFetch";
import Carousel from "../../../components/carousel/Carousel";
import { useLanguage } from "../../../context/LanguageContext";

const Trending = () => {
  const { t } = useLanguage();
  const [endpoint, setEndPoint] = useState("day");
  const {data, loading} = useFetch(`/trending/movie/${endpoint}`);
  const onTabChange = (tab, index) => {
    setEndPoint(index === 0 ? "day" : "week");
  };

  return (
    <div className="crouselSection">
      <ContentWrapper>
        <span className="crouselTitle">{t("sectionTrending", "Trending")}</span>
        <SwitchTabs data={[t("tabDay", "Day"), t("tabWeek", "Week")]} onTabChange={onTabChange} />
      </ContentWrapper>
      <Carousel data={data?.results} loading={loading} />
    </div>
  );
};

export default Trending;
