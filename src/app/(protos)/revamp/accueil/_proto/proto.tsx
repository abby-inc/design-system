"use client";

import { useState, type ReactNode } from "react";
import { CoquilleApp } from "../_components/coquille-app";
import { CoquilleWeb } from "../_components/coquille-web";
import { BoiteProvider, useBoite } from "../_lib/boite";
import { CadreProvider } from "../_lib/cadre";
import { EtatProvider, useEtat } from "../_lib/etat";
import { Dock } from "./dock";

// Lecteur de l'espace App : la page (accueil, boîte de réception, comptes, documents) dans la coquille web (fenêtre
// entière) ou dans le cadre d'iPhone de 390 px, et le dock par-dessus. Partagé par toutes les pages (layout).
export function Lecteur({ children }: { children: ReactNode }) {
  return (
    <EtatProvider>
      <BoiteProvider>
        <Ecran>{children}</Ecran>
        <Dock />
      </BoiteProvider>
    </EtatProvider>
  );
}

function Ecran({ children }: { children: ReactNode }) {
  const { etat } = useEtat();
  const { aTraiter } = useBoite();
  const [conteneur, setConteneur] = useState<HTMLElement | null>(null);
  if (etat.vue === "app") {
    return (
      <CadreProvider valeur={{ app: true, conteneur }}>
        <div className="flex min-h-dvh justify-center overflow-auto bg-muted px-6 pt-8 pb-28">
          <CoquilleApp aTraiter={aTraiter} onEcran={setConteneur}>
            {children}
          </CoquilleApp>
        </div>
      </CadreProvider>
    );
  }
  return (
    <CadreProvider valeur={{ app: false, conteneur: null }}>
      <div className="pb-24">
        <CoquilleWeb aTraiter={aTraiter}>{children}</CoquilleWeb>
      </div>
    </CadreProvider>
  );
}
