// Les trois espaces du site : la doc du design system et les deux protos du revamp. Chaque espace s'ouvre
// directement depuis les deux autres, sans repasser par la doc. Menu choisi le 23/10 : onglets dans la doc,
// sélecteur dans la pilule des protos.
// `disponible: false` : l'espace vit encore sur sa branche, son entrée est grisée jusqu'à la fusion dans main.
export const ESPACES = [
  { id: "ds", libelle: "Design system", href: "/", aide: "Composants, fondations et règles d’usage", disponible: true },
  {
    id: "onboarding",
    libelle: "Onboarding",
    href: "/revamp/onboarding",
    aide: "Création du compte, jusqu’à l’arrivée dans l’app",
    disponible: true,
  },
  { id: "app", libelle: "App", href: "/revamp/accueil", aide: "Intérieur de l’app : accueil et navigation", disponible: true },
] as const;

export type EspaceId = (typeof ESPACES)[number]["id"];

/** Espace de la page courante, d'après son chemin. */
export function espaceDe(chemin: string): EspaceId {
  if (chemin.startsWith("/revamp/onboarding")) return "onboarding";
  if (chemin.startsWith("/revamp/accueil")) return "app";
  return "ds";
}
