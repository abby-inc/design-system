import { DocTable } from "@/components/docs/doc-table";

// Règle des surcouches validée par Romain le 21/10 : la forme suit la largeur (sous 640 px, web et app = mobile).
const RULE = [
  ["Dialog", "Carte centrée, size md, lg ou xl", "Feuille du bas"],
  ["Sheet", "Panneau à droite", "Feuille du bas"],
  ["Modal Stack", "Non utilisée", "Plein écran empilé"],
  ["Dropdown Menu", "Liste sous le bouton", "Feuille d'actions"],
];

// Tableau « Quelle superposition ? » du Figma, partagé par Dialog, Sheet, Dropdown Menu et Modal Stack.
const ROWS = [
  ["Choisir dans une liste", "Dropdown Menu", "Dropdown Menu (7 options ou moins) ou Modal Stack (plus, ou recherche)"],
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
      Dialog et Dropdown Menu changent seuls de forme sous 640 px (web et app) : on les écrit une fois, la prop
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
