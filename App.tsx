import React, { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { View, ActivityIndicator } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

import { initDatabase, getBirthProfile } from "./src/db/database";
import OnboardingScreen from "./src/screens/OnboardingScreen";
import TodayScreen from "./src/screens/TodayScreen";
import CalendarScreen from "./src/screens/CalendarScreen";

const Tab = createBottomTabNavigator();

export default function App() {
  const [ready, setReady] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);

  useEffect(() => {
    initDatabase();
    setHasProfile(!!getBirthProfile());
    setReady(true);
  }, []);

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color="#B08968" />
      </View>
    );
  }

  if (!hasProfile) {
    return (
      <>
        <OnboardingScreen onDone={() => setHasProfile(true)} />
        <StatusBar style="dark" />
      </>
    );
  }

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: "#B08968",
          tabBarInactiveTintColor: "#B7AAA0",
          tabBarIcon: ({ color, size }) => {
            const iconName = route.name === "今日" ? "today-outline" : "calendar-outline";
            return <Ionicons name={iconName as any} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="今日" component={TodayScreen} />
        <Tab.Screen name="カレンダー" component={CalendarScreen} />
      </Tab.Navigator>
      <StatusBar style="dark" />
    </NavigationContainer>
  );
}
