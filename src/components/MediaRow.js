import { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet } from "react-native";
import { TMDB_IMG } from "../lib/tmdb";

/**
 * Horizontal scrolling row of poster cards.
 * @param {string} title - Row title
 * @param {Function} fetcher - Async function returning { results: [] }
 * @param {Function} onPress - Called with item when card is pressed
 */
export default function MediaRow({ title, fetcher, onPress }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    let cancelled = false;
    fetcher()
      .then((data) => {
        if (!cancelled) {
          setItems((data.results || []).filter((m) => m.poster_path));
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  if (items.length === 0) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <FlatList
        data={items}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            activeOpacity={0.7}
            onPress={() => onPress(item)}
          >
            <Image
              source={{ uri: `${TMDB_IMG("w342")}${item.poster_path}` }}
              style={styles.poster}
            />
            <Text style={styles.cardTitle} numberOfLines={1}>
              {item.title || item.name}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 24 },
  title: {
    color: "#e5e5e5",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 10,
    paddingHorizontal: 16,
  },
  list: { paddingHorizontal: 12 },
  card: { width: 120, marginHorizontal: 4 },
  poster: {
    width: 120,
    height: 180,
    borderRadius: 4,
    backgroundColor: "#1a1a1a",
  },
  cardTitle: {
    color: "#999",
    fontSize: 11,
    marginTop: 4,
  },
});
