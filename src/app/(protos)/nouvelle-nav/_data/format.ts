// Formats de la spec (§11) : montants « 1 234,56 € », dates « 12 nov. 2026 ».

const euros = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
const dateCourte = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" });
const heure = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" });

export function formatAmount(n: number, { sign = false }: { sign?: boolean } = {}) {
  const s = euros.format(Math.abs(n));
  if (n < 0) return `−${s}`;
  return sign && n > 0 ? `+${s}` : s;
}

export function formatDate(iso?: string) {
  if (!iso) return "—";
  return dateCourte.format(new Date(iso));
}

export function formatTime(iso: string) {
  return heure.format(new Date(iso));
}

/** « Aujourd'hui » / « Cette semaine » / « Plus tôt » (Boîte de réception). */
export function dayGroup(iso: string, now = new Date()) {
  const d = new Date(iso);
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  if (d >= start) return "Aujourd’hui";
  const week = new Date(start);
  week.setDate(week.getDate() - 7);
  if (d >= week) return "Cette semaine";
  return "Plus tôt";
}

export function maskIban(iban?: string) {
  if (!iban) return "";
  const c = iban.replace(/\s/g, "");
  return `${c.slice(0, 4)} •••• ${c.slice(-4)}`;
}
