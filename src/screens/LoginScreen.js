import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { useAuth } from "../context/AuthContext";

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setError("");
    if (!email.trim() || !password) {
      setError("Merci de renseigner votre email et votre mot de passe.");
      return;
    }
    setLoading(true);
    try {
      await login(email, password);
    } catch (e) {
      setError("Connexion impossible. Vérifiez vos identifiants.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <View style={styles.header}>
        <View style={styles.logoBox}>
          <Ionicons name="home" size={26} color={colors.accent} />
        </View>
        <Text style={styles.eyebrow}>POINTE-NOIRE</Text>
        <Text style={styles.title}>Résidence Chez-Nous</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="votre@email.cg"
          style={styles.input}
        />
        <Text style={styles.label}>Mot de passe</Text>
        <TextInput
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="••••••••"
          style={styles.input}
        />
        {!!error && <Text style={styles.error}>{error}</Text>}
        <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? "Connexion..." : "Se connecter"}</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.header,
    paddingTop: 72,
    paddingBottom: 32,
    alignItems: "center",
  },
  logoBox: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: "#FAF8F2",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  eyebrow: { color: colors.headerSubtitle, fontSize: 11, letterSpacing: 1, marginBottom: 2 },
  title: { color: colors.headerTitle, fontSize: 22, fontWeight: "600" },
  form: { paddingHorizontal: 24, paddingTop: 28 },
  label: { color: colors.textSecondary, fontSize: 12, marginBottom: 6, marginTop: 12 },
  input: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    backgroundColor: colors.surface,
    color: colors.textPrimary,
  },
  error: { color: colors.confirmedText, fontSize: 12, marginTop: 12 },
  button: {
    backgroundColor: colors.header,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 24,
  },
  buttonText: { color: colors.headerTitle, fontWeight: "600", fontSize: 14 },
});
