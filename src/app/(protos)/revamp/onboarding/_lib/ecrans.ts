// Les écrans du proto, dans l'ordre du parcours (numéros des specs). La barre de proto s'en sert pour sauter
// directement à un écran ; les écrans s'en servent pour leurs liens.

export const RACINE = "/revamp/onboarding";

// groupe : le parcours où l'écran apparaît ; titre : ce que l'utilisateur y fait (barre de proto, panneau Démo).
export const ECRANS = [
  { slug: "connexion", spec: "2.1", groupe: "Connexion", titre: "Se connecter" },
  { slug: "mot-de-passe-oublie", spec: "2.2", groupe: "Connexion", titre: "Mot de passe oublié" },
  { slug: "email-envoye", spec: "2.3", groupe: "Connexion", titre: "E-mail envoyé" },
  { slug: "nouveau-mot-de-passe", spec: "2.4", groupe: "Connexion", titre: "Nouveau mot de passe" },
  { slug: "inscription", spec: "3.1", groupe: "Inscription", titre: "Créer son compte" },
  { slug: "verification", spec: "3.2", groupe: "Inscription", titre: "Valider son e-mail (code)" },
  { slug: "profil", spec: "3.3", groupe: "Inscription", titre: "Se présenter (prénom, nom)" },
  { slug: "situation", spec: "3.4", groupe: "Inscription", titre: "Dire où en est son entreprise" },
  { slug: "recherche", spec: "4.1 à 4.4", groupe: "Entreprise déjà créée", titre: "Retrouver son entreprise" },
  { slug: "offre", spec: "5", groupe: "Entreprise déjà créée ou en cours", titre: "Offre Business, 14 jours offerts" },
  { slug: "formules", spec: "6.1 à 6.3", groupe: "Création d’entreprise", titre: "Choisir sa formule et payer" },
  { slug: "confirme", spec: "6.4", groupe: "Création d’entreprise", titre: "Paiement confirmé" },
  { slug: "app", spec: "fin", groupe: "Fin du parcours", titre: "Arrivée dans l’app" },
] as const;

export type Slug = (typeof ECRANS)[number]["slug"];

export const lien = (slug: Slug) => `${RACINE}/${slug}`;
