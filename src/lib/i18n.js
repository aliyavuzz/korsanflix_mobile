/**
 * Arayuz metinleri (web'deki app/lib/i18n.js ile ayni anahtar duzeni).
 * Dil, App.js'te cihaz dilinden setLocale() ile belirlenir: tr -> Turkce, digerleri -> Ingilizce.
 * `{x}` yer tutuculari t("key", { x }) ile doldurulur.
 */
import { getUiLang } from "./tmdb";

const DICT = {
  tr: {
    "nav.home": "Ana Sayfa",
    "nav.search": "Ara",
    "nav.recent": "Son",
    "nav.discover": "Keşfet",
    "nav.categories": "Kategoriler",
    "nav.details": "Detay",
    "nav.back": "Geri",

    "row.continue": "İzlemeye Devam Et",
    "row.recommended": "Sizin İçin Öneriler",
    "row.trending": "Bu Hafta Trend",
    "row.popular": "Popüler Filmler",
    "row.nowPlaying": "Vizyonda",
    "row.topRated": "En Çok Oy Alan",
    "row.tvPopular": "Popüler Diziler",
    "row.tvTrending": "Trend Diziler",

    "genre.fallback": "Kategori",
    "genre.28": "Aksiyon",
    "genre.35": "Komedi",
    "genre.878": "Bilim Kurgu",
    "genre.27": "Korku",

    "search.placeholder": "Film veya dizi ara...",

    "action.play": "▶  İZLE",

    "status.noResults": "Sonuç bulunamadı.",
    "status.noDetail": "Detay bulunamadı.",

    "detail.similar": "Benzer İçerikler",
    "detail.genres": "Türler:",

    "recent.title": "Son İzlenenler",
    "recent.empty": "Henüz bir şey izlemediniz.",

    "tv.episodes": "Bölümler",
    "tv.episode": "Bölüm {n}",
    "tv.seasonEpisode": "S{s}B{e}",
    "tv.minutes": "{n} dk",
    "tv.noEpisodes": "Bölüm bilgisi bulunamadı.",
  },
  en: {
    "nav.home": "Home",
    "nav.search": "Search",
    "nav.recent": "Recent",
    "nav.discover": "Discover",
    "nav.categories": "Categories",
    "nav.details": "Details",
    "nav.back": "Back",

    "row.continue": "Continue Watching",
    "row.recommended": "Recommended for You",
    "row.trending": "Trending This Week",
    "row.popular": "Popular Movies",
    "row.nowPlaying": "Now Playing",
    "row.topRated": "Top Rated",
    "row.tvPopular": "Popular TV Shows",
    "row.tvTrending": "Trending TV Shows",

    "genre.fallback": "Category",
    "genre.28": "Action",
    "genre.35": "Comedy",
    "genre.878": "Science Fiction",
    "genre.27": "Horror",

    "search.placeholder": "Search movies or TV shows...",

    "action.play": "▶  PLAY",

    "status.noResults": "No results found.",
    "status.noDetail": "Details not found.",

    "detail.similar": "More Like This",
    "detail.genres": "Genres:",

    "recent.title": "Recently Watched",
    "recent.empty": "You haven't watched anything yet.",

    "tv.episodes": "Episodes",
    "tv.episode": "Episode {n}",
    "tv.seasonEpisode": "S{s}E{e}",
    "tv.minutes": "{n} min",
    "tv.noEpisodes": "No episode info found.",
  },
};

export function t(key, vars) {
  const lang = getUiLang();
  const str = (DICT[lang] && DICT[lang][key]) ?? DICT.en[key] ?? key;
  if (!vars) return str;
  return str.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? String(vars[k]) : m));
}
