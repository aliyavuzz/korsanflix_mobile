import { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { getDetail, getSimilar, getSeasonEpisodes, TMDB_IMG } from "../lib/tmdb";
import { t } from "../lib/i18n";

const { width: SCREEN_W } = Dimensions.get("window");

export default function DetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { id, type } = route.params;

  const [detail, setDetail] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);

  // Accordion state for TV seasons
  const [expandedSeason, setExpandedSeason] = useState(null);
  const [seasonEpisodes, setSeasonEpisodes] = useState({});
  const [loadingSeason, setLoadingSeason] = useState(null);

  useEffect(() => {
    setLoading(true);
    setExpandedSeason(null);
    setSeasonEpisodes({});
    getDetail(id, type)
      .then(setDetail)
      .catch(() => {})
      .finally(() => setLoading(false));

    getSimilar(id, type)
      .then((d) =>
        setSimilar(
          (d.results || []).filter((m) => m.poster_path).slice(0, 12)
        )
      )
      .catch(() => {});
  }, [id, type]);

  // Fetch episodes when a season is expanded
  const toggleSeason = (seasonNum) => {
    if (expandedSeason === seasonNum) {
      setExpandedSeason(null);
      return;
    }
    setExpandedSeason(seasonNum);

    // Already cached
    if (seasonEpisodes[seasonNum]) return;

    setLoadingSeason(seasonNum);
    getSeasonEpisodes(id, seasonNum)
      .then((data) => {
        setSeasonEpisodes((prev) => ({
          ...prev,
          [seasonNum]: data.episodes || [],
        }));
      })
      .catch(() => {
        setSeasonEpisodes((prev) => ({ ...prev, [seasonNum]: [] }));
      })
      .finally(() => setLoadingSeason(null));
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#e50914" />
      </View>
    );
  }

  if (!detail) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{t("status.noDetail")}</Text>
      </View>
    );
  }

  const title = detail.title || detail.name || "";
  const year = (detail.release_date || detail.first_air_date || "").substring(
    0,
    4
  );
  const rating = detail.vote_average ? detail.vote_average.toFixed(1) : "";
  const genres = (detail.genres || []).map((g) => g.name).join(", ");
  const isTV = type === "tv";
  const totalSeasons = detail.number_of_seasons || 1;

  const handlePlay = (s, ep) => {
    navigation.navigate("Player", {
      id,
      type,
      title,
      poster_path: detail.poster_path || "",
      season: s || 1,
      episode: ep || 1,
      totalSeasons,
    });
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      {/* Backdrop */}
      {detail.backdrop_path && (
        <Image
          source={{ uri: `${TMDB_IMG("w780")}${detail.backdrop_path}` }}
          style={styles.backdrop}
        />
      )}

      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>

        <View style={styles.meta}>
          {rating ? <Text style={styles.rating}>{rating} puan</Text> : null}
          {year ? <Text style={styles.metaText}>{year}</Text> : null}
          {isTV && (
            <Text style={styles.metaText}>{totalSeasons} Sezon</Text>
          )}
        </View>

        {/* Play button */}
        <TouchableOpacity
          style={styles.playBtn}
          activeOpacity={0.8}
          onPress={() => handlePlay(1, 1)}
        >
          <Text style={styles.playText}>{t("action.play")}</Text>
        </TouchableOpacity>

        {detail.overview ? (
          <Text style={styles.overview}>{detail.overview}</Text>
        ) : null}
        {genres ? <Text style={styles.genres}>{t("detail.genres")} {genres}</Text> : null}

        {/* TV Season Accordion */}
        {isTV && (
          <View style={styles.seasonsSection}>
            <Text style={styles.sectionTitle}>{t("tv.episodes")}</Text>
            {Array.from({ length: totalSeasons }, (_, i) => i + 1).map(
              (sNum) => {
                const isExpanded = expandedSeason === sNum;
                const eps = seasonEpisodes[sNum] || [];
                const isLoading = loadingSeason === sNum;

                return (
                  <View key={sNum} style={styles.seasonBlock}>
                    {/* Season header — tap to expand/collapse */}
                    <TouchableOpacity
                      style={[
                        styles.seasonHeader,
                        isExpanded && styles.seasonHeaderActive,
                      ]}
                      activeOpacity={0.7}
                      onPress={() => toggleSeason(sNum)}
                    >
                      <Text style={styles.seasonHeaderText}>
                        Sezon {sNum}
                      </Text>
                      <Text style={styles.chevron}>
                        {isExpanded ? "▲" : "▼"}
                      </Text>
                    </TouchableOpacity>

                    {/* Expanded episode list */}
                    {isExpanded && (
                      <View style={styles.episodeList}>
                        {isLoading && (
                          <ActivityIndicator
                            color="#e50914"
                            style={{ paddingVertical: 16 }}
                          />
                        )}
                        {!isLoading &&
                          eps.map((ep) => (
                            <TouchableOpacity
                              key={ep.episode_number}
                              style={styles.episodeRow}
                              activeOpacity={0.7}
                              onPress={() =>
                                handlePlay(sNum, ep.episode_number)
                              }
                            >
                              {/* Episode still image */}
                              <View style={styles.episodeThumb}>
                                {ep.still_path ? (
                                  <Image
                                    source={{
                                      uri: `${TMDB_IMG("w300")}${ep.still_path}`,
                                    }}
                                    style={styles.episodeImg}
                                  />
                                ) : (
                                  <View style={styles.episodeImgPlaceholder}>
                                    <Text style={styles.placeholderNum}>
                                      {ep.episode_number}
                                    </Text>
                                  </View>
                                )}
                                {/* Play overlay */}
                                <View style={styles.playOverlay}>
                                  <Text style={styles.playOverlayIcon}>▶</Text>
                                </View>
                              </View>

                              {/* Episode info */}
                              <View style={styles.episodeInfo}>
                                <Text style={styles.episodeTitle} numberOfLines={1}>
                                  {ep.episode_number}. {ep.name || t("tv.episode", { n: ep.episode_number })}
                                </Text>
                                {ep.runtime ? (
                                  <Text style={styles.episodeRuntime}>
                                    {t("tv.minutes", { n: ep.runtime })}
                                  </Text>
                                ) : null}
                                {ep.overview ? (
                                  <Text
                                    style={styles.episodeOverview}
                                    numberOfLines={2}
                                  >
                                    {ep.overview}
                                  </Text>
                                ) : null}
                              </View>
                            </TouchableOpacity>
                          ))}
                        {!isLoading && eps.length === 0 && (
                          <Text style={styles.noEpisodes}>
                            {t("tv.noEpisodes")}
                          </Text>
                        )}
                      </View>
                    )}
                  </View>
                );
              }
            )}
          </View>
        )}

        {/* Similar */}
        {similar.length > 0 && (
          <View style={styles.similarSection}>
            <Text style={styles.sectionTitle}>{t("detail.similar")}</Text>
            <FlatList
              data={similar}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => String(item.id)}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.similarCard}
                  activeOpacity={0.7}
                  onPress={() =>
                    navigation.push("Detail", {
                      id: item.id,
                      type: item.media_type || type,
                      title: item.title || item.name,
                    })
                  }
                >
                  <Image
                    source={{
                      uri: `${TMDB_IMG("w342")}${item.poster_path}`,
                    }}
                    style={styles.similarPoster}
                  />
                  <Text style={styles.similarTitle} numberOfLines={1}>
                    {item.title || item.name}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#141414" },
  centered: {
    flex: 1,
    backgroundColor: "#141414",
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: { color: "#999", fontSize: 16 },
  backdrop: {
    width: SCREEN_W,
    height: SCREEN_W * 0.56,
    backgroundColor: "#000",
  },
  content: { padding: 16 },
  title: {
    color: "#e5e5e5",
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 8,
  },
  meta: { flexDirection: "row", gap: 12, marginBottom: 16 },
  rating: { color: "#46d369", fontWeight: "700", fontSize: 14 },
  metaText: { color: "#999", fontSize: 14 },
  playBtn: {
    backgroundColor: "#e50914",
    paddingVertical: 14,
    borderRadius: 4,
    alignItems: "center",
    marginBottom: 16,
  },
  playText: { color: "white", fontSize: 16, fontWeight: "700" },
  overview: {
    color: "#e5e5e5",
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 12,
  },
  genres: { color: "#999", fontSize: 13, marginBottom: 16 },

  // Seasons accordion
  seasonsSection: { marginTop: 8, marginBottom: 16 },
  sectionTitle: {
    color: "#e5e5e5",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  seasonBlock: { marginBottom: 2 },
  seasonHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#1e1e1e",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 4,
  },
  seasonHeaderActive: {
    backgroundColor: "#2a2a2a",
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  seasonHeaderText: { color: "#e5e5e5", fontSize: 15, fontWeight: "600" },
  chevron: { color: "#808080", fontSize: 12 },

  // Episode list
  episodeList: {
    backgroundColor: "#1a1a1a",
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
    paddingVertical: 4,
  },
  episodeRow: {
    flexDirection: "row",
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: "center",
  },
  episodeThumb: {
    width: 130,
    height: 73,
    borderRadius: 4,
    overflow: "hidden",
    backgroundColor: "#252525",
    marginRight: 12,
  },
  episodeImg: { width: "100%", height: "100%" },
  episodeImgPlaceholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#252525",
  },
  placeholderNum: { color: "#555", fontSize: 22, fontWeight: "700" },
  playOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  playOverlayIcon: { color: "#fff", fontSize: 22 },
  episodeInfo: { flex: 1 },
  episodeTitle: { color: "#e5e5e5", fontSize: 14, fontWeight: "600" },
  episodeRuntime: { color: "#808080", fontSize: 12, marginTop: 2 },
  episodeOverview: {
    color: "#808080",
    fontSize: 12,
    lineHeight: 17,
    marginTop: 4,
  },
  noEpisodes: {
    color: "#666",
    textAlign: "center",
    paddingVertical: 16,
    fontSize: 13,
  },

  // Similar
  similarSection: { marginTop: 8 },
  similarCard: { width: 100, marginRight: 8 },
  similarPoster: {
    width: 100,
    height: 150,
    borderRadius: 4,
    backgroundColor: "#1a1a1a",
  },
  similarTitle: { color: "#999", fontSize: 11, marginTop: 4 },
});
