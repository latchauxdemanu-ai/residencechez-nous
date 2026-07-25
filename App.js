import React from "react";
import { StatusBar } from "expo-status-bar";
import { UserProvider } from "./src/context/UserContext";
import { ToastProvider } from "./src/context/ToastContext";
import AppNavigator from "./src/navigation/AppNavigator";

export default function App() {
  return (
    <UserProvider>
      <ToastProvider>
        <StatusBar style="dark" />
        <AppNavigator />
      </ToastProvider>
    </UserProvider>
  );
}
