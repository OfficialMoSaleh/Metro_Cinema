// src/utils/watchHistory.js
const STORAGE_KEY = "metro_cinema_watch_history";

export const getWatchHistory = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (err) {
    console.error("Error reading watch history:", err);
    return [];
  }
};

export const addToWatchHistory = (item) => {
  if (!item || !item.id) return;
  try {
    const history = getWatchHistory();
    // Filter out previous entry of the same item if exists
    const filtered = history.filter(
      (h) => !(h.id === item.id && h.mediaType === item.mediaType)
    );

    const newEntry = {
      id: item.id,
      mediaType: item.mediaType || "movie",
      title: item.title || item.name || "Untitled",
      poster_path: item.poster_path || null,
      backdrop_path: item.backdrop_path || null,
      watchedAt: new Date().toISOString(),
      season: item.season || null,
      episode: item.episode || null,
    };

    // Keep up to 30 recent items
    const updated = [newEntry, ...filtered].slice(0, 30);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.error("Error saving watch history:", err);
  }
};

export const removeWatchHistoryItem = (id, mediaType) => {
  try {
    const history = getWatchHistory();
    const updated = history.filter(
      (h) => !(h.id === id && (mediaType ? h.mediaType === mediaType : true))
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.error("Error removing watch history item:", err);
    return [];
  }
};

export const clearWatchHistory = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return [];
  } catch (err) {
    console.error("Error clearing watch history:", err);
    return [];
  }
};
