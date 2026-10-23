import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = { title: "Accueil · Protos Abby" };

// Proto de l'accueil et de la navigation (chantier revamp). Contrat : docs/sujets/revamp/accueil/contrat.md.
// Construit uniquement avec src/components/ui et les tokens ; ce qui manque au DS est local (_components).
export default function AccueilLayout({ children }: { children: ReactNode }) {
  return children;
}
