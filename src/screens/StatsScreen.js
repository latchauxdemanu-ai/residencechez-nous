import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { useReservations } from "../hooks/useReservations";
import { useCurrentUser } from "../context/UserContext";
import { daysInMonth, addMonths, monthLabel, toISO, nightsBetween } from "../utils/dates";

function formatFCFA(n) {
  return new Intl.NumberFormat("fr-FR").format(Math.round(n || 0)) + " F";
}

// Calcule le nombre de nuitées d'une réservation qui tombent dans le mois affiché
function nightsInMonth(res, year, month) {
  const monthStart = toISO(year, month, 1);
  const monthEnd = toISO(year, month, daysInMonth(year, month));
  const start = res.checkin < monthStart ? monthStart : res.checkin;
  const end = res.checkout > monthEnd ? toISO(year, month, daysInMonth(year, month) + 1) : res.checkout;
  if (end <= start) return 0;
  return nightsBetween(start, end);
}

export default function StatsScreen() {
  const { currentUser } = useCurrentUser();
  const { reservations } = useReservations(undefined, currentUser?.id);
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());

  const stats = useMemo(() => {
    const total = daysInMonth(year, month);
    let nightsBooked = 0;
    let revenueConfirmed = 0;
    let revenuePending = 0;
    let confirmedCount = 0;
    let pendingCount = 0;

    reservations.forEach((r) => {
      const n = nightsInMonth(r, year, month);
      if (n <= 0) return;
      if (r.status === "confirmed") {
        nightsBooked += n;
        revenueConfirmed += n * (r.pricePerNight || 0);
        confirmedCount += 1;
      } else {
        revenuePending += n * (r.pricePerNight || 0);
        pendingCount += 1;
      }
    });

    const occupancy = total > 0 ? Math.min(100, Math.round((nightsBooked / total) * 100)) : 0;
    const avgRate = nightsBooked > 0 ? revenueConfirmed / nightsBooked : 0;

    return { total, nightsBooked, revenueConfirmed, revenuePending, occupancy, avgRate, confirmedCount, pendingCount };
  }, [reservations, year, month]);

  function changeMonth(delta) {
    const next = addMonths(year, month, delta);
    setYear(next.year);
    setMonth(next.month);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={styles.header}>
        <Text style={styles.title}>Statistiques</Text>
      </View>

      <View style={styles.monthNav}>
        <TouchableOpacity onPress={() => changeMonth(-1)}>
          <Ionicons name="chevron-back" size={18} color={colors.textMuted} />
        </TouchableOpacity>
        <Text style={styles.monthLabel}>{monthLabel(year, month)}</Text>
        <TouchableOpacity onPress={() => changeMonth(1)}>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View style={styles.occupancyCard}>
          <Text style={styles.occupancyValue}>{stats.occupancy}%</Text>
          <Text style={styles.occupancyLabel}>Taux d'occupation</Text>
          <View style={styles.barTrack}>
            <View style={[styles.barFill, { width: `${stats.occupancy}%` }]} />
          </View>
          <Text style={styles.occupancySub}>{stats.nightsBooked} nuitées réservées sur {stats.total}</Text>
        </View>

        <View style={styles.grid2}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{formatFCFA(stats.revenueConfirmed)}</Text>
            <Text style={styles.statLabel}>Revenu confirmé</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{formatFCFA(stats.revenuePending)}</Text>
            <Text style={styles.statLabel}>En attente</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{formatFCFA(stats.avgRate)}</Text>
            <Text style={styles.statLabel}>Prix moyen / nuitée</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.confirmedCount + stats.pendingCount}</Text>
            <Text style={styles.statLabel}>Réservations sur le mois</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 4 },
  title: { fontSize: 16, fontWeight: "600", color: colors.textPrimary },
  monthNav: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 16, paddingVertical: 8 },
  monthLabel: { fontSize: 13, fontWeight: "600", color: colors.textPrimary, minWidth: 140, textAlign: "center" },
  occupancyCard: { backgroundColor: colors.surface, borderRadius: 16, padding: 18, borderWidth: 1, borderColor: colors.border, alignItems: "center", marginBottom: 12 },
  occupancyValue: { fontSize: 32, fontWeight: "700", color: colors.accent },
  occupancyLabel: { fontSize: 12, color: colors.textSecondary, marginTop: 2, marginBottom: 12 },
  barTrack: { width: "100%", height: 8, borderRadius: 999, backgroundColor: colors.border, overflow: "hidden" },
  barFill: { height: "100%", backgroundColor: colors.header, borderRadius: 999 },
  occupancySub: { fontSize: 11, color: colors.textMuted, marginTop: 8 },
  grid2: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  statCard: { width: "47%", backgroundColor: colors.surface, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: colors.border },
  statValue: { fontSize: 16, fontWeight: "700", color: colors.textPrimary },
  statLabel: { fontSize: 11, color: colors.textSecondary, marginTop: 4 },
});
