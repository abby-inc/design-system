// Services mockés : tout ce que les specs ne définissent pas (section 7) passe par ici, rien d'autre ne l'invente.
// Chaque règle de démo est listée dans DEMO, affichée par le panneau « Démo » de la barre de proto.

const attendre = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export type Entreprise = {
  siret: string;
  raisonSociale: string;
  forme: "EI" | "SAS" | "SASU" | "SARL" | "EURL";
  adresse: string;
  ville: string;
  activite: string;
  /** Déjà rattachée à un compte Abby (M6 : la vraie détection n'est pas définie). */
  dejaSurAbby?: boolean;
};

const ENTREPRISES: Entreprise[] = [
  { siret: "123 495 993 00012", raisonSociale: "Camille Martin", forme: "EI", adresse: "12 rue Stanislas", ville: "Nancy", activite: "Conseil en communication" },
  { siret: "842 116 002 00018", raisonSociale: "Martin Studio", forme: "SASU", adresse: "4 place de la Carrière", ville: "Nancy", activite: "Design graphique" },
  { siret: "901 233 445 00027", raisonSociale: "Atelier Martin", forme: "SARL", adresse: "18 rue des Ponts", ville: "Metz", activite: "Menuiserie" },
  { siret: "775 002 931 00041", raisonSociale: "Martin & Fils", forme: "SAS", adresse: "223 avenue du Général Leclerc", ville: "Lyon", activite: "Édition de logiciels", dejaSurAbby: true },
  { siret: "530 448 120 00035", raisonSociale: "Léa Dubois", forme: "EI", adresse: "7 quai de la Fosse", ville: "Nantes", activite: "Photographie" },
  { siret: "614 902 377 00019", raisonSociale: "Dubois Conseil", forme: "EURL", adresse: "31 cours Mirabeau", ville: "Aix-en-Provence", activite: "Conseil pour les affaires" },
];

export const DEMO = {
  emailExistant: "deja@abby.fr",
  codeValide: "123456",
  codeExpire: "000000",
  recherchePanne: "panne",
  entrepriseDejaSurAbby: "Martin & Fils",
  rechercheExemple: "Martin",
  codePromo: "ABBY20",
};

/** Points non définis par les specs, et ce que fait le proto à la place (contrat, M1 à M17). Libellés en clair. */
export const MOCKS = [
  { id: "M1", sujet: "Inscription avec Google ou Apple", proto: "Elle saute l’e-mail, le mot de passe et le code (adresse déjà vérifiée), et reprend à « Faisons connaissance ». Le nom n’est pas pré-rempli." },
  { id: "M2", sujet: "Identifiants incorrects à la connexion", proto: "Pas de message défini : la connexion réussit toujours." },
  { id: "M3", sujet: "Nouveau mot de passe", proto: "« 8 caractères minimum » et « Les mots de passe ne correspondent pas » (texte validé par Romain le 21/10) sont vérifiés à l’envoi. Le lien expiré n’est pas géré." },
  { id: "M4", sujet: "Code de vérification", proto: `${DEMO.codeValide} est accepté, ${DEMO.codeExpire} est expiré, tout autre code est faux. On peut réessayer sans limite.` },
  { id: "M5", sujet: "Numéro de téléphone", proto: "Il n’est pas vérifié : le champ est facultatif." },
  { id: "M6", sujet: "Recherche d’entreprise", proto: `${ENTREPRISES.length} entreprises fictives. La recherche part 0,3 s après la frappe, sans limite de résultats.` },
  { id: "M7", sujet: "Arrivée dans l’app", proto: "Un écran de fin récapitule ce que le parcours a recueilli." },
  { id: "M8", sujet: "Paiement", proto: `Tout paiement réussit en moins d’une seconde. Le code ${DEMO.codePromo} retire 20 %, les autres codes ne font rien.` },
  { id: "M9", sujet: "Reprendre plus tard", proto: "La saisie est gardée tant que l’onglet reste ouvert. « Réinitialiser » repart de zéro." },
  { id: "M11", sujet: "Chargements", proto: "Vérification du code, recherche et paiement montrent un spinner seul, sans texte : aucun libellé n’est défini." },
  { id: "M13", sujet: "Lien de nouveau mot de passe", proto: "« Renvoyer le lien » attend 30 s comme le code, et « Nouveau lien envoyé » s’affiche : délai et texte non définis." },
  { id: "M14", sujet: "Mot de passe oublié, adresse non valide", proto: "Le message de l’inscription est repris : « Cette adresse e-mail n’est pas valide »." },
  { id: "M15", sujet: "App, « Tout est prêt »", proto: "Plus de synchronisation simulée : « Continuer » apparaît après l’animation. Sans entreprise retrouvée (parcours B et C), le texte ne dit pas que l’entreprise est configurée." },
  { id: "M16", sujet: "Recherche indisponible", proto: "« Réessayer » relance la recherche : bouton ajouté aux specs, validé par Romain le 22/10 (D23)." },
  { id: "M17", sujet: "Quitter le paiement", proto: "Une confirmation s’ouvre : « Quitter le paiement ? », avec « Continuer le paiement » (principal) et « Quitter le paiement ». Textes validés par Romain le 22/10 (D23)." },
  { id: "M10", sujet: "Liens CGU, FAQ et support", proto: "Ils ne mènent nulle part pour l’instant." },
  { id: "M12", sujet: "Notes des stores", proto: "Web : Google 4,9, Trustpilot 4,5, App Store 4,7, Google Play 4,7 (maquette). À confirmer." },
] as const;

export async function creerCompte(email: string): Promise<"ok" | "existe"> {
  await attendre(600);
  return email.trim().toLowerCase() === DEMO.emailExistant ? "existe" : "ok";
}

export async function verifierCode(code: string): Promise<"ok" | "faux" | "expire"> {
  await attendre(500);
  if (code === DEMO.codeValide) return "ok";
  if (code === DEMO.codeExpire) return "expire";
  return "faux";
}

export async function renvoyerCode(): Promise<void> {
  await attendre(400);
}

export async function payer(): Promise<void> {
  await attendre(800);
}

export class RechercheIndisponible extends Error {}

const sansAccents = (texte: string) => texte.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export async function rechercherEntreprises(requete: string): Promise<Entreprise[]> {
  await attendre(450);
  const q = sansAccents(requete.trim());
  if (q === DEMO.recherchePanne) throw new RechercheIndisponible();
  const chiffres = q.replace(/\s/g, "");
  return ENTREPRISES.filter(
    (e) =>
      sansAccents(e.raisonSociale).includes(q) ||
      (chiffres.length >= 3 && /^\d+$/.test(chiffres) && e.siret.replace(/\s/g, "").startsWith(chiffres)),
  );
}

/** Réponse du formulaire d'e-mail (format seulement : la vraie règle côté serveur n'est pas définie). */
export const emailValide = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
