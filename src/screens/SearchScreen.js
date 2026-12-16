import { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { searchMulti, TMDB_IMG } from "../lib/tmdb";
import { t } from "../lib/i18n";

export default function SearchScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = useCallback((text) => {
    setQuery(text);
    if (!text.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    searchMulti(text.trim())
      .then((data) => {
        setResults(
          (data.results || []).filter(
            (m) =>
              (m.media_type === "movie" || m.media_type === "tv") &&
              m.poster_path
          )
        );
        setLoading(false);
      })
      .catch(() => {
        setResults([]);
        setLoading(false);
      });
  }, []);

  const goDetail = (item) => {
    navigation.navigate("Detail", {
      id: item.id,
      type: item.media_type || "movie",
      title: item.title || item.name,
    });
  };

  return (
    <View style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      {/* STICKY search bar — outside FlatList, respects notch */}
      <View style={[styles.searchBar, { paddingTop: insets.top + 10 }]}>
        <TextInput
          style={styles.input}
          placeholder={t("search.placeholder")}
          placeholderTextColor="#666"
          value={query}
          onChangeText={handleSearch}
          autoCapitalize="none"
          returnKeyType="search"
        />
      </View>

      {loading && (
        <ActivityIndicator color="#e50914" style={{ marginTop: 20 }} />
      )}

      <FlatList
        data={results}
        numColumns={3}
        keyExtractor={(item) => `${item.media_type}-${item.id}`}
        contentContainerStyle={styles.grid}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            activeOpacity={0.7}
            onPress={() => goDetail(item)}
          >
            <Image
              source={{ uri: `${TMDB_IMG("w342")}${item.poster_path}` }}
              style={styles.poster}
            />
            <Text style={styles.title} numberOfLines={1}>
              {item.title || item.name}
            </Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          query.trim() && !loading ? (
            <Text style={styles.empty}>{t("status.noResults")}</Text>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#141414" },
  searchBar: {
    paddingHorizontal: 16,
    paddingBottom: 10,
    backgroundColor: "#000",
    zIndex: 10,
  },
  input: {
    backgroundColor: "#252525",
    color: "#e5e5e5",
    fontSize: 16,
    padding: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#333",
  },
  grid: { paddingHorizontal: 12, paddingTop: 8 },
  card: { flex: 1, margin: 4, maxWidth: "33.3%" },
  poster: {
    width: "100%",
    aspectRatio: 2 / 3,
    borderRadius: 4,
    backgroundColor: "#1a1a1a",
  },
  title: { color: "#999", fontSize: 11, marginTop: 4 },
  empty: { color: "#666", textAlign: "center", marginTop: 40, fontSize: 14 },
});
