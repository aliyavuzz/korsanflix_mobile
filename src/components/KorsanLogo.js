import { View } from "react-native";
import Svg, { Rect, Polygon, G, Path, Circle } from "react-native-svg";

/**
 * Stylized blood-red "K" logo for mobile header.
 * Requires react-native-svg (included with Expo).
 * hat: K'nin ustune Noel sapkasi (yilbasi sezonu). Sapka kutunun ustune tasar;
 * yerlesimi bozmamak icin dis View yine size x size kalir.
 */
export default function KorsanLogo({ size = 32, hat = false }) {
  const extra = hat ? 22 : 0; // sapka icin ustte ayrilan alan (viewBox biriminde)
  const h = (size * (100 + extra)) / 100;
  return (
    <View style={{ width: size, height: size }}>
      <Svg
        width={size}
        height={h}
        viewBox={`0 ${-extra} 100 ${100 + extra}`}
        fill="none"
        style={{ position: "absolute", top: size - h, left: 0 }}
      >
        <G transform="skewX(-6)">
          <Rect x="18" y="8" width="18" height="84" rx="2" fill="#b0060f" />
          <Polygon points="36,48 72,8 90,8 54,48" fill="#b0060f" />
          <Polygon points="36,52 54,52 90,92 72,92" fill="#b0060f" />
        </G>
        <G transform="skewX(-6) translate(2, -2)">
          <Rect x="18" y="8" width="18" height="84" rx="2" fill="#e50914" />
          <Polygon points="36,48 72,8 90,8 54,48" fill="#e50914" />
          <Polygon points="36,52 54,52 90,92 72,92" fill="#e50914" />
        </G>
        {hat && (
          <G transform="rotate(-14 26 6)">
            <Path d="M9 6 C 12 -10, 26 -20, 46 -16 C 52 -14, 50 -8, 45 -9 C 40 -10, 38 -4, 41 6 Z" fill="#c8102e" />
            <Path d="M9 6 C 12 -10, 26 -20, 46 -16 C 38 -15, 24 -8, 20 6 Z" fill="#a50d26" opacity={0.6} />
            <Rect x="5" y="1" width="40" height="10" rx="5" fill="#f4f4f4" />
            <Circle cx="48" cy="-11" r="5.5" fill="#f4f4f4" />
          </G>
        )}
      </Svg>
    </View>
  );
}
