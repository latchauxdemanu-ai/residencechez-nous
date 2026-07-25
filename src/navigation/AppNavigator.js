import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, View } from "react-native";

import { useCurrentUser } from "../context/UserContext";
import { colors } from "../theme/colors";
import LoginScreen from "../screens/LoginScreen";
import CalendarScreen from "../screens/CalendarScreen";
import ClientsScreen from "../screens/ClientsScreen";
import StatsScreen from "../screens/StatsScreen";
import ProfileScreen from "../screens/ProfileScreen";

const Tab = createBottomTabNavigator();

const ICONS = {
  Calendrier: "calendar",
  Clients: "people",
  Statistiques: "bar-chart",
  Profil: "person",
};

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.navInactive,
        tabBarStyle: { borderTopColor: colors.border },
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={ICONS[route.name]} size={size ? size - 2 : 20} color={color} />
        ),
        tabBarLabelStyle: { fontSize: 10 },
      })}
    >
      <Tab.Screen name="Calendrier" component={CalendarScreen} />
      <Tab.Screen name="Clients" component={ClientsScreen} />
      <Tab.Screen name="Statistiques" component={StatsScreen} />
      <Tab.Screen name="Profil" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { currentUser, loading } = useCurrentUser();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return <NavigationContainer>{currentUser ? <MainTabs /> : <LoginScreen />}</NavigationContainer>;
}
