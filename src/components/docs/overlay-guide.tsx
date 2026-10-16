import { DocTable } from "@/components/docs/doc-table";

// Tableau « Quelle superposition ? » du Figma, partagé par Dialog, Sheet, Dropdown Menu et Modal Stack.
const ROWS = [
  ["Choisir dans une liste", "Dropdown Menu", "Sheet (7 options ou moins) ou Modal Stack (plus, ou recherche)"],
  ["Menu d'actions", "Dropdown Menu", "Sheet"],
  ["Décision qui bloque", "Dialog", "Sheet"],
  ["Contenu court lié à la page", "Sheet latérale", "Sheet"],
  ["Contenu long, sous-parcours", "Sheet latérale ou page dédiée", "Modal Stack"],
  ["Info non bloquante", "Alert", "Alert"],
];

export const overlayGuide = {
  title: "Quelle superposition ?",
  description: "Selon l'écran et le besoin : Dialog et Dropdown Menu sur desktop, Sheet ou Modal Stack sur mobile.",
  children: <DocTable head={["Besoin", "Desktop", "Mobile (web et app)"]} rows={ROWS} />,
};
