import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { useCurrentUser } from "../context/UserContext";

export default function LoginScreen() {
  const { users, selectUser } = useCurrentUser();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={styles.header}>
        <View style={styles.logoBox}>
          <Ionicons name="home" size={26} color={colors.accent} />
        </View>
        <Text style={styles.eyebrow}>POINTE-NOIRE</Text>
        <Text style={styles.title}>Résidence Chez-Nous</Text>
      </View>

      <View style={styles.body}>
        <Text style={styles.prompt}>Qui se connecte ?</Text>
        {users.map((u) => (
          <TouchableOpacity key={u.id} style={styles.userRow} onPress={() => selectUser(u)}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{u.initials}</Text>
            </View>
            <View>
              <Text style={styles.name}>{u.name}</Text>
              <Text style={styles.role}>{u.role}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { backgroundColor: colors.header, paddingTop: 72, paddingBottom: 32, alignItems: "center" },
  logoBox: { width: 56, height: 56, borderRadius: 16, backgroundColor: "#FAF8F2", alignItems: "center", justifyContent: "center", marginBottom: 12 },
  eyebrow: { color: colors.headerSubtitle, fontSize: 11, letterSpacing: 1, marginBottom: 2 },
  title: { color: colors.headerTitle, fontSize: 22, fontWeight: "600" },
  body: { paddingHorizontal: 24, paddingTop: 28 },
  prompt: { fontSize: 13, color: colors.textSecondary, marginBottom: 14 },
  userRow: { flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 1, borderColor: colors.borderStrong, borderRadius: 14, padding: 14, marginBottom: 10, backgroundColor: colors.surface },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.accentSoft, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 13, fontWeight: "600", color: colors.accent },
  name: { fontSize: 14, color: colors.textPrimary },
  role: { fontSize: 12, color: colors.textMuted, marginTop: 1 },
});
