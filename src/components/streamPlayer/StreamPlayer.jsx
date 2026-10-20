import React, { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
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
    name: "Server 1 (VidLink Pro)",
    quality: "4K / 1080p Ultra",
    features: "Arabic Subs & Multi",
    hasArabic: true,
    movie: (id) => `https://vidlink.pro/movie/${id}?primaryColor=f89e00&secondaryColor=1e293b&iconColor=f89e00`,
    tv: (id, s, e) => `https://vidlink.pro/tv/${id}/${s}/${e}?primaryColor=f89e00&secondaryColor=1e293b&iconColor=f89e00`,
  },
  {
    id: "embedsu",
    name: "Server 2 (EmbedSU)",
    quality: "Arabic Subs (Auto)",
    features: "Auto-Subs OpenSub",
    hasArabic: true,
    movie: (id) => `https://embed.su/embed/movie/${id}`,
    tv: (id, s, e) => `https://embed.su/embed/tv/${id}/${s}/${e}`,
  },
  {
    id: "multiembed",
    name: "Server 3 (MultiEmbed)",
    quality: "Multi-Source HD",
    features: "Arabic Subs Engine",
    hasArabic: true,
    movie: (id) => `https://multiembed.mov/?video_id=${id}&tmdb=1`,
    tv: (id, s, e) => `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${s}&e=${e}`,
  },
  {
    id: "vidsrc-icu",
    name: "Server 4 (VidSrc ICU)",
    quality: "1080p Full HD",
    features: "Ad-Lite",
    hasArabic: false,
    movie: (id) => `https://vidsrc.icu/embed/movie/${id}`,
    tv: (id, s, e) => `https://vidsrc.icu/embed/tv/${id}/${s}/${e}`,
  },
  {
    id: "autoembed",
    name: "Server 5 (AutoEmbed)",
    quality: "Auto-Failover",
    features: "High Speed",
    hasArabic: false,
    movie: (id) => `https://autoembed.co/movie/tmdb/${id}`,
    tv: (id, s, e) => `https://autoembed.co/tv/tmdb/${id}-${s}-${e}`,
  },
  {
    id: "smashy",
    name: "Server 6 (SmashyStream)",
    quality: "1080p High Bitrate",
    features: "Multi-Audio",
    hasArabic: false,
    movie: (id) => `https://player.smashy.stream/movie/${id}`,
    tv: (id, s, e) => `https://player.smashy.stream/tv/${id}?s=${s}&e=${e}`,
  },
  {
    id: "vidsrc-xyz",
    name: "Server 7 (VidSrc XYZ)",
    quality: "Standard Mirror",
    features: "Backup",
    hasArabic: false,
    movie: (id) => `https://vidsrc.xyz/embed/movie?tmdb=${id}`,
    tv: (id, s, e) => `https://vidsrc.xyz/embed/tv?tmdb=${id}&season=${s}&episode=${e}`,
  },
  {
    id: "2embed",
    name: "Server 8 (2Embed)",
    quality: "Backup CDN",
    features: "Fallback",
    hasArabic: false,
    movie: (id) => `https://www.2embed.cc/embed/${id}`,
    tv: (id, s, e) => `https://www.2embed.cc/embedtv/${id}&s=${s}&e=${e}`,
  },
];

