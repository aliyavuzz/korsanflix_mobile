import { useEffect, useRef, useState } from "react";
import {
  View,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  Text,
  Platform,
  ScrollView,
  Image,
  ActivityIndicator,
  Animated,
  Dimensions,
} from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import { WebView } from "react-native-webview";
import * as ScreenOrientation from "expo-screen-orientation";
import { buildEmbedUrl, getAvailableSubs, getSeasonEpisodes, TMDB_IMG, EMBED_HOSTS } from "../lib/tmdb";
import { t } from "../lib/i18n";
import { saveContinueWatching } from "../lib/storage";

const SCREEN_W = Dimensions.get("window").width;
const SIDEBAR_WIDTH = Math.min(320, SCREEN_W * 0.42);

export default function PlayerScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const webViewRef = useRef(null);
  const [showBackBtn, setShowBackBtn] = useState(true);
  const hideTimer = useRef(null);

  const { id, type, title, poster_path, totalSeasons } = route.params;
  const [currentSeason, setCurrentSeason] = useState(
    Number(route.params.season) || 1
  );
  const [currentEpisode, setCurrentEpisode] = useState(
    Number(route.params.episode) || 1
  );

  // Episodes side-menu state
  const [showSidebar, setShowSidebar] = useState(false);
  const [sidebarSeason, setSidebarSeason] = useState(currentSeason);
  const [episodes, setEpisodes] = useState([]);
  const [loadingEps, setLoadingEps] = useState(false);
  const slideAnim = useRef(new Animated.Value(SIDEBAR_WIDTH)).current;

  // Altyazilar: once hangi diller var bak, sonra player'i altyazilarla birlikte ac.
  // null = bakiliyor (WebView bekler; boylece sonradan yeniden yuklenmez).
  const [subs, setSubs] = useState(null);
  useEffect(() => {
    let cancelled = false;
    setSubs(null);
    getAvailableSubs(id, type, currentSeason, currentEpisode).then((list) => {
      if (!cancelled) setSubs(list);
    });
    return () => {
      cancelled = true;
    };
  }, [id, type, currentSeason, currentEpisode]);

  // Build embed URL from current state
  const embedUrl = subs ? buildEmbedUrl(id, type, currentSeason, currentEpisode, subs) : null;

  // Sayfa açıldığında telefonu yatay (landscape) kilitle, çıkıldığında (geri butonu, sistem
  // geri tuşu ya da kaydırma) normal dikey görünüme döndür.
  useEffect(() => {
    ScreenOrientation.lockAsync(
      ScreenOrientation.OrientationLock.LANDSCAPE
    ).catch(() => {});
    return () => {
      ScreenOrientation.lockAsync(
        ScreenOrientation.OrientationLock.PORTRAIT_UP
      ).catch(() => {});
    };
  }, []);

  // İzlemeye Devam Et geçmişini kaydet
  useEffect(() => {
    const payload = {
      id: Number(id),
      type,
      title: title || "",
      poster_path: poster_path || "",
    };
    if (type === "tv") {
      payload.season = currentSeason;
      payload.episode = currentEpisode;
    }
    saveContinueWatching(payload);
  }, [id, type, title, poster_path, currentSeason, currentEpisode]);

  // Fetch episodes when sidebar season changes
  useEffect(() => {
    if (type !== "tv") return;
    setLoadingEps(true);
    getSeasonEpisodes(id, sidebarSeason)
      .then((data) => setEpisodes(data.episodes || []))
      .catch(() => setEpisodes([]))
      .finally(() => setLoadingEps(false));
  }, [id, type, sidebarSeason]);

  // Geri butonunu 4 saniye sonra otomatik gizle
  useEffect(() => {
    hideTimer.current = setTimeout(() => setShowBackBtn(false), 4000);
    return () => clearTimeout(hideTimer.current);
  }, []);

  // Ekrana tıklandığında geri butonunu tekrar göster
  const handleTapOverlay = () => {
    setShowBackBtn(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setShowBackBtn(false), 4000);
  };

  // Dikey kilit, ekrandan cikista useEffect temizliginde yapiliyor
  const handleBack = () => navigation.goBack();

  // Sidebar open/close animation
  const openSidebar = () => {
    setShowSidebar(true);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    }).start();
  };

  const closeSidebar = () => {
    Animated.timing(slideAnim, {
      toValue: SIDEBAR_WIDTH,
      duration: 200,
      useNativeDriver: true,
    }).start(() => setShowSidebar(false));
  };

  // Switch episode without leaving the screen
  const switchEpisode = (epNum) => {
    setCurrentSeason(sidebarSeason);
    setCurrentEpisode(epNum);
    closeSidebar();
  };

  // Yonlendirme korumasi: player sayfasi (ana cerceve) EMBED_HOSTS disina gidemez.
  // Reklamlarin bahis sitelerine / markete atma denemeleri burada durur.
  // Alt cerceveler ve video istekleri serbest (EmbedMaster'in CDN'lerini tahmin etmeye gerek yok).
  const handleShouldStartLoad = (request) => {
    const { url } = request;

    // Uygulama semalari (intent://, market://, whatsapp:// ...) her zaman engelli
    if (!/^(https?:|about:|blob:|data:)/i.test(url)) return false;

    // iOS alt cerceveler icin de cagirir; onlara dokunma
    if (request.isTopFrame === false) return true;

    if (url === "about:blank") return true;
    // RN'in URL polyfill'inde hostname guvenilir degil; host'u elle ayikla
    const host = (url.match(/^https?:\/\/([^/?#:]+)/i) || [])[1] || "";
    const allowed = EMBED_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
    // Gelistirmede engellenenleri logla: player kendi icinde baska bir alan adina geciyorsa buradan gorulur
    if (!allowed && __DEV__) console.log("[player] blocked navigation:", url);
    return allowed;
  };

  const numSeasons = Number(totalSeasons) || 1;

  return (
    <View style={styles.container}>
      <StatusBar hidden />

      {!embedUrl ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color="#e50914" />
        </View>
      ) : (
      <WebView
        ref={webViewRef}
        source={{ uri: embedUrl }}
        style={styles.webview}
        allowsFullscreenVideo={true}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        mediaPlaybackRequiresUserAction={false}
        allowsInlineMediaPlayback={true}

        // Pop-up / yeni sekme engelleyici (player'in kendi sayfasinda calisir)
        injectedJavaScript={`
          // 1. Yeni sekme açılışlarını boğ
          window.open = function() { return null; };

          // 2. Ekrana konan görünmez tıklama tuzaklarını (ad overlays) 1 saniyede bir temizle
          setInterval(function() {
             var elements = document.querySelectorAll('a');
             for(var i=0; i<elements.length; i++) {
                if(elements[i].target === '_blank') {
                   elements[i].remove();
                }
             }
          }, 1000);
          true;
        `}
        setSupportMultipleWindows={false}
        javaScriptCanOpenWindowsAutomatically={false}

        // AKILLI GÜVENLİK GÖREVLİSİ (BAHİS SİTELERİNE YÖNLENDİRMEYİ DURDURUR)
        onShouldStartLoadWithRequest={handleShouldStartLoad}

        originWhitelist={["*"]}
        mixedContentMode="always"
        allowsBackForwardNavigationGestures={false}
        pullToRefreshEnabled={false}
        bounces={false}
        userAgent="Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Mobile Safari/537.36"
      />
      )}

      {/* Tıklama algılayıcı görünmez alan (bölüm bilgisini / Bölümler butonunu gösterir) */}
      <TouchableOpacity
        style={styles.tapZone}
        activeOpacity={1}
        onPress={handleTapOverlay}
        pointerEvents={showBackBtn ? "none" : "auto"}
      />

      {/* Sağ üstteki küçük Geri butonu: her zaman görünür, bir önceki ekrana döner */}
      <TouchableOpacity
        style={styles.backButton}
        activeOpacity={0.7}
        onPress={handleBack}
        accessibilityLabel={t("nav.back")}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Text style={styles.backIcon}>←</Text>
      </TouchableOpacity>

      {/* Dizi ise Bölüm Bilgisi Gösterimi */}
      {type === "tv" && showBackBtn && (
        <View style={styles.episodePill}>
          <Text style={styles.episodePillText}>
            {t("tv.seasonEpisode", { s: currentSeason, e: currentEpisode })}
          </Text>
        </View>
      )}

      {/* Sağ üstteki Bölümler butonu (sadece TV) */}
      {type === "tv" && showBackBtn && (
        <TouchableOpacity
          style={styles.episodesBtn}
          activeOpacity={0.7}
          onPress={openSidebar}
        >
          <Text style={styles.episodesBtnIcon}>☰</Text>
          <Text style={styles.episodesBtnText}>{t("tv.episodes")}</Text>
        </TouchableOpacity>
      )}

      {/* Episodes sidebar overlay */}
      {showSidebar && (
        <View style={StyleSheet.absoluteFill}>
          {/* Dark backdrop — tap to close */}
          <TouchableOpacity
            style={styles.sidebarBackdrop}
            activeOpacity={1}
            onPress={closeSidebar}
          />

          {/* Sliding panel from right */}
          <Animated.View
            style={[
              styles.sidebar,
              { transform: [{ translateX: slideAnim }] },
            ]}
          >
            {/* Sidebar header */}
            <View style={styles.sidebarHeader}>
              <Text style={styles.sidebarTitle}>{t("tv.episodes")}</Text>
              <TouchableOpacity onPress={closeSidebar}>
                <Text style={styles.sidebarClose}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Season selector */}
            {numSeasons > 1 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.seasonTabs}
                contentContainerStyle={{ paddingHorizontal: 12 }}
              >
                {Array.from({ length: numSeasons }, (_, i) => i + 1).map(
                  (s) => (
                    <TouchableOpacity
                      key={s}
                      style={[
                        styles.seasonTab,
                        sidebarSeason === s && styles.seasonTabActive,
                      ]}
                      onPress={() => setSidebarSeason(s)}
                    >
                      <Text
                        style={[
                          styles.seasonTabText,
                          sidebarSeason === s && styles.seasonTabTextActive,
                        ]}
                      >
                        S{s}
                      </Text>
                    </TouchableOpacity>
                  )
                )}
              </ScrollView>
            )}

            {/* Episode list */}
            <ScrollView style={styles.sidebarList}>
              {loadingEps && (
                <ActivityIndicator
                  color="#e50914"
                  style={{ paddingVertical: 20 }}
                />
              )}
              {!loadingEps &&
                episodes.map((ep) => {
                  const isActive =
                    sidebarSeason === currentSeason &&
                    ep.episode_number === currentEpisode;
                  return (
                    <TouchableOpacity
                      key={ep.episode_number}
                      style={[
                        styles.sidebarEp,
                        isActive && styles.sidebarEpActive,
                      ]}
                      activeOpacity={0.7}
                      onPress={() => switchEpisode(ep.episode_number)}
                    >
                      {/* Thumbnail */}
                      <View style={styles.sidebarThumb}>
                        {ep.still_path ? (
                          <Image
                            source={{
                              uri: `${TMDB_IMG("w300")}${ep.still_path}`,
                            }}
                            style={styles.sidebarThumbImg}
                          />
                        ) : (
                          <View style={styles.sidebarThumbPlaceholder}>
                            <Text style={styles.sidebarThumbNum}>
                              {ep.episode_number}
                            </Text>
                          </View>
                        )}
                        {isActive && (
                          <View style={styles.nowPlayingBadge}>
                            <Text style={styles.nowPlayingText}>▶</Text>
                          </View>
                        )}
                      </View>
                      {/* Info */}
                      <View style={styles.sidebarEpInfo}>
                        <Text
                          style={[
                            styles.sidebarEpTitle,
                            isActive && { color: "#e50914" },
                          ]}
                          numberOfLines={1}
                        >
                          {ep.episode_number}.{" "}
                          {ep.name || t("tv.episode", { n: ep.episode_number })}
                        </Text>
                        {ep.runtime ? (
                          <Text style={styles.sidebarEpMeta}>
                            {t("tv.minutes", { n: ep.runtime })}
                          </Text>
                        ) : null}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              {!loadingEps && episodes.length === 0 && (
                <Text style={styles.sidebarEmpty}>
                  {t("tv.noEpisodes")}
                </Text>
              )}
            </ScrollView>
          </Animated.View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000000" },
  webview: { flex: 1, backgroundColor: "#000000" },
  loading: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#000000" },
  tapZone: {
    position: "absolute",
    top: 0,
    left: 60,
    right: 60,
    height: 50,
  },
  backButton: {
    position: "absolute",
    top: Platform.OS === "ios" ? 16 : 12,
    right: 16,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 100,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },
  backIcon: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "700",
  },
  episodePill: {
    position: "absolute",
    top: Platform.OS === "ios" ? 20 : 16,
    left: 16,
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },
  episodePillText: {
    color: "#e5e5e5",
    fontSize: 13,
    fontWeight: "600",
  },

  // Episodes button (top-right)
  episodesBtn: {
    position: "absolute",
    top: Platform.OS === "ios" ? 16 : 12,
    right: 60, // geri butonunun solunda
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    zIndex: 100,
  },
  episodesBtnIcon: { color: "#fff", fontSize: 16 },
  episodesBtnText: { color: "#e5e5e5", fontSize: 13, fontWeight: "600" },

  // Sidebar
  sidebarBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  sidebar: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    width: SIDEBAR_WIDTH,
    backgroundColor: "#141414",
    borderLeftWidth: 1,
    borderLeftColor: "#2a2a2a",
  },
  sidebarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: Platform.OS === "ios" ? 16 : 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#2a2a2a",
  },
  sidebarTitle: { color: "#e5e5e5", fontSize: 16, fontWeight: "700" },
  sidebarClose: { color: "#808080", fontSize: 18, fontWeight: "700" },

  // Season tabs
  seasonTabs: {
    maxHeight: 44,
    borderBottomWidth: 1,
    borderBottomColor: "#2a2a2a",
  },
  seasonTab: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 2,
  },
  seasonTabActive: {
    borderBottomWidth: 2,
    borderBottomColor: "#e50914",
  },
  seasonTabText: { color: "#808080", fontSize: 13, fontWeight: "600" },
  seasonTabTextActive: { color: "#e5e5e5" },

  // Episode items
  sidebarList: { flex: 1 },
  sidebarEp: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#1e1e1e",
  },
  sidebarEpActive: { backgroundColor: "rgba(229,9,20,0.1)" },
  sidebarThumb: {
    width: 100,
    height: 56,
    borderRadius: 4,
    overflow: "hidden",
    backgroundColor: "#252525",
    marginRight: 10,
  },
  sidebarThumbImg: { width: "100%", height: "100%" },
  sidebarThumbPlaceholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  sidebarThumbNum: { color: "#555", fontSize: 18, fontWeight: "700" },
  nowPlayingBadge: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(229,9,20,0.35)",
  },
  nowPlayingText: { color: "#fff", fontSize: 18 },
  sidebarEpInfo: { flex: 1 },
  sidebarEpTitle: { color: "#e5e5e5", fontSize: 13, fontWeight: "600" },
  sidebarEpMeta: { color: "#808080", fontSize: 11, marginTop: 2 },
  sidebarEmpty: {
    color: "#666",
    textAlign: "center",
    paddingVertical: 20,
    fontSize: 13,
  },
});
