import { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  StatusBar,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { getContinueWatching } from "../lib/storage";
import { TMDB_IMG } from "../lib/tmdb";
import { t } from "../lib/i18n";

export default function RecentScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState([]);

  useEffect(() => {
    const unsub = navigation.addListener("focus", () => {
      getContinueWatching().then(setItems);
    });
    return unsub;
  }, [navigation]);

  const goDetail = (item) => {
    navigation.navigate("Detail", {
      id: item.id,
      type: item.type,
      title: item.title,
    });
  };

  return (
    <View style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      <View style={[styles.headerBar, { paddingTop: insets.top + 8 }]}>
        <Text style={styles.header}>{t("recent.title")}</Text>
      </View>
      <FlatList
        data={items}
        numColumns={3}
        keyExtractor={(item) => `${item.id}-${item.type}`}
        contentContainerStyle={styles.grid}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            activeOpacity={0.7}
            onPress={() => goDetail(item)}
          >
            {item.poster_path ? (
              <Image
                source={{ uri: `${TMDB_IMG("w342")}${item.poster_path}` }}
                style={styles.poster}
              />
            ) : (
              <View
                style={[
                  styles.poster,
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
            <Text style={styles.title} numberOfLines={1}>
              {item.title}
              {item.type === "tv"
                ? ` ${t("tv.seasonEpisode", { s: item.season || 1, e: item.episode || 1 })}`
                : ""}
            </Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>{t("recent.empty")}</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#141414" },
  headerBar: {
    backgroundColor: "#000",
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  header: { color: "#e5e5e5", fontSize: 22, fontWeight: "700" },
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
