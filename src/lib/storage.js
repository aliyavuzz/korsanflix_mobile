import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "continue_watching";

export async function getContinueWatching() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveContinueWatching(payload) {
  try {
    const current = await getContinueWatching();
    const filtered = current.filter(
      (item) => !(item.id === payload.id && item.type === payload.type)
    );
    const updated = [{ ...payload, timestamp: Date.now() }, ...filtered].slice(0, 20);
    await AsyncStorage.setItem(KEY, JSON.stringify(updated));
  } catch {}
}
