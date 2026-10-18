import React, { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import "./style.scss";

import useFetch from "../../hooks/useFetch";
import DetailsBanner from "./detailsBanner/DetailsBanner";
import StreamPlayer from "../../components/streamPlayer/StreamPlayer";
import Cast from "./cast/Cast";
import VideosSection from "./videosSection/VideoSection";
import Similar from "./carousels/Smiliar";
import Recommendation from "./carousels/Recommendation";

const Details = () => {
    const { mediaType, id } = useParams();
    const navigate = useNavigate();
    const token = Cookies.get("authToken");

    useEffect(() => {
        if (!token) {
            toast.error("Please login to view details and stream titles");
            navigate("/login");
        }
    }, [token, navigate]);

    if (!token) {
        return null;
    }

    const { data: mediaDetails } = useFetch(`/${mediaType}/${id}`);
    const { data, loading } = useFetch(`/${mediaType}/${id}/videos`);
    const { data: credits, loading: creditsLoading } = useFetch(
        `/${mediaType}/${id}/credits`
    );

    return (
        <div>
            <DetailsBanner video={data?.results?.[0]} crew={credits?.crew} />
            <StreamPlayer
                mediaType={mediaType}
                id={id}
                title={mediaDetails?.title || mediaDetails?.name}
                showData={mediaDetails}
            />
            <Cast data={credits?.cast} loading={creditsLoading} />
            <VideosSection data={data} loading={loading} />
            <Similar mediaType={mediaType} id={id} />
            <Recommendation mediaType={mediaType} id={id} />
        </div>
    );
};

export default Details;