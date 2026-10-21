"use client";

import type { ReactNode } from "react";
import { PageHeader } from "@/components/ui/page-header";
import "./mouvement.css";

// Gabarit de fin de l'app native (Figma « Onboarding · App ») : visuel plein sur fond highlight (Billy), titre
// centré, puis le pied. Composant local : le template Success n'existe pas encore dans le DS.

type FinProps = {
  visuel: ReactNode;
  titre: string;
  texte: string;
  pied: ReactNode;
  /** Le titre et le pied montent après l'animation du visuel (en ms). */
  delaiTexte?: number;
};

export function NatifFin({ visuel, titre, texte, pied, delaiTexte = 0 }: FinProps) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-highlight">{visuel}</div>
      <div className="ob-monte flex flex-col gap-6 px-4 pt-8 pb-4" style={{ animationDelay: `${delaiTexte}ms` }}>
        <PageHeader align="center" title={titre} subtitle={texte} />
        {pied}
      </div>
    </div>
  );
}
