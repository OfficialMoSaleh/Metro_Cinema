import React, {useState} from "react";
import {useParams, useNavigate} from "react-router-dom";
import {useSelector} from "react-redux";
import dayjs from "dayjs";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import {useFavorites} from "../../../context/FavoritesContext";
import {useWatchLater} from "../../../utils/watchLater";

import "./style.scss";
import ContentWrapper from "../../../components/contentWrapper/ContentWrapper.jsx";
import useFetch from "../../../hooks/useFetch";
import Genres from "../../../components/genres/Genres";
import CircleRating from "../../../components/circleRating/CircleRating";
import Img from "../../../components/lazyLoadImage/img.jsx";
import PosterFallback from "../../../assets/no-poster.png";
import VideoPopup from "../../../components/videoPopup/VideoPopup";

const DetailsBanner = ({video, crew}) => {
  const [show, setShow] = useState(false);
  const [videoId, setVideoId] = useState(null);
  const [isLoadingFav, setIsLoadingFav] = useState(false);

  const {mediaType, id} = useParams();
  const {data, loading} = useFetch(`/${mediaType}/${id}`);
  const {url} = useSelector((state) => state.home);
  const {favorites, toggleFavorite} = useFavorites();
  const {isSaved: isWatchLater, toggle: toggleWatchLater} = useWatchLater();
  const navigate = useNavigate();

  const _genres = data?.genres?.map((g) => g.id);
  const director = crew?.filter((f) => f.job === "Director");
  const writer = crew?.filter(
    (f) => f.job === "Screenplay" || f.job === "Story" || f.job === "Writer"
  );

  const toHoursAndMinutes = (totalMinutes) => {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours}h${minutes > 0 ? ` ${minutes}m` : ""}`;
  };

  const handleWatchNowClick = () => {
    const token = Cookies.get("authToken");
    if (!token) {
      toast.error("Please login to stream titles");
      navigate("/login");
      return;
    }
    const player = document.getElementById("stream-player");
    player?.scrollIntoView({ behavior: "smooth" });
  };

  const handleFavoriteClick = async (e) => {
    e.stopPropagation();
    const token = Cookies.get("authToken");
    if (!token) {
      toast.error("Please login to save to favorites");
      navigate("/login");
      return;
    }
    setIsLoadingFav(true); 
    try {
      await toggleFavorite(
        {
          id: data.id,
          title: data.title || data.name,
          name: data.name || data.title,
          poster_path: data.poster_path,
          media_type: mediaType,
        },
        navigate
      );
    } catch (error) {
      console.error("Error toggling favorite:", error);
    } finally {
      setIsLoadingFav(false); 
    }
  };

  const isFavorite = !!favorites[data?.id];
  const isInWatchLater = isWatchLater(data?.id);

  const handleWatchLaterToggle = (e) => {
    e.stopPropagation();
    const token = Cookies.get("authToken");
    if (!token) {
      toast.error("Please login to save to Watch Later");
      navigate("/login");
      return;
    }
    if (!data) return;
    toggleWatchLater({
      id: data.id,
      title: data.title || data.name,
      name: data.name || data.title,
      poster_path: data.poster_path,
      backdrop_path: data.backdrop_path,
      media_type: mediaType,
      vote_average: data.vote_average,
      release_date: data.release_date || data.first_air_date,
    });
  };

  return (
    <div className="detailsBanner">
      {!loading ? (
        <>
          {!!data && (
            <React.Fragment>
              <div className="backdrop-img">
                <Img src={url.backdrop + data.backdrop_path} />
              </div>
              <div className="opacity-layer"></div>
              <ContentWrapper>
                <div className="content">
                  <div className="left">
                    {data.poster_path ? (
                      <Img
                        className="posterImg"
                        src={url.backdrop + data.poster_path}
                      />
                    ) : (
                      <Img className="posterImg" src={PosterFallback} />
                    )}
                  </div>
                  <div className="right">
                    <div className="title">
                      {`${data.name || data.title} (${dayjs(
                        data?.release_date
                      ).format("YYYY")})`}
                    </div>
                    <div className="subtitle">{data.tagline}</div>

                    <Genres data={_genres} />

                    <div className="cinemaActionRow">
                      <div className="ratingCol">
                        <CircleRating rating={data.vote_average?.toFixed(1)} />
                      </div>

                      <div className="buttonsCol">
                        <button
                          className="actionPillBtn watchNowBtn"
                          onClick={handleWatchNowClick}
                        >
                          Watch Now
                        </button>

                        {video?.key && (
                          <button
                            className="actionPillBtn trailerBtn"
                            onClick={() => {
                              setShow(true);
                              setVideoId(video?.key);
                            }}
                          >
                            Watch Trailer
                          </button>
                        )}

                        <button
                          className={`actionPillBtn favoriteBtn ${isFavorite ? "active" : ""}`}
                          onClick={handleFavoriteClick}
                          disabled={isLoadingFav}
                          title={
                            isFavorite
                              ? "Remove from Favorites"
                              : "Save to Favorites"
                          }
                        >
                          {isLoadingFav
                            ? "Saving..."
                            : isFavorite
                            ? "In Favorites"
                            : "+ Favorites"}
                        </button>

                        <button
                          className={`actionPillBtn watchLaterBtn ${isInWatchLater ? "active" : ""}`}
                          onClick={handleWatchLaterToggle}
                          title={
                            isInWatchLater
                              ? "Remove from Watch Later"
                              : "Save to Watch Later"
                          }
                        >
                          {isInWatchLater ? "In Later" : "+ Watch Later"}
                        </button>
                      </div>
                    </div>

                    <div className="overview">
                      <div className="heading">Overview</div>
                      <div className="description">{data.overview}</div>
                    </div>

                    <div className="info">
                      {data.status && (
                        <div className="infoItem">
                          <span className="text bold">Status: </span>
                          <span className="text">{data.status}</span>
                        </div>
                      )}
                      {data.release_date && (
                        <div className="infoItem">
                          <span className="text bold">Release Date: </span>
                          <span className="text">
                            {dayjs(data.release_date).format("MMM D, YYYY")}
                          </span>
                        </div>
                      )}
                      {data.runtime && (
                        <div className="infoItem">
                          <span className="text bold">Runtime: </span>
                          <span className="text">
                            {toHoursAndMinutes(data.runtime)}
                          </span>
                        </div>
                      )}
                    </div>

                    {director?.length > 0 && (
                      <div className="info">
                        <span className="text bold">Director: </span>
                        <span className="text">
                          {director?.map((d, i) => (
                            <span key={i}>
                              {d.name}
                              {director.length - 1 !== i && ", "}
                            </span>
                          ))}
                        </span>
                      </div>
                    )}

                    {writer?.length > 0 && (
                      <div className="info">
                        <span className="text bold">Writer: </span>
                        <span className="text">
                          {writer?.map((d, i) => (
                            <span key={i}>
                              {d.name}
                              {writer.length - 1 !== i && ", "}
                            </span>
                          ))}
                        </span>
                      </div>
                    )}

                    {data?.created_by?.length > 0 && (
                      <div className="info">
                        <span className="text bold">Creator: </span>
                        <span className="text">
                          {data?.created_by?.map((d, i) => (
                            <span key={i}>
                              {d.name}
                              {data?.created_by.length - 1 !== i && ", "}
                            </span>
                          ))}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <VideoPopup
                  show={show}
                  setShow={setShow}
                  videoId={videoId}
                  setVideoId={setVideoId}
                />
              </ContentWrapper>
            </React.Fragment>
          )}
        </>
      ) : (
        <div className="detailsBannerSkeleton">
          <ContentWrapper>
            <div className="left skeleton"></div>
            <div className="right">
              <div className="row skeleton"></div>
              <div className="row skeleton"></div>
              <div className="row skeleton"></div>
              <div className="row skeleton"></div>
              <div className="row skeleton"></div>
              <div className="row skeleton"></div>
              <div className="row skeleton"></div>
            </div>
          </ContentWrapper>
        </div>
      )}
    </div>
  );
};

export default DetailsBanner;
