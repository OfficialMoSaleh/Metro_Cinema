import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "metro_watch_later";

export const getWatchLater = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Error reading watch later from localStorage", e);
    return [];
  }
};

export const isInWatchLater = (id) => {
  const list = getWatchLater();
  return list.some((item) => String(item.id) === String(id));
};

export const addToWatchLater = (item) => {
  try {
    const list = getWatchLater();
    if (!list.some((i) => String(i.id) === String(item.id))) {
      const entry = {
        id: item.id,
        title: item.title || item.name,
        name: item.name || item.title,
        poster_path: item.poster_path,
        backdrop_path: item.backdrop_path,
        media_type: item.media_type || "movie",
        vote_average: item.vote_average,
        release_date: item.release_date || item.first_air_date,
        addedAt: new Date().toISOString(),
      };
      const updated = [entry, ...list];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new Event("metro_watch_later_updated"));
      return true;
    }
  } catch (e) {
    console.error("Error adding to watch later", e);
  }
  return false;
};

export const removeFromWatchLater = (id) => {
  try {
    const list = getWatchLater();
    const updated = list.filter((i) => String(i.id) !== String(id));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event("metro_watch_later_updated"));
    return true;
  } catch (e) {
    console.error("Error removing from watch later", e);
    return false;
  }
};

export const toggleWatchLater = (item) => {
  if (isInWatchLater(item.id)) {
    removeFromWatchLater(item.id);
    return false;
  } else {
    addToWatchLater(item);
    return true;
  }
};

export const useWatchLater = () => {
  const [items, setItems] = useState(() => getWatchLater());

  useEffect(() => {
    const handler = () => setItems(getWatchLater());
    window.addEventListener("metro_watch_later_updated", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("metro_watch_later_updated", handler);
      window.removeEventListener("storage", handler);
    };
  }, []);

  const isSaved = useCallback(
    (id) => items.some((i) => String(i.id) === String(id)),
    [items]
  );

  return {
    items,
    count: items.length,
    isSaved,
    toggle: toggleWatchLater,
    remove: removeFromWatchLater,
    add: addToWatchLater,
  };
};
