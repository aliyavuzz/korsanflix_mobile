import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { View, Platform } from "react-native";
import Svg, { Path, Circle, Rect, Line } from "react-native-svg";

import HomeScreen from "../screens/HomeScreen";
import SearchScreen from "../screens/SearchScreen";
import RecentScreen from "../screens/RecentScreen";
import DetailScreen from "../screens/DetailScreen";
import PlayerScreen from "../screens/PlayerScreen";
import GenreResultsScreen from "../screens/GenreResultsScreen";
import { t } from "../lib/i18n";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Minimalist SVG icons matching dark theme
function HomeIcon({ color, size }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M9 21V12h6v9"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function SearchIcon({ color, size }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle
        cx="11"
        cy="11"
        r="7"
        stroke={color}
        strokeWidth={1.8}
      />
      <Line
        x1="16.5"
        y1="16.5"
        x2="21"
        y2="21"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function RecentIcon({ color, size }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={1.8} />
      <Path
        d="M12 7v5l3 3"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function HomeTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#000000",
          borderTopWidth: 0,
          elevation: 0,
          shadowOpacity: 0,
          height: Platform.OS === "ios" ? 82 : 58,
          paddingBottom: Platform.OS === "ios" ? 26 : 6,
          paddingTop: 6,
        },
        tabBarActiveTintColor: "#e5e5e5",
        tabBarInactiveTintColor: "#606060",
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "500",
          marginTop: 2,
        },
      }}
    >
      <Tab.Screen
        name="Ana"
        component={HomeScreen}
        options={{
          tabBarLabel: t("nav.home"),
          tabBarIcon: ({ color }) => <HomeIcon color={color} size={22} />,
        }}
      />
      <Tab.Screen
        name="Ara"
        component={SearchScreen}
        options={{
          tabBarLabel: t("nav.search"),
          tabBarIcon: ({ color }) => <SearchIcon color={color} size={22} />,
        }}
      />
      <Tab.Screen
        name="Son"
        component={RecentScreen}
        options={{
          tabBarLabel: t("nav.recent"),
          tabBarIcon: ({ color }) => <RecentIcon color={color} size={22} />,
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: "#141414" },
          headerTintColor: "#e5e5e5",
          headerTitleStyle: { fontWeight: "600" },
          contentStyle: { backgroundColor: "#141414" },
        }}
      >
        <Stack.Screen
          name="HomeTabs"
          component={HomeTabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Detail"
          component={DetailScreen}
          options={({ route }) => ({
            title: route.params?.title || t("nav.details"),
          })}
        />
        <Stack.Screen
          name="Player"
          component={PlayerScreen}
          options={{
            headerShown: false,
            orientation: "landscape",
            animation: "fade",
          }}
        />
        <Stack.Screen
          name="GenreResults"
          component={GenreResultsScreen}
          options={({ route }) => ({
            title: route.params?.genreName || t("genre.fallback"),
          })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
