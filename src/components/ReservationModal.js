import React, { useEffect, useState } from "react";
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Platform } from "react-native";
import { colors } from "../theme/colors";
import { computeNights, computeTotal } from "../hooks/useReservations";
import { toISO } from "../utils/dates";

function splitISO(iso) {
  if (!iso) return { day: "", month: "", year: "" };
  const [y, m, d] = iso.split("-");
  return { day: String(Number(d)), month: String(Number(m)), year: y };
}

export default function ReservationModal({ visible, onClose, onSave, onDelete, initial, defaultYear, defaultMonth, defaultDay }) {
  const emptyDefaults = () => ({
    client: "",
    phone: "",
    checkinDay: String(defaultDay || 1),
    checkinMonth: String((defaultMonth ?? 0) + 1),
    checkinYear: String(defaultYear || new Date().getFullYear()),
    checkoutDay: String((defaultDay || 1) + 1),
    checkoutMonth: String((defaultMonth ?? 0) + 1),
    checkoutYear: String(defaultYear || new Date().getFullYear()),
    guests: "1",
    pricePerNight: "",
    status: "confirmed",
    notes: "",
  });

  const [form, setForm] = useState(emptyDefaults());

  useEffect(() => {
    if (initial) {
      const ci = splitISO(initial.checkin);
      const co = splitISO(initial.checkout);
      setForm({
        client: initial.client,
        phone: initial.phone,
        checkinDay: ci.day, checkinMonth: ci.month, checkinYear: ci.year,
        checkoutDay: co.day, checkoutMonth: co.month, checkoutYear: co.year,
        guests: String(initial.guests),
        pricePerNight: String(initial.pricePerNight ?? ""),
        status: initial.status,
        notes: initial.notes || "",
      });
    } else {
      setForm(emptyDefaults());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial, defaultDay, defaultMonth, defaultYear, visible]);

  function isoFrom(dayKey, monthKey, yearKey) {
    const d = Number(form[dayKey]) || 1;
    const m = (Number(form[monthKey]) || 1) - 1;
    const y = Number(form[yearKey]) || new Date().getFullYear();
    return toISO(y, m, d);
  }

  const checkinISO = isoFrom("checkinDay", "checkinMonth", "checkinYear");
  const checkoutISO = isoFrom("checkoutDay", "checkoutMonth", "checkoutYear");
  const nights = computeNights(checkinISO, checkoutISO);
  const total = computeTotal(checkinISO, checkoutISO, form.pricePerNight);

  function handleSave() {
    if (!form.client.trim()) return;
    onSave({
      client: form.client.trim(),
      phone: form.phone.trim(),
      checkin: checkinISO,
      checkout: checkoutISO,
      guests: Number(form.guests) || 1,
      pricePerNight: Number(form.pricePerNight) || 0,
      nights,
      price: total,
      status: form.status,
      notes: form.notes.trim(),
    });
  }

  function DateFields({ label, dayKey, monthKey, yearKey }) {
    return (
      <View style={{ flex: 1 }}>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.dateRow}>
          <TextInput style={[styles.input, styles.dateInputSmall]} value={form[dayKey]} onChangeText={(v) => setForm({ ...form, [dayKey]: v })} keyboardType="number-pad" placeholder="JJ" />
          <TextInput style={[styles.input, styles.dateInputSmall]} value={form[monthKey]} onChangeText={(v) => setForm({ ...form, [monthKey]: v })} keyboardType="number-pad" placeholder="MM" />
          <TextInput style={[styles.input, styles.dateInputYear]} value={form[yearKey]} onChangeText={(v) => setForm({ ...form, [yearKey]: v })} keyboardType="number-pad" placeholder="AAAA" />
        </View>
      </View>
    );
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <ScrollView keyboardShouldPersistTaps="handled">
            <View style={styles.headerRow}>
              <Text style={styles.title}>{initial ? "Modifier la réservation" : "Nouvelle réservation"}</Text>
              <TouchableOpacity onPress={onClose}>
                <Text style={styles.close}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Nom du client</Text>
            <TextInput style={styles.input} value={form.client} onChangeText={(v) => setForm({ ...form, client: v })} placeholder="Nom complet" />

            <Text style={styles.label}>Téléphone</Text>
            <TextInput style={styles.input} value={form.phone} onChangeText={(v) => setForm({ ...form, phone: v })} placeholder="+242 ..." keyboardType="phone-pad" />

            <View style={styles.row}>
              <DateFields label="Arrivée" dayKey="checkinDay" monthKey="checkinMonth" yearKey="checkinYear" />
              <DateFields label="Départ" dayKey="checkoutDay" monthKey="checkoutMonth" yearKey="checkoutYear" />
            </View>

            <View style={styles.row}>
              <View style={styles.half}>
                <Text style={styles.label}>Personnes</Text>
                <TextInput style={styles.input} value={form.guests} onChangeText={(v) => setForm({ ...form, guests: v })} keyboardType="number-pad" />
              </View>
              <View style={styles.half}>
                <Text style={styles.label}>Prix / nuitée (F CFA)</Text>
                <TextInput style={styles.input} value={form.pricePerNight} onChangeText={(v) => setForm({ ...form, pricePerNight: v })} keyboardType="number-pad" placeholder="0" />
              </View>
            </View>

            <View style={styles.summaryBox}>
              <Text style={styles.summaryText}>{nights} nuitée{nights > 1 ? "s" : ""}</Text>
              <Text style={styles.summaryTotal}>{new Intl.NumberFormat("fr-FR").format(total)} F CFA au total</Text>
            </View>

            <Text style={styles.label}>Statut</Text>
            <View style={styles.statusRow}>
              {[
                { id: "confirmed", label: "Confirmée" },
                { id: "pending", label: "En attente" },
              ].map((s) => (
                <TouchableOpacity
                  key={s.id}
                  onPress={() => setForm({ ...form, status: s.id })}
                  style={[styles.statusChip, form.status === s.id && styles.statusChipActive]}
                >
                  <Text style={[styles.statusChipText, form.status === s.id && styles.statusChipTextActive]}>{s.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Notes internes</Text>
            <TextInput
              style={[styles.input, { height: 70, textAlignVertical: "top" }]}
              value={form.notes}
              onChangeText={(v) => setForm({ ...form, notes: v })}
              placeholder="Ex : arrivée tardive prévue"
              multiline
            />

            <View style={styles.actionsRow}>
              {initial && (
                <TouchableOpacity style={styles.deleteButton} onPress={() => onDelete(initial.id)}>
                  <Text style={styles.deleteButtonText}>Supprimer</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveButtonText}>Enregistrer</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(46,31,12,0.45)", justifyContent: "flex-end" },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: "90%" },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  title: { fontSize: 15, fontWeight: "600", color: colors.textPrimary },
  close: { fontSize: 16, color: colors.textMuted },
  label: { fontSize: 12, color: colors.textSecondary, marginTop: 12, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === "ios" ? 10 : 8,
    fontSize: 14,
    color: colors.textPrimary,
  },
  row: { flexDirection: "row", gap: 12 },
  half: { flex: 1 },
  dateRow: { flexDirection: "row", gap: 6 },
  dateInputSmall: { flex: 1, paddingHorizontal: 6, textAlign: "center" },
  dateInputYear: { flex: 1.4, paddingHorizontal: 6, textAlign: "center" },
  summaryBox: {
    backgroundColor: colors.accentSoft,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginTop: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryText: { fontSize: 12, color: colors.accent, fontWeight: "600" },
  summaryTotal: { fontSize: 13, color: colors.textPrimary, fontWeight: "600" },
  statusRow: { flexDirection: "row", gap: 8 },
  statusChip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, borderColor: colors.borderStrong },
  statusChipActive: { backgroundColor: colors.header, borderColor: colors.header },
  statusChipText: { fontSize: 12, color: colors.textSecondary },
  statusChipTextActive: { color: colors.headerTitle, fontWeight: "600" },
  actionsRow: { flexDirection: "row", gap: 10, marginTop: 22, marginBottom: 10 },
  deleteButton: { flex: 1, borderWidth: 1, borderColor: colors.confirmedBg, borderRadius: 12, paddingVertical: 13, alignItems: "center" },
  deleteButtonText: { color: colors.confirmedText, fontSize: 13, fontWeight: "600" },
  saveButton: { flex: 1, backgroundColor: colors.header, borderRadius: 12, paddingVertical: 13, alignItems: "center" },
  saveButtonText: { color: colors.headerTitle, fontSize: 13, fontWeight: "600" },
});
