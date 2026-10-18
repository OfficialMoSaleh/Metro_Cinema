import React from "react";
import "./style.scss";

export const MovieCardSkeleton = () => {
  return (
    <div className="movieCardSkeleton">
      <div className="posterBlock skeleton"></div>
      <div className="textBlock">
        <div className="title skeleton"></div>
        <div className="date skeleton"></div>
      </div>
    </div>
  );
};

export const MovieGridSkeleton = ({ count = 10 }) => {
  return (
    <div className="movieGridSkeleton">
      {Array.from({ length: count }).map((_, index) => (
        <MovieCardSkeleton key={index} />
      ))}
    </div>
  );
};

export const EpisodeSkeleton = ({ count = 4 }) => {
  return (
    <div className="episodesSkeletonGrid">
      {Array.from({ length: count }).map((_, idx) => (
        <div className="episodeSkeletonCard" key={idx}>
          <div className="stillBlock skeleton"></div>
          <div className="infoBlock">
            <div className="epTitle skeleton"></div>
            <div className="epDate skeleton"></div>
            <div className="epDesc skeleton"></div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default MovieCardSkeleton;
