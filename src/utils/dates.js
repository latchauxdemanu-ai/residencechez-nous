export const MONTHS_FR = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
];

export const WEEKDAYS_FR = ["L", "M", "M", "J", "V", "S", "D"];

function pad(n) {
  return String(n).padStart(2, "0");
}

export function toISO(year, month, day) {
  // month: 0-indexed (0 = janvier)
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

export function daysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

// Renvoie l'index (0 = lundi ... 6 = dimanche) du 1er jour du mois
export function firstDayOffset(year, month) {
  const jsDay = new Date(year, month, 1).getDay(); // 0 = dimanche ... 6 = samedi
  return (jsDay + 6) % 7;
}

export function addMonths(year, month, delta) {
  const d = new Date(year, month + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
}

export function nightsBetween(checkinISO, checkoutISO) {
  if (!checkinISO || !checkoutISO) return 0;
  const a = new Date(checkinISO);
  const b = new Date(checkoutISO);
  const diff = Math.round((b - a) / 86400000);
  return diff > 0 ? diff : 0;
}

export function formatDateFR(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS_FR[m - 1].toLowerCase()} ${y}`;
}

export function formatDayShort(iso) {
  if (!iso) return "";
  const [, , d] = iso.split("-").map(Number);
  return String(d);
}

export function monthLabel(year, month) {
  return `${MONTHS_FR[month]} ${year}`;
}
