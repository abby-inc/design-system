"use client";

import { useRef, type ReactNode } from "react";
import { BatteryFull, ChevronRight, Ellipsis, FileText, House, Inbox, Landmark, Plus, Search, Signal, Wifi } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { NavigationHeader } from "@/components/ui/navigation-header";
import { cn } from "@/lib/utils";
import { ESSAI, PRENOM } from "../_lib/donnees";
import { useEtat } from "../_lib/etat";
import "./appareil.css";

// Coquille de l'app native (mobile d'abord, D11) dans un cadre d'iPhone de 390 × 844 : barre d'état, en-tête
// d'onglet (Navigation Header du DS), contenu qui défile, barre d'onglets native. Le DS n'a pas de barre d'onglets :
// composant local, noté dans audit-ds.md. Onglets : Accueil, Activité, Facturation, Comptes, Plus (Documents,
// Analyses, Paramètres), proposition du contrat à trancher.

const ONGLETS = [
  { id: "accueil", libelle: "Accueil", icone: House },
  { id: "activite", libelle: "Activité", icone: Inbox },
  { id: "facturation", libelle: "Facturation", icone: FileText },
  { id: "comptes", libelle: "Comptes", icone: Landmark },
  { id: "plus", libelle: "Plus", icone: Ellipsis },
] as const;

export function CoquilleApp({ aTraiter, children }: { aTraiter: number; children: ReactNode }) {
  const { etat } = useEtat();
  const defilement = useRef<HTMLDivElement>(null);
  return (
    <div className="proto-iphone shrink-0">
      <div className="proto-iphone-ecran flex h-211 w-97.5 flex-col overflow-hidden bg-background">
        <BarreEtat />
        <div ref={defilement} className="flex-1 overflow-y-auto overscroll-contain">
          <NavigationHeader
            platform="app"
            title="Accueil"
            subtitle={`Bonjour, ${PRENOM}`}
            actions={
              <>
                <IconButton variant="secondary" size="sm" aria-label="Rechercher" icon={<Search />} />
                <IconButton variant="primary" size="sm" aria-label="Créer" icon={<Plus />} />
              </>
            }
          />
          {etat.formule === "essai" && <LigneEssai />}
          <main className="flex flex-col gap-3 px-4 pt-2 pb-6">{children}</main>
        </div>
        <BarreOnglets aTraiter={aTraiter} onAccueil={() => defilement.current?.scrollTo({ top: 0, behavior: "smooth" })} />
      </div>
    </div>
  );
}

/** Essai Business sur mobile : une ligne sous l'en-tête, qui mène aux formules. */
function LigneEssai() {
  return (
    <a
      href="#"
      className="mx-4 mb-2 flex items-center gap-2 rounded-xl bg-highlight-subtle px-3 py-2.5 text-label-sm text-highlight-soft-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
    >
      <span className="flex-1">Essai Business, {ESSAI.restants} jours restants</span>
      <span className="text-body-xs">Choisir ma formule</span>
      <ChevronRight aria-hidden className="icon-sm" />
    </a>
  );
}

function BarreEtat() {
  return (
    <div aria-hidden className="flex h-13.5 shrink-0 items-center justify-between bg-background px-8 pt-1 text-label-md text-foreground">
      <span className="tabular-nums">9:41</span>
      <span className="flex items-center gap-1.5">
        <Signal className="icon-sm" />
        <Wifi className="icon-sm" />
        <BatteryFull className="icon-md" />
      </span>
    </div>
  );
}

/** Barre d'onglets native : cibles de 44 px et plus, onglet actif annoncé, réappui sur Accueil = retour en haut (D-12461). */
function BarreOnglets({ aTraiter, onAccueil }: { aTraiter: number; onAccueil: () => void }) {
  return (
    <nav aria-label="Onglets" className="shrink-0 border-t border-border bg-background pb-8.5">
      <ul className="grid grid-cols-5">
        {ONGLETS.map(({ id, libelle, icone: Icone }) => {
          const actif = id === "accueil";
          return (
            <li key={id}>
              <a
                href="#"
                aria-current={actif ? "page" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  if (actif) onAccueil();
                }}
                className={cn(
                  "relative flex min-h-12 flex-col items-center justify-center gap-1 pt-2 text-body-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring",
                  actif ? "text-foreground" : "text-muted-foreground",
                )}
              >
                <span className="relative">
                  <Icone aria-hidden className="icon-lg" strokeWidth={actif ? 2.25 : 1.75} />
                  {id === "activite" && aTraiter > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-highlight px-1 text-body-xs leading-none text-highlight-foreground">
                      {aTraiter}
                      <span className="sr-only"> à traiter</span>
                    </span>
                  )}
                </span>
                {libelle}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
