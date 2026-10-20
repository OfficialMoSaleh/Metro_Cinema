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
import SEO from "../../components/seo/SEO";

const Details = () => {
    const { mediaType, id } = useParams();
    const navigate = useNavigate();
    const token = Cookies.get("authToken");

    // Detect search engine crawlers so Googlebot and social bots can index movie metadata
    const isBot = () => {
        if (typeof navigator === "undefined") return false;
        const ua = navigator.userAgent || "";
        return /bot|crawler|spider|googlebot|bingbot|duckduckbot|baiduspider|yandexbot|facebookexternalhit|twitterbot|whatsapp/i.test(ua);
    };

    const isCrawler = isBot();

    useEffect(() => {
        if (!token && !isCrawler) {
            toast.error("Please login to view details and stream titles");
            navigate("/login");
        }
    }, [token, navigate, isCrawler]);

    if (!token && !isCrawler) {
        return null;
    }

    const { data: mediaDetails } = useFetch(`/${mediaType}/${id}`);
    const { data, loading } = useFetch(`/${mediaType}/${id}/videos`);
    const { data: credits, loading: creditsLoading } = useFetch(
        `/${mediaType}/${id}/credits`
    );

    const mediaTitle = mediaDetails?.title || mediaDetails?.name || "";
    const releaseYear = mediaDetails?.release_date || mediaDetails?.first_air_date
        ? new Date(mediaDetails.release_date || mediaDetails.first_air_date).getFullYear()
        : "";
    const seoTitle = mediaTitle
        ? `مشاهدة وتحميل ${mediaType === "tv" ? "مسلسل" : "فيلم"} ${mediaTitle} ${releaseYear ? `(${releaseYear})` : ""} مترجم HD اون لاين`
        : "";
    const seoDesc = mediaTitle
        ? `مشاهدة وتحميل ${mediaType === "tv" ? "مسلسل" : "فيلم"} ${mediaTitle} مترجم كامل اون لاين بجودة عالية 4K و 1080p على مترو سينما Metro Cinema. ${mediaDetails?.overview || ""}`
        : undefined;
    const posterUrl = mediaDetails?.poster_path
        ? `https://image.tmdb.org/t/p/w780${mediaDetails.poster_path}`
        : undefined;

    const schemaData = mediaDetails ? {
        "@context": "https://schema.org",
        "@type": mediaType === "tv" ? "TVSeries" : "Movie",
        "name": mediaTitle,
        "alternateName": `مشاهدة ${mediaTitle} مترجم`,
        "description": mediaDetails.overview,
        "image": posterUrl,
        "datePublished": mediaDetails.release_date || mediaDetails.first_air_date,
        "aggregateRating": mediaDetails.vote_average ? {
            "@type": "AggregateRating",
            "ratingValue": mediaDetails.vote_average.toFixed(1),
            "bestRating": "10",
            "ratingCount": mediaDetails.vote_count || 100,
        } : undefined,
        "genre": mediaDetails.genres?.map((g) => g.name),
    } : null;

    return (
        <div>
            <SEO
                title={seoTitle}
                description={seoDesc}
                image={posterUrl}
                url={`/${mediaType}/${id}`}
                type={mediaType === "tv" ? "video.tv_show" : "video.movie"}
                schemaData={schemaData}
            />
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