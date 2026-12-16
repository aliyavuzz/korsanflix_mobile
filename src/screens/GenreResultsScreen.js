import { useState, useEffect, useCallback } from "react";
import {
  View, Text, FlatList, TouchableOpacity, Image,
  StyleSheet, SafeAreaView, ActivityIndicator,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { discoverByGenre, TMDB_IMG } from "../lib/tmdb";

export default function GenreResultsScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { genreId, genreName } = route.params;

  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const fetchPage = useCallback(
    (p) => {
      if (loading || !hasMore) return;
      setLoading(true);
      discoverByGenre(genreId, p)
        .then((data) => {
          const fresh = (data.results || []).filter((m) => m.poster_path);
          setItems((prev) => {
            const ids = new Set(prev.map((m) => m.id));
            return [...prev, ...fresh.filter((m) => !ids.has(m.id))];
          });
          setPage(p);
          setHasMore(p < (data.total_pages || 1));
          setLoading(false);
        })
        .catch(() => setLoading(false));
    },
    [genreId, loading, hasMore]
  );

  useEffect(() => {
    fetchPage(1);
  }, [genreId]);

  return (
    <SafeAreaView style={styles.safe}>
      <Text style={styles.header}>{genreName}</Text>
      <FlatList
        data={items}
        numColumns={3}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.grid}
        onEndReached={() => { if (hasMore) fetchPage(page + 1); }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={loading ? <ActivityIndicator color="#e50914" style={{ padding: 20 }} /> : null}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            activeOpacity={0.7}
            onPress={() =>
              navigation.navigate("Detail", {
                id: item.id,
                type: item.media_type || "movie",
                title: item.title || item.name,
              })
            }
          >
            <Image source={{ uri: `${TMDB_IMG("w342")}${item.poster_path}` }} style={styles.poster} />
            <Text style={styles.title} numberOfLines={1}>{item.title || item.name}</Text>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#141414" },
  header: { color: "#e5e5e5", fontSize: 22, fontWeight: "700", padding: 16 },
  grid: { paddingHorizontal: 12 },
  card: { flex: 1, margin: 4, maxWidth: "33.3%" },
  poster: { width: "100%", aspectRatio: 2 / 3, borderRadius: 4, backgroundColor: "#1a1a1a" },
  title: { color: "#999", fontSize: 11, marginTop: 4 },
});
