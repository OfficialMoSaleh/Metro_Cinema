import React from "react";
import ReactPlayer from "react-player/youtube";
import { useLanguage } from "../../context/LanguageContext";
import "./style.scss";

const VideoPopup = ({ show, setShow, videoId, setVideoId }) => {
  const { isAr } = useLanguage();
  const hidePopup = () => {
    setShow(false);
    setVideoId(null);
  };
  return (
    <div className={`videoPopup ${show ? "visible" : ""}`}>
      <div className="opacityLayer" onClick={hidePopup}></div>
      <div className="videoPlayer">
        <span className="closeBtn" onClick={hidePopup}>
          {isAr ? "إغلاق" : "Close"}
        </span>
        <ReactPlayer
          url={`https://www.youtube.com/watch?v=${videoId}`}
          controls
          width="100%"
          height="100%"
        />
      </div>
    </div>
  );
};

export default VideoPopup;