const StreamPlayer = ({ mediaType, id, title, showData }) => {
  const { url } = useSelector((state) => state.home);

  // Initialize selected server from localStorage if set
  const [selectedServer, setSelectedServer] = useState(() => {
    try {
      const saved = localStorage.getItem("metro_preferred_server");
      const found = SERVERS.find((s) => s.id === saved);
      return found || SERVERS[0];
    } catch {
      return SERVERS[0];
    }
  });

  const [activeTab, setActiveTab] = useState("servers"); // "servers" | "subtitles" | "downloads"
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

  const handleSetDefaultServer = (server) => {
    try {
      localStorage.setItem("metro_preferred_server", server.id);
      toast.success(`${server.name} set as your default server!`);
    } catch (e) {
      console.error(e);
    }
  };

  const handleReload = () => {
    setIframeKey((k) => k + 1);
    toast.success("Stream reloaded");
  };

  // Clean title for search links
  const rawTitle = title || showData?.title || showData?.name || "";
  const cleanTitle = rawTitle.replace(/[^a-zA-Z0-9\s]/g, " ").trim();
  const releaseYear = showData?.release_date || showData?.first_air_date
    ? new Date(showData.release_date || showData.first_air_date).getFullYear()
    : "";
  const titleWithYear = releaseYear ? `${cleanTitle} ${releaseYear}` : cleanTitle;
  const encodedQuery = encodeURIComponent(titleWithYear);
  const encodedRaw = encodeURIComponent(cleanTitle);

  // Direct download mirror url
  const directMirrorUrl = `https://vidlink.pro/download/${mediaType}/${id}${
    mediaType === "tv" ? `?season=${selectedSeason}&episode=${selectedEpisode}` : ""
  }`;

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

              <button className="actionBtn reloadBtn" onClick={handleReload}>
                <span>Refresh Stream</span>
              </button>
            </div>
          </div>

          {/* Quick Arabic Direct Mirrors Banner */}
          <div className="arabicMirrorsBanner">
            <div className="bannerLeft">
              <div className="bilingualHeroBadge">
                <span className="badgeAr">ترجمة عربية مدمجة</span>
                <span className="badgeEn">AUTO SUBS</span>
              </div>
              <span className="bannerText">
                مشاهدة العمل مترجم عربي فوراً وبدون أي إعدادات:
              </span>
            </div>
            <div className="bannerMirrors">
              <a
                href={`https://www.faselhd.top/?s=${encodeURIComponent(cleanTitle)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mirrorBtn fasel"
              >
                <span className="arTextPart">فاصل إعلاني</span>
                <span className="enTagPart">FASELHD</span>
              </a>
              <a
                href={`https://akwam.to/search?q=${encodeURIComponent(cleanTitle)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mirrorBtn akwam"
              >
                <span className="arTextPart">أكوام</span>
                <span className="enTagPart">AKWAM</span>
              </a>
              <a
                href={`https://mycima.wecima.show/search/${encodeURIComponent(cleanTitle)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mirrorBtn wecima"
              >
                <span className="arTextPart">وي سيما</span>
                <span className="enTagPart">WECIMA</span>
              </a>
              <a
                href={`https://m.arabseed.show/find/?find=${encodeURIComponent(cleanTitle)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mirrorBtn arabseed"
              >
                <span className="arTextPart">عرب سيد</span>
                <span className="enTagPart">ARABSEED</span>
              </a>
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

          {/* Player Utility Navigation Tabs (Arabic Hub / Servers / Subtitles / Downloads) */}
          <div className="playerUtilityTabs">
            <button
              className={`utilityTabBtn ${activeTab === "arabic-hub" ? "active" : ""}`}
              onClick={() => setActiveTab("arabic-hub")}
            >
              <span className="tabAr">سيرفرات عربية</span>
              <span className="tabEn">ARABIC HUBS</span>
            </button>
            <button
              className={`utilityTabBtn ${activeTab === "servers" ? "active" : ""}`}
              onClick={() => setActiveTab("servers")}
            >
              <span className="tabAr">مشغلات البث</span>
              <span className="tabEn">SERVERS ({SERVERS.length})</span>
            </button>
            <button
              className={`utilityTabBtn ${activeTab === "subtitles" ? "active" : ""}`}
              onClick={() => setActiveTab("subtitles")}
            >
              <span className="tabAr">الترجمة وملفات SRT</span>
              <span className="tabEn">SUBTITLES</span>
            </button>
            <button
              className={`utilityTabBtn ${activeTab === "downloads" ? "active" : ""}`}
              onClick={() => setActiveTab("downloads")}
            >
              <span className="tabAr">مركز التحميل</span>
              <span className="tabEn">DOWNLOADS (4K / 1080P)</span>
            </button>
          </div>

          {/* TAB 0: ARABIC STREAMING PLATFORMS (100% Arabic Subbed) */}
          {activeTab === "arabic-hub" && (
            <div className="tabContent arabicHubTabContent">
              <div className="arabicHubHero">
                <div className="bilingualHeroBadge">
                  <span className="badgeAr">ترجمة عربية مدمجة</span>
                  <span className="badgeEn">HARDCODED ARABIC SUBS</span>
                </div>
                <h3>أقوى منصات السينما العربية لمشاهدة الفيلم مترجم فوراً</h3>
                <p className="heroDesc">
                  هذه المنصات توفر الفيلم بترجمة عربية مدمجة رسمية داخل شاشة الفيديو تلقائياً وبدون الحاجة لأي ملفات خارجية:
                </p>
              </div>

              <div className="arabicPlatformsGrid">
                {/* 1. فاصل إعلاني */}
                <div className="platformCard fasel">
                  <div className="platformHeader">
                    <div className="platformHeaderRow">
                      <span className="platformBadge">الأكثر شهرة وجودة</span>
                      <span className="qualityTag">1080P FHD</span>
                    </div>
                    <div className="platformTitleRow">
                      <h4 className="cardArTitle">فاصل إعلاني</h4>
                      <span className="cardEnTag">FASELHD</span>
                    </div>
                  </div>
                  <p className="platformDesc">
                    سيرفرات فائقة السرعة بجودة Full HD 1080p وترجمة عربية دقيقة مدمجة مع دعم كامل للهواتف الذكية.
                  </p>
                  <a
                    href={`https://www.faselhd.top/?s=${encodeURIComponent(cleanTitle)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="platformActionBtn"
                  >
                    <span className="btnAr">مشاهدة فورية</span>
                    <span className="btnEn">STREAM NOW</span>
                  </a>
                </div>

                {/* 2. أكوام */}
                <div className="platformCard akwam">
                  <div className="platformHeader">
                    <div className="platformHeaderRow">
                      <span className="platformBadge">مكتبة شاملة وسيرفرات متعددة</span>
                      <span className="qualityTag">MULTI-SOURCE</span>
                    </div>
                    <div className="platformTitleRow">
                      <h4 className="cardArTitle">أكوام</h4>
                      <span className="cardEnTag">AKWAM</span>
                    </div>
                  </div>
                  <p className="platformDesc">
                    أقدم منصة عربية متخصصة في الأفلام الأجنبية المترجمة مع روابط مشاهدة وتحميل مباشر بأكثر من جودة.
                  </p>
                  <a
                    href={`https://akwam.to/search?q=${encodeURIComponent(cleanTitle)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="platformActionBtn"
                  >
                    <span className="btnAr">مشاهدة فورية</span>
                    <span className="btnEn">STREAM NOW</span>
                  </a>
                </div>

                {/* 3. وي سيما */}
                <div className="platformCard wecima">
                  <div className="platformHeader">
                    <div className="platformHeaderRow">
                      <span className="platformBadge">سريع وخفيف</span>
                      <span className="qualityTag">AD-LITE FAST</span>
                    </div>
                    <div className="platformTitleRow">
                      <h4 className="cardArTitle">وي سيما</h4>
                      <span className="cardEnTag">WECIMA</span>
                    </div>
                  </div>
                  <p className="platformDesc">
                    تشغيل سريع للفيلم مترجم بأقل إعلانات وسيرفرات بدون تقطيع وسرعة تحميل عالية.
                  </p>
                  <a
                    href={`https://mycima.wecima.show/search/${encodeURIComponent(cleanTitle)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="platformActionBtn"
                  >
                    <span className="btnAr">مشاهدة فورية</span>
                    <span className="btnEn">STREAM NOW</span>
                  </a>
                </div>

                {/* 4. عرب سيد */}
                <div className="platformCard arabseed">
                  <div className="platformHeader">
                    <div className="platformHeaderRow">
                      <span className="platformBadge">سيرفرات خاصة</span>
                      <span className="qualityTag">MULTI-BITRATE</span>
                    </div>
                    <div className="platformTitleRow">
                      <h4 className="cardArTitle">عرب سيد</h4>
                      <span className="cardEnTag">ARABSEED</span>
                    </div>
                  </div>
                  <p className="platformDesc">
                    توفير النسخ المترجمة فور صدورها مع دعم جودات مختلفة (1080p, 720p, 480p) لأصحاب الباقات المحدودة.
                  </p>
                  <a
                    href={`https://m.arabseed.show/find/?find=${encodeURIComponent(cleanTitle)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="platformActionBtn"
                  >
                    <span className="btnAr">مشاهدة فورية</span>
                    <span className="btnEn">STREAM NOW</span>
                  </a>
                </div>

                {/* 5. إيجي ديد */}
                <div className="platformCard egydead">
                  <div className="platformHeader">
                    <div className="platformHeaderRow">
                      <span className="platformBadge">تحديثات فورية</span>
                      <span className="qualityTag">NEW RELEASES</span>
                    </div>
                    <div className="platformTitleRow">
                      <h4 className="cardArTitle">إيجي ديد</h4>
                      <span className="cardEnTag">EGYDEAD</span>
                    </div>
                  </div>
                  <p className="platformDesc">
                    مشغل سلس بدقة عالية مع ترجمة عربية مدمجة وخيارات تشغيل بديلة.
                  </p>
                  <a
                    href={`https://egydead.live/?s=${encodeURIComponent(cleanTitle)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="platformActionBtn"
                  >
                    <span className="btnAr">مشاهدة فورية</span>
                    <span className="btnEn">STREAM NOW</span>
                  </a>
                </div>

                {/* 6. بحث Google الذكي */}
                <div className="platformCard searchCard">
                  <div className="platformHeader">
                    <div className="platformHeaderRow">
                      <span className="platformBadge">بحث سينمائي شامل</span>
                      <span className="qualityTag">GOOGLE SEARCH</span>
                    </div>
                    <div className="platformTitleRow">
                      <h4 className="cardArTitle">محرك البحث المباشر</h4>
                      <span className="cardEnTag">ALL STREAM</span>
                    </div>
                  </div>
                  <p className="platformDesc">
                    بحث مباشر ومحدد لجلب جميع روابط مشاهدة {cleanTitle} مترجم على الإنترنت بضغطة زر.
                  </p>
                  <a
                    href={`https://www.google.com/search?q=${encodeURIComponent(
                      `مشاهدة فيلم ${cleanTitle} ${releaseYear} مترجم كامل فاصل اعلاني ايجي بست`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="platformActionBtn search"
                  >
                    <span className="btnAr">بحث مباشر</span>
                    <span className="btnEn">SEARCH NOW</span>
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* TAB 1: SERVERS MATRIX */}
          {activeTab === "servers" && (
            <div className="tabContent serversTabContent">
              <div className="serversGrid">
                {SERVERS.map((server) => {
                  const isCurrent = selectedServer.id === server.id;
                  return (
                    <div
                      key={server.id}
                      className={`serverCard ${isCurrent ? "active" : ""} ${
                        server.hasArabic ? "has-arabic" : ""
                      }`}
                      onClick={() => handleServerChange(server)}
                    >
                      <div className="serverInfo">
                        <div className="serverTitleRow">
                          <span className="serverName">{server.name}</span>
                          {isCurrent && <span className="activeDot">ACTIVE</span>}
                        </div>
                        <div className="serverBadges">
                          {server.hasArabic && (
                            <span className="arabicTag">ARABIC SUBS</span>
                          )}
                          <span className="qualityTag">{server.quality}</span>
                          <span className="featureTag">{server.features}</span>
                        </div>
                      </div>

                      <div className="serverActions">
                        <button
                          className="switchBtn"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleServerChange(server);
                          }}
                        >
                          {isCurrent ? "Playing" : "Switch"}
                        </button>
                        <button
                          className="makeDefaultBtn"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSetDefaultServer(server);
                          }}
                          title="Save as preferred stream server"
                        >
                          Set Default
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {mediaType === "tv" && (
                <div className="episodeNavRow">
                  <button
                    className="epNavBtn"
                    onClick={handlePrevEp}
                    disabled={!hasPrevEp}
                  >
                    Previous Episode
                  </button>
                  <span className="epTracker">
                    Season {selectedSeason} • Episode {selectedEpisode} of {episodes.length}
                  </span>
                  <button
                    className="epNavBtn primary"
                    onClick={handleNextEp}
                    disabled={!hasNextEp}
                  >
                    Next Episode
                  </button>
                </div>
              )}

              <div className="serverTips">
                <span className="tipBadge">STREAM TIP</span>
                <span>
                  All servers offer multi-language subtitles and adaptive bitrates. If any server buffers or encounters errors, click any of the 8 alternative high-speed mirrors above.
                </span>
              </div>
            </div>
          )}

          {/* TAB 2: SUBTITLES & ARABIC TRANSLATION */}
          {activeTab === "subtitles" && (
            <div className="tabContent subtitlesTabContent">
              <div className="subtitlesGuideCard">
                <div className="guideHeader">
                  <div className="bilingualHeroBadge">
                    <span className="badgeAr">دليل الترجمة وملفات الصوت</span>
                    <span className="badgeEn">SUBTITLES & AUDIO</span>
                  </div>
                  <h3 className="guideTitleAr">دليل تفعيل وتحميل الترجمة العربية</h3>
                  <p className="guideIntro">
                    إذا لم تظهر الترجمة العربية تلقائياً في شاشة المشغل، يمكنك تفعيلها أو تبديل السيرفر أو تحميل ملف الترجمة بنقرة واحدة:
                  </p>
                </div>

                {/* Recommended Arabic Servers Quick Switch */}
                <div className="arabicServersAlert">
                  <div className="alertTitle">
                    <span className="alertBadge">موصى به للترجمة</span>
                    <strong className="alertHeading">أفضل 3 سيرفرات تدعم الترجمة العربية تلقائياً:</strong>
                  </div>
                  <div className="quickSwitchRow">
                    {SERVERS.filter((s) => s.hasArabic).map((arabicServer) => {
                      const isCurrent = selectedServer.id === arabicServer.id;
                      return (
                        <button
                          key={arabicServer.id}
                          className={`arabicSwitchBtn ${isCurrent ? "active" : ""}`}
                          onClick={() => handleServerChange(arabicServer)}
                        >
                          <span className="serverNameText">{arabicServer.name}</span>
                          <span className="miniBadge">
                            {isCurrent ? "قيد التشغيل" : "تبديل الآن"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step by Step Instructions */}
                <div className="guideSteps">
                  <div className="guideStep">
                    <span className="stepNum">1</span>
                    <div className="stepText">
                      <strong className="stepHeading">تفعيل الترجمة المدمجة:</strong> اضغط على زر <span className="enPillTag">CC</span> أو أيقونة الإعدادات <span className="enPillTag">Settings</span> في الزاوية السفلية لشريط الفيديو.
                    </div>
                  </div>
                  <div className="guideStep">
                    <span className="stepNum">2</span>
                    <div className="stepText">
                      <strong className="stepHeading">اختيار اللغة:</strong> اختر <span className="enPillTag">Arabic</span> من قائمة اللغات وستظهر الترجمة المتزامنة فوراً على الفيديو.
                    </div>
                  </div>
                  <div className="guideStep">
                    <span className="stepNum">3</span>
                    <div className="stepText">
                      <strong className="stepHeading">رفع ترجمة خارجية:</strong> في سيرفر <span className="enPillTag">VidLink Pro</span>، يمكنك الضغط على <span className="enPillTag">CC</span> ثم اختيار <span className="enPillTag">Upload Subtitle</span> لاختيار أي ملف <span className="enPillTag">.SRT</span> من جهازك ليعمل فوراً داخل المشغل.
                    </div>
                  </div>
                </div>

                {/* External Subtitle Files */}
                <div className="externalSubsSection">
                  <h4 className="extTitleAr">تحميل ملف الترجمة العربي المخصص لهذا العمل</h4>
                  <p className="extDescAr">
                    اختر أحد الروابط المباشرة التالية للبحث الفوري عن ملف الترجمة العربي المطابق للعمل:
                  </p>
                  <div className="subsLinksRow">
                    <a
                      href={`https://subdl.com/search/${encodedQuery}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="subDownloadLink primary"
                    >
                      <span className="linkAr">تحميل ملفات الترجمة</span>
                      <span className="linkEn">SUBDL (ARABIC #1)</span>
                    </a>
                    <a
                      href={`https://www.opensubtitles.org/en/search/sublanguageid-ara/moviename-${encodedRaw}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="subDownloadLink secondary"
                    >
                      <span className="linkAr">قاعدة الترجمات المفتوحة</span>
                      <span className="linkEn">OPENSUBTITLES AR</span>
                    </a>
                    <a
                      href={`https://yts-subs.com/search/${encodedRaw}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="subDownloadLink secondary"
                    >
                      <span className="linkAr">ترجمات متزامنة للنسخ العالية</span>
                      <span className="linkEn">YTS SUBS</span>
                    </a>
                    <a
                      href={`https://www.google.com/search?q=${encodeURIComponent(
                        `${cleanTitle} ${releaseYear} ترجمة عربي srt`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="subDownloadLink search"
                    >
                      <span className="linkAr">بحث جوجل المباشر عن الترجمة</span>
                      <span className="linkEn">GOOGLE SEARCH</span>
                    </a>
                  </div>

                  <div className="howToUseSubBox">
                    <span className="tipLabel">طريقة الاستخدام:</span>
                    <span className="tipDesc">
                      بعد تنزيل ملف الترجمة، يمكنك إما سحبه وإفلاته داخل مشغل VidLink Pro بالضغط على (CC ثم Upload Subtitle)، أو تشغيل الفيلم عبر برنامج مثل VLC Media Player أو MX Player وسحب الملف فوقه مباشرة.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: DOWNLOAD HUB */}
          {activeTab === "downloads" && (
            <div className="tabContent downloadsTabContent">
              <div className="downloadHero">
                <span className="dlBadge">OFFLINE & MIRRORS</span>
                <h3>High-Speed Downloads & Torrents</h3>
                <p>
                  Save {cleanTitle} to watch offline on your device in stunning 4K, 1080p, or 720p resolution.
                </p>
              </div>

              <div className="qualityCardsGrid">
                {/* 4K Ultra HD */}
                <div className="qualityCard ultra">
                  <div className="qualityHeader">
                    <span className="resTag">4K ULTRA HD</span>
                    <span className="codecTag">HEVC x265</span>
                  </div>
                  <div className="qualityDetails">
                    <div className="qItem">
                      <span className="qLabel">Resolution:</span>
                      <span className="qVal">3840 x 2160 (2160p)</span>
                    </div>
                    <div className="qItem">
                      <span className="qLabel">Audio:</span>
                      <span className="qVal">Dolby 5.1 / Atmos</span>
                    </div>
                    <div className="qItem">
                      <span className="qLabel">Approx. Size:</span>
                      <span className="qVal">4.5 GB - 8.0 GB</span>
                    </div>
                  </div>
                  <div className="cardDlActions">
                    <a
                      href={`https://torrentgalaxy.to/torrents.php?search=${encodedQuery}+2160p`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="dlBtn primary"
                    >
                      Search 4K Torrent
                    </a>
                  </div>
                </div>

                {/* 1080p Full HD */}
                <div className="qualityCard fullhd">
                  <div className="qualityHeader">
                    <span className="resTag">1080P FULL HD</span>
                    <span className="codecTag">BluRay / WEB-DL</span>
                  </div>
                  <div className="qualityDetails">
                    <div className="qItem">
                      <span className="qLabel">Resolution:</span>
                      <span className="qVal">1920 x 1080 (1080p)</span>
                    </div>
                    <div className="qItem">
                      <span className="qLabel">Audio:</span>
                      <span className="qVal">AAC 5.1 / Stereo</span>
                    </div>
                    <div className="qItem">
                      <span className="qLabel">Approx. Size:</span>
                      <span className="qVal">1.6 GB - 2.4 GB</span>
                    </div>
                  </div>
                  <div className="cardDlActions">
                    <a
                      href={directMirrorUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="dlBtn direct"
                    >
                      Fast Direct Mirror
                    </a>
                    <a
                      href={`https://yts.mx/browse-movies/${encodedRaw}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="dlBtn primary"
                    >
                      Search 1080p Torrent
                    </a>
                  </div>
                </div>

                {/* 720p HD */}
                <div className="qualityCard hd">
                  <div className="qualityHeader">
                    <span className="resTag">720P HD READY</span>
                    <span className="codecTag">Compact MP4</span>
                  </div>
                  <div className="qualityDetails">
                    <div className="qItem">
                      <span className="qLabel">Resolution:</span>
                      <span className="qVal">1280 x 720 (720p)</span>
                    </div>
                    <div className="qItem">
                      <span className="qLabel">Compatibility:</span>
                      <span className="qVal">Mobile / Tablet / PC</span>
                    </div>
                    <div className="qItem">
                      <span className="qLabel">Approx. Size:</span>
                      <span className="qVal">750 MB - 1.1 GB</span>
                    </div>
                  </div>
                  <div className="cardDlActions">
                    <a
                      href={directMirrorUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="dlBtn direct"
                    >
                      Fast Direct Mirror
                    </a>
                    <a
                      href={`https://1337x.to/search/${encodedQuery}+720p/1/`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="dlBtn primary"
                    >
                      Search 720p Torrent
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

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
                      const isCurrent = selectedEpisode === ep.episode_number;

                      return (
                        <div
                          key={ep.id}
                          className={`episodeCard ${isCurrent ? "playing" : ""}`}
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
                            <div className="playBadge">PLAY</div>
                            <span className="epBadge">EP {ep.episode_number}</span>
                          </div>

                          <div className="episodeDetails">
                            <div className="epMeta">
                              <span className="epNum">Episode {ep.episode_number}</span>
                              {ep.air_date && <span className="epDate">{ep.air_date}</span>}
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
