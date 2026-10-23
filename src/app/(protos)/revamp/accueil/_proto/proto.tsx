"use client";

import { tachesDuJour } from "../_components/a-faire";
import { CoquilleApp } from "../_components/coquille-app";
import { CoquilleWeb } from "../_components/coquille-web";
import { AccueilApp, AccueilWeb } from "../_components/variantes";
import { EtatProvider, useEtat } from "../_lib/etat";
import { Dock } from "./dock";

// Lecteur : l'accueil web (fenêtre entière) ou l'app (cadre d'iPhone de 390 px), et le dock par-dessus.
export function Proto() {
  return (
    <EtatProvider>
      <Ecran />
      <Dock />
    </EtatProvider>
  );
}

function Ecran() {
  const { etat, faites } = useEtat();
  const { premiers, autres } = tachesDuJour(etat);
  // Pastille d'Activité : ce qui reste à traiter.
  const aTraiter = [...premiers, ...autres].filter((t) => !faites.has(t.id)).length;
  if (etat.vue === "app") {
    return (
      <div className="flex min-h-dvh justify-center overflow-auto bg-muted px-6 pt-8 pb-28">
        <CoquilleApp aTraiter={aTraiter}>
          <AccueilApp />
        </CoquilleApp>
      </div>
    );
  }
  return (
    <div className="pb-24">
      <CoquilleWeb aTraiter={aTraiter}>
        <AccueilWeb />
      </CoquilleWeb>
    </div>
  );
}
