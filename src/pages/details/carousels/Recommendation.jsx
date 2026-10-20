import React from "react";

import Carousel from "../../../components/carousel/Carousel";
import useFetch from "../../../hooks/useFetch";
import { useLanguage } from "../../../context/LanguageContext";

const Recommendation = ({ mediaType, id }) => {
    const { t } = useLanguage();
    const { data, loading, error } = useFetch(
        `/${mediaType}/${id}/recommendations`
    );

    return (
        <Carousel
            title={t("detailsRecommendations", "Recommendations")}
            data={data?.results}
            loading={loading}
            endpoint={mediaType}
        />
    );
};

export default Recommendation;