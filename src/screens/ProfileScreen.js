import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { useAuth } from "../context/AuthContext";
import { USERS_BY_EMAIL } from "../theme/users";

export default function ProfileScreen() {
  const { user, profile, logout } = useAuth();
  const entries = Object.entries(USERS_BY_EMAIL);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={styles.header}>
        <Text style={styles.title}>Accès de l'équipe</Text>
      </View>

      <View style={{ paddingHorizontal: 20 }}>
        {entries.map(([email, u]) => (
          <View key={email} style={styles.row}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{u.initials}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{u.name}</Text>
              <Text style={styles.role}>{u.role}</Text>
            </View>
            {user?.email === email && (
              <View style={styles.youBadge}>
                <Text style={styles.youText}>vous</Text>
              </View>
            )}
          </View>
        ))}

        <TouchableOpacity style={styles.logoutButton} onPress={logout}>
          <Ionicons name="log-out-outline" size={16} color={colors.confirmedText} />
          <Text style={styles.logoutText}>Se déconnecter</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  title: { fontSize: 16, fontWeight: "600", color: colors.textPrimary },
  row: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, borderRadius: 14, borderWidth: 1, borderColor: colors.border, marginBottom: 8 },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.accentSoft, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 12, fontWeight: "600", color: colors.accent },
  name: { fontSize: 13, color: colors.textPrimary },
  role: { fontSize: 12, color: colors.textMuted },
  youBadge: { backgroundColor: colors.accentSoft, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  youText: { fontSize: 10, color: colors.accent },
  logoutButton: { flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.borderStrong, borderRadius: 12, paddingVertical: 12, marginTop: 12 },
  logoutText: { fontSize: 13, color: colors.confirmedText, fontWeight: "600" },
});
