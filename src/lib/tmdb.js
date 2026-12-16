/**
 * TMDB API client for React Native.
 * API key is bundled — acceptable for mobile apps (not secret like server-side).
 */

const API_KEY = "65d04f4c6fdb9e0733bbbfd31c0ebed0";
const BASE = "https://api.themoviedb.org/3";

export const TMDB_IMG = (size = "w500") => `https://image.tmdb.org/t/p/${size}`;

let _lang = "en-US";
let _ui = "en";

/**
 * Cihaz dili Turkce ise her sey Turkce, degilse her sey Ingilizce (web ile ayni kural).
 */
export function setLocale(deviceLocale) {
  const code = (deviceLocale || "en").split("-")[0].toLowerCase();
  _ui = code === "tr" ? "tr" : "en";
  _lang = _ui === "tr" ? "tr-TR" : "en-US";
}

/** Arayuz dili: "tr" | "en" */
export function getUiLang() {
  return _ui;
}

async function tmdbFetch(path, extraParams = "") {
  const url = `${BASE}${path}?api_key=${API_KEY}&language=${_lang}${extraParams}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`TMDB ${res.status}`);
  return res.json();
}

// Movies & TV
export const getTrending = (page = 1) => tmdbFetch("/trending/movie/week", `&page=${page}`);
export const getPopular = (page = 1) => tmdbFetch("/movie/popular", `&page=${page}`);
export const getNowPlaying = (page = 1) => tmdbFetch("/movie/now_playing", `&page=${page}`);
export const getTopRated = (page = 1) => tmdbFetch("/movie/top_rated", `&page=${page}`);
export const getTVPopular = (page = 1) => tmdbFetch("/tv/popular", `&page=${page}`);
export const getTVTrending = (page = 1) => tmdbFetch("/trending/tv/week", `&page=${page}`);

// Genre discovery
export const discoverByGenre = (genreId, page = 1) =>
  tmdbFetch("/discover/movie", `&with_genres=${genreId}&sort_by=popularity.desc&page=${page}`);

// Detail
export const getDetail = (id, type = "movie") =>
  tmdbFetch(`/${type}/${id}`, `&append_to_response=videos&include_video_language=${_ui},en,null`);

// Season episodes
export const getSeasonEpisodes = (tvId, seasonNum) =>
  tmdbFetch(`/tv/${tvId}/season/${seasonNum}`);

// Similar
export const getSimilar = (id, type = "movie") =>
  tmdbFetch(`/${type}/${id}/similar`, "&page=1");

// Recommendations
export const getRecommendations = (id, type = "movie") =>
  tmdbFetch(`/${type}/${id}/recommendations`, "&page=1");

// Search
export const searchMulti = (query, page = 1) =>
  tmdbFetch("/search/multi", `&query=${encodeURIComponent(query)}&page=${page}`);

// Genre list
export const getGenres = (media = "movie") => tmdbFetch(`/genre/${media}/list`);

// EmbedMaster embed URL builder
const EMBED_BASE = "https://embedmaster.link";
// Player sayfasinin gidebilecegi alan adlari: embedmaster.link, asil player'a (embdmstrplayer.com) 302 ile yonlendiriyor.
export const EMBED_HOSTS = ["embedmaster.link", "embdmstrplayer.com"];

/**
 * subs: [{ label, url }] -> player menusune sub_url[] / sub_label[] olarak eklenir.
 */
export function buildEmbedUrl(id, type = "movie", season, episode, subs = []) {
  const url =
    type === "tv"
      ? `${EMBED_BASE}/tv/${id}/${season || 1}/${episode || 1}`
      : `${EMBED_BASE}/movie/${id}`;
  if (!subs.length) return url;
  return (
    url +
    "?" +
    subs
      .map((s) => `sub_url[]=${encodeURIComponent(s.url)}&sub_label[]=${encodeURIComponent(s.label)}`)
      .join("&")
  );
}

// Altyazilar web sitesinin /api/subtitles servisinden gelir (Wyzie key orada, cache orada).
const SITE_URL = "https://korsanflix.net.tr";
const SUB_LABELS = { tr: "Türkçe", en: "English" };

/**
 * Bu film/bolum icin bulunan altyazilar: [{ label, url }].
 * TR cihazda Turkce + Ingilizce, digerlerinde Ingilizce. En fazla 4 sn bekler; olmazsa [].
 */
export function getAvailableSubs(id, type = "movie", season, episode) {
  const ep = type === "tv" ? `&season=${season || 1}&episode=${episode || 1}` : "";
  const base = `${SITE_URL}/api/subtitles?id=${id}&type=${type}${ep}`;
  const langs = _ui === "tr" ? ["tr", "en"] : ["en"];
  const lookup = Promise.all(
    langs.map((l) =>
      fetch(`${base}&lang=${l}&check=1`)
        .then((r) => (r.ok ? r.json() : {}))
        .then((d) => (d.available ? { label: SUB_LABELS[l], url: `${base}&lang=${l}` } : null))
        .catch(() => null)
    )
  ).then((list) => list.filter(Boolean));
  const timeout = new Promise((resolve) => setTimeout(() => resolve([]), 4000));
  return Promise.race([lookup, timeout]);
}
