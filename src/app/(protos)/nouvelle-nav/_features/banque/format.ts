// Formats du compte pro (spec Wires / Cards / RIB) : dates en heure de Paris, IBAN par blocs de 4.

const PARIS = "Europe/Paris";

/** « FR76 1741 8000 0100 0118 9338 377 » */
export const formatIban = (iban: string) => iban.replace(/\s/g, "").replace(/(.{4})/g, "$1 ").trim();

/** « FR76 •••• 1842 » */
export const shortIban = (iban: string) => {
  const s = iban.replace(/\s/g, "");
  return `${s.slice(0, 4)} •••• ${s.slice(-4)}`;
};

/** Initiales d'un avatar : « Marie Dupont » → « MD ». */
export const initials = (name: string) =>
  name
    .replace(/\(.*?\)/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

/** Tableaux : « 02/10/2026 ». */
export const dateFr = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { timeZone: PARIS });

/** Panneaux : « 02/10/2026 à 09:00 (heure de Paris) ». */
export const dateTimeParis = (iso: string) =>
  `${dateFr(iso)} à ${new Date(iso).toLocaleTimeString("fr-FR", { timeZone: PARIS, hour: "2-digit", minute: "2-digit" })} (heure de Paris)`;

/** Montants sans centimes (limite de carte, D-13320) : « 10 000 € ». */
export const euros = (n: number) => `${Math.round(n).toLocaleString("fr-FR")} €`;

/** Montants avec centimes : « 1 250,00 € ». */
export const eurosCents = (n: number) =>
  n.toLocaleString("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: 2 });

/** Valeur d'un champ date (AAAA-MM-JJ) et heure (HH:MM) en heure de Paris → ISO. */
export function parisInputToIso(date: string, time: string) {
  const [y, m, d] = date.split("-").map(Number);
  const [h, min] = (time || "00:00").split(":").map(Number);
  // Paris est à UTC+1 ou UTC+2 : on corrige avec le décalage réel de Paris à cette date.
  const guess = Date.UTC(y, m - 1, d, h, min);
  const offset = new Date(guess).toLocaleString("en-US", { timeZone: PARIS, timeZoneName: "shortOffset" }).match(/GMT([+-]\d+)/)?.[1];
  return new Date(guess - Number(offset ?? 1) * 3_600_000).toISOString();
}

/** Aujourd'hui en heure de Paris : { date: "AAAA-MM-JJ", time: "HH:MM" }. */
export function parisNow(offsetMinutes = 0) {
  const d = new Date(Date.now() + offsetMinutes * 60_000);
  const date = d.toLocaleDateString("sv-SE", { timeZone: PARIS });
  const time = d.toLocaleTimeString("fr-FR", { timeZone: PARIS, hour: "2-digit", minute: "2-digit" });
  return { date, time };
}
