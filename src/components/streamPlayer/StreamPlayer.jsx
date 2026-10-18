import React, { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import ContentWrapper from "../contentWrapper/ContentWrapper";
import Img from "../lazyLoadImage/img";
import PosterFallback from "../../assets/no-poster.png";
import { EpisodeSkeleton } from "../skeleton/MovieCardSkeleton";
import { fetchDataFromApi } from "../../utils/api";
import { addToWatchHistory } from "../../utils/watchHistory";
import "./StreamPlayer.scss";

const SERVERS = [
  {
    id: "vidlink",
    name: "Server 1 (VidLink - Ultra Fast)",
    movie: (id) => `https://vidlink.pro/movie/${id}`,
    tv: (id, s, e) => `https://vidlink.pro/tv/${id}/${s}/${e}`,
  },
  {
    id: "vidsrc-icu",
    name: "Server 2 (VidSrc ICU)",
    movie: (id) => `https://vidsrc.icu/embed/movie/${id}`,
    tv: (id, s, e) => `https://vidsrc.icu/embed/tv/${id}/${s}/${e}`,
  },
  {
    id: "embedsu",
    name: "Server 3 (EmbedSU - Multi-Sub)",
    movie: (id) => `https://embed.su/embed/movie/${id}`,
    tv: (id, s, e) => `https://embed.su/embed/tv/${id}/${s}/${e}`,
  },
  {
    id: "autoembed",
    name: "Server 4 (AutoEmbed)",
    movie: (id) => `https://autoembed.co/movie/tmdb/${id}`,
    tv: (id, s, e) => `https://autoembed.co/tv/tmdb/${id}-${s}-${e}`,
  },
  {
    id: "vidsrc-xyz",
    name: "Server 5 (VidSrc XYZ)",
    movie: (id) => `https://vidsrc.xyz/embed/movie?tmdb=${id}`,
    tv: (id, s, e) => `https://vidsrc.xyz/embed/tv?tmdb=${id}&season=${s}&episode=${e}`,
  },
  {
    id: "2embed",
    name: "Server 6 (2Embed)",
    movie: (id) => `https://www.2embed.cc/embed/${id}`,
    tv: (id, s, e) => `https://www.2embed.cc/embedtv/${id}&s=${s}&e=${e}`,
  },
];

const StreamPlayer = ({ mediaType, id, title, showData }) => {
  const { url } = useSelector((state) => state.home);
  const [selectedServer, setSelectedServer] = useState(SERVERS[0]);
  const [theaterMode, setTheaterMode] = useState(false);
  const [lightsOff, setLightsOff] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);

  // TV Shows State
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [selectedEpisode, setSelectedEpisode] = useState(1);
  const [episodes, setEpisodes] = useState([]);
  const [loadingEpisodes, setLoadingEpisodes] = useState(false);

  const playerRef = useRef(null);

  // Available seasons list from showData
  const availableSeasons =
    showData?.seasons?.filter((s) => s.season_number > 0) || [];

  // Fetch episodes when season changes
  useEffect(() => {
    if (mediaType === "tv" && id) {
      setLoadingEpisodes(true);
      fetchDataFromApi(`/tv/${id}/season/${selectedSeason}`)
        .then((res) => {
          if (res?.episodes) {
            setEpisodes(res.episodes);
          } else {
            setEpisodes([]);
          }
          setLoadingEpisodes(false);
        })
        .catch(() => {
          setEpisodes([]);
          setLoadingEpisodes(false);
        });
    }
  }, [mediaType, id, selectedSeason]);

  // Track to watch history
  useEffect(() => {
    if (id && (title || showData)) {
      addToWatchHistory({
        id,
        mediaType,
        title: title || showData?.title || showData?.name,
        poster_path: showData?.poster_path,
        backdrop_path: showData?.backdrop_path,
        season: mediaType === "tv" ? selectedSeason : null,
        episode: mediaType === "tv" ? selectedEpisode : null,
      });
    }
  }, [id, mediaType, title, selectedSeason, selectedEpisode, showData]);

  // Generate current embed URL
  const streamUrl =
    mediaType === "tv"
      ? selectedServer.tv(id, selectedSeason, selectedEpisode)
      : selectedServer.movie(id);

  // Episode navigation
  const currentEpIndex = episodes.findIndex(
    (ep) => ep.episode_number === selectedEpisode
  );
  const hasPrevEp = currentEpIndex > 0;
  const hasNextEp = currentEpIndex >= 0 && currentEpIndex < episodes.length - 1;

  const handlePrevEp = () => {
    if (hasPrevEp) {
      setSelectedEpisode(episodes[currentEpIndex - 1].episode_number);
      setIframeKey((k) => k + 1);
    }
  };

  const handleNextEp = () => {
    if (hasNextEp) {
      setSelectedEpisode(episodes[currentEpIndex + 1].episode_number);
      setIframeKey((k) => k + 1);
    }
  };

  const handleServerChange = (server) => {
    setSelectedServer(server);
    setIframeKey((k) => k + 1);
  };

  const handleReload = () => {
    setIframeKey((k) => k + 1);
  };

  return (
    <section
      id="stream-player"
      ref={playerRef}
      className={`streamPlayerSection ${theaterMode ? "theater" : ""} ${
        lightsOff ? "lights-dimmed" : ""
      }`}
    >
      {lightsOff && (
        <div
          className="lightsCurtain"
          onClick={() => setLightsOff(false)}
          title="Click to turn on lights"
        />
      )}

      <ContentWrapper>
        <div className="streamPlayerContainer">
          {/* Header Bar */}
          <div className="playerHeader">
            <div className="titleArea">
              <span className="mediaTag">
                {mediaType === "tv" ? "TV Series Stream" : "Movie Stream"}
              </span>
              <h2 className="streamTitle">
                Watch: {title || "Now Playing"}
                {mediaType === "tv" && (
                  <span className="epIndicator">
                    {" "}
                    • Season {selectedSeason} Episode {selectedEpisode}
                  </span>
                )}
              </h2>
            </div>

            <div className="quickActions">
              <button
                className={`actionBtn ${lightsOff ? "active" : ""}`}
                onClick={() => setLightsOff(!lightsOff)}
              >
                <span>{lightsOff ? "Lights ON" : "Cinema Mode"}</span>
              </button>

              <button
                className={`actionBtn ${theaterMode ? "active" : ""}`}
                onClick={() => setTheaterMode(!theaterMode)}
              >
                <span>{theaterMode ? "Default View" : "Theater Mode"}</span>
              </button>

              <button
                className="actionBtn reloadBtn"
                onClick={handleReload}
              >
                <span>Refresh Stream</span>
              </button>
            </div>
          </div>

          {/* Video Iframe Viewport */}
          <div className="videoViewport">
            <iframe
              key={iframeKey}
              src={streamUrl}
              title={`${title} Player`}
              allowFullScreen
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              className="streamIframe"
            />
          </div>

          {/* Bottom Bar: Server Switcher & Episode Controls */}
          <div className="playerControls">
            <div className="serverSwitcher">
              <div className="serverLabel">
                Switch Server:
              </div>
              <div className="serverList">
                {SERVERS.map((server) => (
                  <button
                    key={server.id}
                    className={`serverBtn ${
                      selectedServer.id === server.id ? "active" : ""
                    }`}
                    onClick={() => handleServerChange(server)}
                  >
                    {server.name}
                  </button>
                ))}
              </div>
            </div>

            {mediaType === "tv" && (
              <div className="episodeNavBtns">
                <button
                  className="navBtn"
                  onClick={handlePrevEp}
                  disabled={!hasPrevEp}
                >
                  Previous Episode
                </button>
                <button
                  className="navBtn primary"
                  onClick={handleNextEp}
                  disabled={!hasNextEp}
                >
                  Next Episode
                </button>
              </div>
            )}
          </div>

          <div className="serverTips">
            <span className="tipBadge">TIP</span>
            <span>
              If the video does not load or is buffering, switch to another server from the buttons above. All servers provide multiple audio and subtitle tracks.
            </span>
          </div>

          {/* TV Show Seasons & Episodes Selection */}
          {mediaType === "tv" && (
            <div className="tvEpisodesExplorer">
              <div className="seasonsBar">
                <h3>Select Season:</h3>
                <div className="seasonsTabs">
                  {availableSeasons.map((season) => (
                    <button
                      key={season.id}
                      className={`seasonTab ${
                        selectedSeason === season.season_number ? "active" : ""
                      }`}
                      onClick={() => {
                        setSelectedSeason(season.season_number);
                        setSelectedEpisode(1);
                        setIframeKey((k) => k + 1);
                      }}
                    >
                      Season {season.season_number}
                    </button>
                  ))}
                </div>
              </div>

              <div className="episodesSection">
                <div className="episodesSectionHeader">
                  <h3>
                    Season {selectedSeason} Episodes ({episodes.length})
                  </h3>
                </div>

                {loadingEpisodes ? (
                  <EpisodeSkeleton count={6} />
                ) : episodes.length > 0 ? (
                  <div className="episodesGrid">
                    {episodes.map((ep) => {
                      const stillUrl = ep.still_path
                        ? url.backdrop + ep.still_path
                        : PosterFallback;
                      const isCurrent =
                        selectedEpisode === ep.episode_number;

                      return (
                        <div
                          key={ep.id}
                          className={`episodeCard ${
                            isCurrent ? "playing" : ""
                          }`}
                          onClick={() => {
                            setSelectedEpisode(ep.episode_number);
                            setIframeKey((k) => k + 1);
                            playerRef.current?.scrollIntoView({
                              behavior: "smooth",
                            });
                          }}
                        >
                          <div className="episodeThumbnail">
                            <Img src={stillUrl} />
                            <div className="playBadge">
                              PLAY
                            </div>
                            <span className="epBadge">
                              EP {ep.episode_number}
                            </span>
                          </div>

                          <div className="episodeDetails">
                            <div className="epMeta">
                              <span className="epNum">
                                Episode {ep.episode_number}
                              </span>
                              {ep.air_date && (
                                <span className="epDate">{ep.air_date}</span>
                              )}
                            </div>
                            <h4 className="epName">{ep.name}</h4>
                            <p className="epOverview">
                              {ep.overview || "No overview available for this episode."}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="noEpisodes">No episodes data found for this season.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </ContentWrapper>
    </section>
  );
};

export default StreamPlayer;
