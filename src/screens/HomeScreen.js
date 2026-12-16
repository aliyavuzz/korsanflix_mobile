import { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  FlatList,
  Pressable,
  StatusBar,
  Image,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import KorsanLogo from "../components/KorsanLogo";
import MediaRow from "../components/MediaRow";
import {
  getTrending,
  getPopular,
  getNowPlaying,
  getTopRated,
  getTVPopular,
  getTVTrending,
  discoverByGenre,
  getGenres,
  getRecommendations,
  TMDB_IMG,
} from "../lib/tmdb";
import { getContinueWatching } from "../lib/storage";
import { t } from "../lib/i18n";
import { isHolidaySeason } from "../lib/season";

const GENRE_ROWS = [28, 35, 878, 27];

export default function HomeScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [continueWatching, setContinueWatching] = useState([]);
  const [showGenres, setShowGenres] = useState(false);
  const [genres, setGenres] = useState([]);
  const [recItems, setRecItems] = useState([]);

  useEffect(() => {
    getContinueWatching().then(setContinueWatching);
    getGenres()
      .then((d) => setGenres(d.genres || []))
      .catch(() => {});
  }, []);

  // Fetch recommendations based on most recent watch
  useEffect(() => {
    if (continueWatching.length === 0) return;
    const latest = continueWatching[0];
    getRecommendations(latest.id, latest.type)
      .then((d) =>
        setRecItems(
          (d.results || []).filter((m) => m.poster_path).slice(0, 20)
        )
      )
      .catch(() => {});
  }, [continueWatching]);

  // Refresh continue watching on focus
  useEffect(() => {
    const unsub = navigation.addListener("focus", () => {
      getContinueWatching().then(setContinueWatching);
    });
    return unsub;
  }, [navigation]);

  const goDetail = useCallback(
    (item) => {
      const type =
        item.media_type ||
        item.type ||
        (item.first_air_date ? "tv" : "movie");
      navigation.navigate("Detail", {
        id: item.id,
        type,
        title: item.title || item.name,
      });
    },
    [navigation]
  );

  return (
    <View style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      {/* STICKY Header — outside ScrollView, respects notch */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.headerLeft}>
          <KorsanLogo size={30} hat={isHolidaySeason()} />
          <Text style={styles.headerTitle}>KORSANFLIX</Text>
        </View>
        <TouchableOpacity
          style={styles.discoverBtn}
          onPress={() => setShowGenres(true)}
        >
          <Text style={styles.discoverText}>{t("nav.discover")}</Text>
        </TouchableOpacity>
      </View>

      {/* Scrollable content */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Continue Watching */}
        {continueWatching.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t("row.continue")}</Text>
            <FlatList
              data={continueWatching}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => `${item.id}-${item.type}`}
              contentContainerStyle={{ paddingHorizontal: 12 }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.cwCard}
                  activeOpacity={0.7}
                  onPress={() => goDetail(item)}
                >
                  {item.poster_path ? (
                    <Image
                      source={{
                        uri: `${TMDB_IMG("w342")}${item.poster_path}`,
                      }}
                      style={styles.cwPoster}
                    />
                  ) : (
                    <View
                      style={[
                        styles.cwPoster,
                        {
                          backgroundColor: "#222",
                          justifyContent: "center",
                          alignItems: "center",
                        },
                      ]}
                    >
                      <Text style={{ color: "#666" }}>?</Text>
                    </View>
                  )}
                  <Text style={styles.cwTitle} numberOfLines={1}>
                    {item.title}
                    {item.type === "tv"
                      ? ` ${t("tv.seasonEpisode", { s: item.season || 1, e: item.episode || 1 })}`
                      : ""}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        )}

        {/* Recommendations */}
        {recItems.length > 0 && (
          <MediaRow
            title={t("row.recommended")}
            fetcher={() => Promise.resolve({ results: recItems })}
            onPress={goDetail}
          />
        )}

        {/* Standard rows */}
        <MediaRow
          title={t("row.trending")}
          fetcher={getTrending}
          onPress={goDetail}
        />
        <MediaRow
          title={t("row.popular")}
          fetcher={getPopular}
          onPress={goDetail}
        />
        <MediaRow
          title={t("row.nowPlaying")}
          fetcher={getNowPlaying}
          onPress={goDetail}
        />

        {/* Genre rows */}
        {GENRE_ROWS.map((id) => (
          <MediaRow
            key={id}
            title={t(`genre.${id}`)}
            fetcher={() => discoverByGenre(id)}
            onPress={goDetail}
          />
        ))}

        <MediaRow
          title={t("row.topRated")}
          fetcher={getTopRated}
          onPress={goDetail}
        />
        <MediaRow
          title={t("row.tvPopular")}
          fetcher={getTVPopular}
          onPress={goDetail}
        />
        <MediaRow
          title={t("row.tvTrending")}
          fetcher={getTVTrending}
          onPress={goDetail}
        />
      </ScrollView>

      {/* Genre Bottom Sheet Modal */}
      <Modal visible={showGenres} animationType="slide" transparent>
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowGenres(false)}
        >
          <View style={styles.genreSheet}>
            <View style={styles.genreHandle} />
            <Text style={styles.genreSheetTitle}>{t("nav.categories")}</Text>
            <FlatList
              data={genres}
              numColumns={2}
              keyExtractor={(g) => String(g.id)}
              contentContainerStyle={{ paddingBottom: 40 }}
              renderItem={({ item: g }) => (
                <TouchableOpacity
                  style={styles.genreChip}
                  onPress={() => {
                    setShowGenres(false);
                    navigation.navigate("GenreResults", {
                      genreId: g.id,
                      genreName: g.name,
                    });
                  }}
                >
                  <Text style={styles.genreChipText}>{g.name}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#000" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 10,
    backgroundColor: "#000",
    zIndex: 10,
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  headerTitle: {
    color: "#e50914",
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: 1,
  },
  discoverBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  discoverText: { color: "#e5e5e5", fontSize: 14, fontWeight: "500" },
  scroll: { flex: 1, backgroundColor: "#141414" },
  section: { marginBottom: 24 },
  sectionTitle: {
    color: "#e5e5e5",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 10,
    paddingHorizontal: 16,
  },
  cwCard: { width: 120, marginHorizontal: 4 },
  cwPoster: {
    width: 120,
    height: 180,
    borderRadius: 4,
    backgroundColor: "#1a1a1a",
  },
  cwTitle: { color: "#999", fontSize: 11, marginTop: 4 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  genreSheet: {
    backgroundColor: "#1a1a1a",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingTop: 12,
    paddingHorizontal: 16,
    maxHeight: "70%",
  },
  genreHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#555",
    alignSelf: "center",
    marginBottom: 16,
  },
  genreSheetTitle: {
    color: "#e5e5e5",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
  },
  genreChip: {
    flex: 1,
    margin: 4,
    paddingVertical: 14,
    paddingHorizontal: 12,
    backgroundColor: "#252525",
    borderRadius: 6,
    alignItems: "center",
  },
  genreChipText: { color: "#e5e5e5", fontSize: 14 },
});
