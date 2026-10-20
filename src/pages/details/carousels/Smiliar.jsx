import React from "react";

import Carousel from "../../../components/carousel/Carousel";
import useFetch from "../../../hooks/useFetch";
import { useLanguage } from "../../../context/LanguageContext";

const Similar = ({ mediaType, id }) => {
    const { t } = useLanguage();
    const { data, loading, error } = useFetch(`/${mediaType}/${id}/similar`);

    const title = t("detailsSimilar", mediaType === "tv" ? "Similar TV Shows" : "Similar Movies");

    return (
        <Carousel
            title={title}
            data={data?.results}
            loading={loading}
            endpoint={mediaType}
        />
    );
};

export default Similar;