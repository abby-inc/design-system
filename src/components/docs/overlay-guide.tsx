import { DocTable } from "@/components/docs/doc-table";

// Règle des surcouches validée par Romain le 21/10 : la forme suit la largeur (sous 640 px, web et app = mobile).
// Listes de choix (22/10) : feuille du bas jusqu'à 4 options, Modal Stack au-delà.
const RULE = [
  ["Dialog", "Carte centrée, size md, lg ou xl", "Feuille du bas"],
  ["Sheet", "Panneau à droite", "Feuille du bas"],
  ["Modal Stack", "Non utilisée", "Plein écran empilé (et liste de plus de 4 options)"],
  ["Dropdown Menu", "Liste sous le bouton", "Feuille d'actions"],
  ["Select", "Liste sous le champ", "Jusqu'à 4 options : feuille du bas, titre = libellé du champ, lignes de 52 px. Au-delà : Modal Stack, titre, croix, une ligne par option"],
  ["Combobox, Multi Combobox", "Liste sous le champ, recherche en tête", "Jusqu'à 4 options : feuille du bas. Au-delà : Modal Stack, recherche sous le titre, liste dessous"],
  ["Input Phone (indicatif)", "Liste sous le champ", "Modal Stack « Indicatif pays » (liste par défaut : 19 pays) ; feuille du bas jusqu'à 4 pays"],
];

// Tableau « Quelle superposition ? » du Figma, partagé par Dialog, Sheet, Dropdown Menu et Modal Stack.
// « Choisir dans une liste » suit la règle du 22/10 : feuille du bas jusqu'à 4 options, Modal Stack au-delà.
const ROWS = [
  ["Choisir dans une liste", "Select (Combobox avec recherche)", "Select ou Combobox (feuille du bas jusqu'à 4 options, Modal Stack au-delà)"],
  ["Menu d'actions", "Dropdown Menu", "Dropdown Menu (feuille d'actions)"],
  ["Décision qui bloque", "Dialog", "Dialog (feuille du bas)"],
  ["Contenu court lié à la page", "Sheet latérale", "Sheet"],
  ["Contenu long, sous-parcours", "Sheet latérale ou page dédiée", "Modal Stack"],
  ["Info non bloquante", "Alert", "Alert"],
];

export const overlayGuide = {
  title: "Quelle superposition ?",
  description: (
    <>
      Dialog, Dropdown Menu, Select, Combobox et Input Phone changent seuls de forme sous 640 px (web et app), et une liste
      de choix passe en Modal Stack au-delà de 4 options : on les écrit une fois, la prop
      presentation n&apos;impose une forme que pour un cas précis. Sheet et Modal Stack restent des formes mobiles.
    </>
  ),
  children: (
    <div className="flex flex-col gap-6">
      <DocTable head={["Composant", "Ordinateur", "Mobile (sous 640 px, web et app)"]} rows={RULE} />
      <DocTable head={["Besoin", "Ordinateur", "Mobile (web et app)"]} rows={ROWS} />
    </div>
  ),
};
