import React, {useState} from "react";
import ContentWrapper from "../../../components/contentWrapper/ContentWrapper";
import SwitchTabs from "../../../components/switchTabs/SwitchTabs";
import useFetch from "../../../hooks/useFetch";
import Carousel from "../../../components/carousel/Carousel";
import { useLanguage } from "../../../context/LanguageContext";

const Popular = () => {
  const { t } = useLanguage();
  const [endpoint, setEndPoint] = useState("movie");
  const {data, loading} = useFetch(`/${endpoint}/popular`);
  const onTabChange = (tab, index) => {
    setEndPoint(index === 0 ? "movie" : "tv");
  };

  return (
    <div className="crouselSection">
      <ContentWrapper>
        <span className="crouselTitle">{t("sectionPopular", "What's Popular")}</span>
        <SwitchTabs data={[t("tabMovies", "Movies"), t("tabTV", "TV Shows")]} onTabChange={onTabChange} />
      </ContentWrapper>
      <Carousel data={data?.results} loading={loading} endpoint={endpoint} />
    </div>
  );
};

export default Popular;
