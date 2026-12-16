# Korsanflix Mobile

Korsanflix'in Android uygulaması (Expo / React Native). Web sitesi: https://korsanflix.net.tr · Web kaynak kodu: https://github.com/aliyavuzz/denemeflix

Korsanflix's Android app (Expo / React Native). Website: https://korsanflix.net.tr · Web source: https://github.com/aliyavuzz/denemeflix

## Ne yapar / What it does
- Film ve dizi listeleri TMDB'den gelir; video, gömülü üçüncü taraf player'da (EmbedMaster) açılır.
- Uygulama **reklam göstermez**. Player'ın açmaya çalıştığı reklam pencereleri ve başka sitelere (ör. bahis) yönlendirmeler engellenir: `src/screens/PlayerScreen.js` → `handleShouldStartLoad`.
- Türkçe/İngilizce altyazılar sitenin `/api/subtitles` servisinden gelir.
- Cihaz dili Türkçe ise arayüz Türkçe, değilse İngilizce.

## İndirdiğin APK'yı kontrol et / Verify the APK
APK'yı kurmadan önce https://www.virustotal.com adresine yükleyip tarayabilirsin. Kaynak kodun tamamı bu repoda; APK aşağıdaki komutla buradan derleniyor.

Before installing, you can upload the APK to https://www.virustotal.com to scan it. All source code is in this repo; the APK is built from it with the command below.

## Geliştirme / Development
```bash
npm install
npx expo start          # Expo Go (SDK 54)
eas build -p android --profile preview   # APK
```

> Not: `src/lib/tmdb.js` içindeki TMDB API anahtarı istemci tarafı (salt okunur) bir anahtardır ve APK'nın içinde zaten bulunur.
> Note: the TMDB API key in `src/lib/tmdb.js` is a client-side, read-only key that ships inside the APK anyway.
