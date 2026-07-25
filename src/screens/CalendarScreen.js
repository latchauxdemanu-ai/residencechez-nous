import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, SafeAreaView, Animated } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { useCurrentUser } from "../context/UserContext";
import { useReservations } from "../hooks/useReservations";
import ReservationModal from "../components/ReservationModal";
import { daysInMonth, firstDayOffset, addMonths, monthLabel, toISO, WEEKDAYS_FR } from "../utils/dates";
import { useToast } from "../context/ToastContext";

function statusForDate(iso, reservations) {
  const r = reservations.find((res) => iso >= res.checkin && iso < res.checkout);
  return r ? r.status : null;
}

function reservationForDate(iso, reservations) {
  return reservations.find((res) => iso >= res.checkin && iso < res.checkout);
}

function formatFCFA(n) {
  return new Intl.NumberFormat("fr-FR").format(n || 0) + " F";
}

export default function CalendarScreen() {
  const { currentUser } = useCurrentUser();
  const { showToast } = useToast();
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const { reservations, addReservation, updateReservation, deleteReservation } = useReservations(
    (data) => showToast(`Nouvelle réservation : ${data.client} (ajoutée par un autre membre)`),
    currentUser?.id
  );

  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState(null);
  const [defaultDay, setDefaultDay] = useState(1);

  const numDays = daysInMonth(viewYear, viewMonth);
  const offset = firstDayOffset(viewYear, viewMonth);
  const dayCells = [];
  for (let i = 0; i < offset; i++) dayCells.push(null);
  for (let d = 1; d <= numDays; d++) dayCells.push(d);

  function changeMonth(delta) {
    const next = addMonths(viewYear, viewMonth, delta);
    setViewYear(next.year);
    setViewMonth(next.month);
  }

  function openDay(day) {
    const iso = toISO(viewYear, viewMonth, day);
    const r = reservationForDate(iso, reservations);
    if (r) {
      setEditing(r);
    } else {
      setEditing(null);
      setDefaultDay(day);
    }
    setModalVisible(true);
  }

  async function handleSave(data) {
    if (editing) {
      await updateReservation(editing.id, data);
      showToast("Réservation mise à jour");
    } else {
      await addReservation(data, currentUser?.id || "inconnu");
      showToast(`Réservation ajoutée par ${currentUser?.name}`);
    }
    setModalVisible(false);
  }

  async function handleDelete(id) {
    await deleteReservation(id);
    setModalVisible(false);
    showToast("Réservation supprimée");
  }

  const upcoming = [...reservations]
    .filter((r) => r.checkout >= toISO(viewYear, viewMonth, 1))
    .sort((a, b) => (a.checkin < b.checkin ? -1 : 1))
    .slice(0, 8);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>POINTE-NOIRE · 3 ACCÈS</Text>
        <Text style={styles.title}>Résidence Chez-Nous</Text>
        <Text style={styles.welcome}>Bonjour {currentUser?.name} 👋</Text>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={styles.card}>
          <View style={styles.monthRow}>
            <TouchableOpacity onPress={() => changeMonth(-1)}>
              <Ionicons name="chevron-back" size={18} color={colors.textMuted} />
            </TouchableOpacity>
            <Text style={styles.monthLabel}>{monthLabel(viewYear, viewMonth)}</Text>
            <TouchableOpacity onPress={() => changeMonth(1)}>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          <View style={styles.weekRow}>
            {WEEKDAYS_FR.map((w, i) => (
              <Text key={i} style={styles.weekDay}>{w}</Text>
            ))}
          </View>

          <View style={styles.grid}>
            {dayCells.map((d, i) => {
              if (d === null) return <View key={i} style={styles.dayCell} />;
              const iso = toISO(viewYear, viewMonth, d);
              const status = statusForDate(iso, reservations);
              const bg = status === "confirmed" ? colors.confirmedBg : status === "pending" ? colors.pendingBg : "transparent";
              const textColor = status === "confirmed" ? colors.confirmedText : status === "pending" ? colors.pendingText : colors.textPrimary;
              return (
                <TouchableOpacity key={i} style={[styles.dayCell, { backgroundColor: bg }]} onPress={() => openDay(d)}>
                  <Text style={{ color: textColor, fontSize: 12 }}>{d}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.confirmedBg }]} />
              <Text style={styles.legendText}>Réservé</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.pendingBg }]} />
              <Text style={styles.legendText}>En attente</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { borderWidth: 1, borderColor: colors.borderStrong }]} />
              <Text style={styles.legendText}>Libre</Text>
            </View>
          </View>
        </View>

        <View style={styles.listSection}>
          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>Réservations à venir</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => {
                setEditing(null);
                setDefaultDay(today.getDate());
                setModalVisible(true);
              }}
            >
              <Ionicons name="add" size={14} color={colors.accent} />
              <Text style={styles.addButtonText}>Ajouter</Text>
            </TouchableOpacity>
          </View>

          {upcoming.length === 0 && <Text style={styles.empty}>Aucune réservation pour l'instant.</Text>}

          {upcoming.map((r) => (
            <TouchableOpacity key={r.id} style={styles.resRow} onPress={() => { setEditing(r); setModalVisible(true); }}>
              <View style={[styles.avatar, { backgroundColor: r.status === "confirmed" ? colors.accentSoft : colors.pendingSoftBg }]}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: r.status === "confirmed" ? colors.accent : colors.pendingText }}>
                  {r.client.split(" ").map((p) => p[0]).slice(0, 2).join("")}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.resName}>{r.client}</Text>
                <Text style={styles.resMeta}>
                  {r.checkin} → {r.checkout} · {r.nights} nuitée{r.nights > 1 ? "s" : ""}
                </Text>
              </View>
              <Text style={styles.resPrice}>{formatFCFA(r.price)}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <ReservationModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={handleSave}
        onDelete={handleDelete}
        initial={editing}
        defaultDay={defaultDay}
        defaultMonth={viewMonth}
        defaultYear={viewYear}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { backgroundColor: colors.header, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 20 },
  eyebrow: { color: colors.headerSubtitle, fontSize: 10, letterSpacing: 1 },
  title: { color: colors.headerTitle, fontSize: 19, fontWeight: "600", marginTop: 2 },
  welcome: { color: colors.headerSubtitle, fontSize: 12, marginTop: 6 },
  card: { backgroundColor: colors.surface, margin: 16, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: colors.border },
  monthRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  monthLabel: { fontSize: 14, fontWeight: "600", color: colors.textPrimary },
  weekRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  weekDay: { width: `${100 / 7}%`, textAlign: "center", fontSize: 11, color: colors.textMuted },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  dayCell: { width: `${100 / 7}%`, aspectRatio: 1.4, alignItems: "center", justifyContent: "center", borderRadius: 6, marginVertical: 2 },
  legendRow: { flexDirection: "row", gap: 14, marginTop: 12 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  legendDot: { width: 8, height: 8, borderRadius: 2 },
  legendText: { fontSize: 11, color: colors.textSecondary },
  listSection: { paddingHorizontal: 20 },
  listHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  listTitle: { fontSize: 14, fontWeight: "600", color: colors.textPrimary },
  addButton: { flexDirection: "row", alignItems: "center", gap: 4, borderWidth: 1, borderColor: colors.borderStrong, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  addButtonText: { fontSize: 12, color: colors.accent },
  empty: { fontSize: 12, color: colors.textMuted, textAlign: "center", paddingVertical: 20 },
  resRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  avatar: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  resName: { fontSize: 13, color: colors.textPrimary },
  resMeta: { fontSize: 12, color: colors.textMuted, marginTop: 1 },
  resPrice: { fontSize: 13, fontWeight: "600", color: colors.textPrimary },
});
