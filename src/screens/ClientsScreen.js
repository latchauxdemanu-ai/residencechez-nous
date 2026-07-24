import React from "react";
import { View, Text, StyleSheet, FlatList, SafeAreaView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { useReservations } from "../hooks/useReservations";
import { formatDateFR } from "../utils/dates";

function formatFCFA(n) {
  return new Intl.NumberFormat("fr-FR").format(n || 0) + " F";
}

export default function ClientsScreen() {
  const { reservations } = useReservations();
  const sorted = [...reservations].sort((a, b) => a.checkin - b.checkin);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={styles.header}>
        <Text style={styles.title}>Fiches clients</Text>
      </View>
      <FlatList
        contentContainerStyle={{ padding: 16 }}
        data={sorted}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.empty}>Aucun client pour l'instant.</Text>}
        renderItem={({ item: r }) => {
          const nights = r.nights || Math.max(r.checkout - r.checkin, 0);
          return (
            <View style={styles.card}>
              <View style={styles.rowTop}>
                <Text style={styles.name}>{r.client}</Text>
                <View style={[styles.badge, { backgroundColor: r.status === "confirmed" ? colors.confirmedSoftBg : colors.pendingSoftBg }]}>
                  <Text style={{ fontSize: 10, color: r.status === "confirmed" ? colors.confirmedText : colors.pendingText }}>
                    {r.status === "confirmed" ? "confirmée" : "en attente"}
                  </Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <Ionicons name="call-outline" size={13} color={colors.textSecondary} />
                <Text style={styles.infoText}>{r.phone || "—"}</Text>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="calendar-outline" size={13} color={colors.textSecondary} />
                <Text style={styles.infoText}>
                  {formatDateFR(r.checkin)} → {formatDateFR(r.checkout)} · {r.guests} pers.
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="moon-outline" size={13} color={colors.textSecondary} />
                <Text style={styles.infoText}>{nights} nuitée{nights > 1 ? "s" : ""} · {formatFCFA(r.pricePerNight)} / nuitée</Text>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="cash-outline" size={13} color={colors.textSecondary} />
                <Text style={[styles.infoText, { fontWeight: "600", color: colors.textPrimary }]}>{formatFCFA(r.price)} au total</Text>
              </View>

              {!!r.notes && <Text style={styles.notes}>{r.notes}</Text>}
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  title: { fontSize: 16, fontWeight: "600", color: colors.textPrimary },
  empty: { fontSize: 12, color: colors.textMuted, textAlign: "center", paddingVertical: 40 },
  card: { backgroundColor: colors.surface, borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: colors.border },
  rowTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  name: { fontSize: 14, color: colors.textPrimary, fontWeight: "500" },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 3 },
  infoText: { fontSize: 12, color: colors.textSecondary },
  notes: { fontSize: 12, color: colors.textMuted, fontStyle: "italic", marginTop: 4 },
});
