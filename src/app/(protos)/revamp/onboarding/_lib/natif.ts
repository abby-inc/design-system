// Parcours de l'app mobile native (Figma « Onboarding · App », 143:2964). Une question par écran : l'inscription web
// (e-mail et mot de passe ensemble, nom et téléphone ensemble) y est découpée. Les écrans identiques au web
// (code, situation, recherche, offre, formules) sont les mêmes pages, rendues en natif par le gabarit Ecran.

import { RACINE } from "./ecrans";
import type { Parcours } from "./parcours";

export const ECRANS_APP = [
  { chemin: "natif/decouverte", groupe: "Premier lancement", titre: "Découverte (3 écrans)" },
  { chemin: "natif/accueil", groupe: "Inscription", titre: "Créer son compte" },
  { chemin: "natif/email", groupe: "Inscription", titre: "Adresse e-mail" },
  { chemin: "natif/mot-de-passe", groupe: "Inscription", titre: "Mot de passe" },
  { chemin: "verification", groupe: "Inscription", titre: "Valider son e-mail (code)" },
  { chemin: "natif/profil", groupe: "Inscription", titre: "Nom et prénom" },
  { chemin: "natif/telephone", groupe: "Inscription", titre: "Numéro de téléphone" },
  { chemin: "situation", groupe: "Inscription", titre: "Dire où en est son entreprise" },
  { chemin: "recherche", groupe: "Entreprise déjà créée", titre: "Retrouver son entreprise" },
  { chemin: "offre", groupe: "Entreprise déjà créée ou en cours", titre: "Offre Business, 14 jours offerts" },
  { chemin: "natif/pret", groupe: "Entreprise déjà créée ou en cours", titre: "Tout est prêt" },
  { chemin: "natif/formules", groupe: "Création d’entreprise", titre: "Choisir sa formule et payer" },
  { chemin: "natif/paye", groupe: "Création d’entreprise", titre: "Paiement confirmé" },
  { chemin: "natif/connexion", groupe: "Connexion", titre: "Se connecter" },
  { chemin: "natif/mot-de-passe-oublie", groupe: "Connexion", titre: "Mot de passe oublié" },
  { chemin: "natif/email-envoye", groupe: "Connexion", titre: "E-mail envoyé" },
  { chemin: "natif/nouveau-mot-de-passe", groupe: "Connexion", titre: "Nouveau mot de passe" },
] as const;

export type CheminApp = (typeof ECRANS_APP)[number]["chemin"];

/** Écran web vers son équivalent app (destinations des pages partagées, et passage d'une vue à l'autre). */
const VERS_APP: Record<string, CheminApp> = {
  inscription: "natif/email",
  profil: "natif/profil",
  confirme: "natif/paye",
  app: "natif/pret",
  connexion: "natif/connexion",
  "mot-de-passe-oublie": "natif/mot-de-passe-oublie",
  "email-envoye": "natif/email-envoye",
  "nouveau-mot-de-passe": "natif/nouveau-mot-de-passe",
  formules: "natif/formules",
};

const VERS_WEB: Record<string, string> = {
  "natif/decouverte": "inscription",
  "natif/accueil": "inscription",
  "natif/email": "inscription",
  "natif/mot-de-passe": "inscription",
  "natif/profil": "profil",
  "natif/telephone": "profil",
  "natif/pret": "app",
  "natif/paye": "confirme",
  "natif/formules": "formules",
  "natif/connexion": "connexion",
  "natif/mot-de-passe-oublie": "mot-de-passe-oublie",
  "natif/email-envoye": "email-envoye",
  "natif/nouveau-mot-de-passe": "nouveau-mot-de-passe",
};

const sansRacine = (path: string) => path.replace(`${RACINE}/`, "");

/** Chemin d'une destination en vue App : l'équivalent natif s'il existe, sinon la page partagée. */
export function versApp(slug: string) {
  return VERS_APP[slug] ?? slug;
}

/** Adresse équivalente quand on passe d'une vue à l'autre. */
export function cheminPourVue(path: string, app: boolean) {
  const slug = sansRacine(path);
  const cible = app ? (slug === "inscription" ? "natif/decouverte" : versApp(slug)) : (VERS_WEB[slug] ?? slug);
  return `${RACINE}/${cible}`;
}

/**
 * Écran précédent dans l'app : le retour en haut suit le parcours, pas l'historique du navigateur (sinon, sur le
 * premier écran ouvert, il sortirait de l'onboarding). Null : pas de retour (début ou fin de parcours).
 */
export function retourApp(path: string, parcours: Parcours): string | null {
  const chemin = sansRacine(path);
  const retours: Record<string, string> = {
    "natif/accueil": "natif/decouverte",
    "natif/email": "natif/accueil",
    "natif/mot-de-passe": "natif/email",
    verification: "natif/mot-de-passe",
    "natif/profil": parcours.fournisseur ? "natif/accueil" : "verification",
    "natif/telephone": "natif/profil",
    situation: "natif/telephone",
    recherche: "situation",
    "natif/formules": "situation",
    "natif/connexion": "natif/accueil",
    "natif/mot-de-passe-oublie": "natif/connexion",
    "natif/email-envoye": "natif/mot-de-passe-oublie",
    "natif/nouveau-mot-de-passe": "natif/connexion",
  };
  return retours[chemin] ?? null;
}
