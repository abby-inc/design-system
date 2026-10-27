"use client";

import type { ReactNode } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  FileText,
  Plus,
  Receipt,
  ScrollText,
  Search,
} from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { NavigationHeader } from "@/components/ui/navigation-header";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { PRENOM, type Pilier } from "../_lib/donnees";
import { useEtat, type Variante } from "../_lib/etat";
import { TuileAFaire, TuilePremiersPas } from "./a-faire";
import { LigneEssai } from "./coquille-app";
import {
  PILIERS,
  TuileChiffreAffaires,
  TuileComptePro,
  TuileDocuments,
  TuileFacturer,
  TuilePersona,
  TuileTransactions,
} from "./tuiles";

// Les trois variantes de l'accueil (contrat, section 6), même contenu, dispositions différentes :
// V1 bento inspiré de la capture (À faire à droite), V2 À faire d'abord, V3 par piliers.

export const VARIANTES: { id: Variante; nom: string; axe: string }[] = [
  {
    id: 1,
    nom: "Bento",
    axe: "Bento en trois colonnes inspiré de la capture, À faire à droite",
  },
  {
    id: 2,
    nom: "À faire d’abord",
    axe: "À faire en tête, les piliers dessous",
  },
  {
    id: 3,
    nom: "Par piliers",
    axe: "Facturer, Mon argent, Mes documents, chaque tâche dans son pilier",
  },
];

/* ---------- Web ---------- */

export function AccueilWeb() {
  const { etat } = useEtat();
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-6 py-8 xl:px-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-display-lg">Bonjour, {PRENOM}.</h1>
        <MenuCreer />
      </header>
      {etat.variante === 1 && <WebBento />}
      {etat.variante === 2 && <WebAFaireDabord />}
      {etat.variante === 3 && <WebPiliers />}
    </div>
  );
}

function Colonne({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-4", className)}>
      {children}
    </div>
  );
}

function WebBento() {
  return (
    <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr_1fr]">
      <Colonne>
        <TuilePersona />
        <TuileChiffreAffaires />
        <TuileFacturer />
      </Colonne>
      <Colonne>
        <TuileComptePro />
        <TuileTransactions />
        <TuileDocuments />
      </Colonne>
      <Colonne>
        <TuilePremiersPas />
        <TuileAFaire />
      </Colonne>
    </div>
  );
}

function WebAFaireDabord() {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Colonne>
          <TuilePremiersPas />
          <TuileAFaire />
        </Colonne>
        <Colonne>
          <TuilePersona />
          <TuileComptePro />
        </Colonne>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Colonne>
          <TuileFacturer />
        </Colonne>
        <Colonne>
          <TuileChiffreAffaires compacte />
          <TuileTransactions />
        </Colonne>
        <Colonne>
          <TuileDocuments />
        </Colonne>
      </div>
    </div>
  );
}

function WebPiliers() {
  const { etat } = useEtat();
  // Dossier de création et mode test : au-dessus des piliers, ils conditionnent tout le reste.
  const enTete = etat.persona === "creation" || etat.persona === "rien";
  return (
    <div className="flex flex-col gap-4">
      {enTete && <TuilePersona />}
      <div className="grid gap-6 lg:grid-cols-3">
        {PILIERS.map((pilier) => (
          <section
            key={pilier.id}
            aria-labelledby={`pilier-${pilier.id}`}
            className="flex min-w-0 flex-col gap-4"
          >
            <h2
              id={`pilier-${pilier.id}`}
              className="font-brand text-brand-md italic"
            >
              {pilier.titre}
            </h2>
            <ContenuPilier pilier={pilier.id} sansPersona={enTete} />
          </section>
        ))}
      </div>
    </div>
  );
}

function ContenuPilier({
  pilier,
  sansPersona,
  compacte = false,
}: {
  pilier: Pilier;
  sansPersona: boolean;
  compacte?: boolean;
}) {
  const { etat } = useEtat();
  const personaIci =
    !sansPersona &&
    ((pilier === "argent" && etat.persona === "micro") ||
      (pilier === "facturer" && etat.persona === "micro-sap") ||
      (pilier === "documents" &&
        ["micro-tva", "micro-tva-sap", "societe"].includes(etat.persona)));
  return (
    <>
      <TuilePremiersPas pilier={pilier} />
      <TuileAFaire pilier={pilier} />
      {personaIci && <TuilePersona />}
      {pilier === "facturer" && <TuileFacturer />}
      {pilier === "argent" && (
        <>
          <TuileComptePro />
          <TuileChiffreAffaires compacte={compacte} />
          <TuileTransactions />
        </>
      )}
      {pilier === "documents" && <TuileDocuments />}
    </>
  );
}

function MenuCreer() {
  const { etat } = useEtat();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button iconLeft={<Plus />} iconRight={<ChevronDown />}>
          Créer
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem icon={<FileText />}>Une facture</DropdownMenuItem>
        <DropdownMenuItem icon={<ScrollText />}>Un devis</DropdownMenuItem>
        <DropdownMenuItem icon={<Receipt />}>Une dépense</DropdownMenuItem>
        {etat.compte === "ouvert" && (
          <DropdownMenuItem icon={<ArrowUpRight />}>
            Un virement
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/* ---------- App ---------- */

export function AccueilApp() {
  const { etat } = useEtat();
  return (
    <>
      <NavigationHeader
        platform="app"
        title="Accueil"
        subtitle={`Bonjour, ${PRENOM}`}
        actions={
          <>
            <IconButton
              variant="secondary"
              size="sm"
              aria-label="Rechercher"
              icon={<Search />}
            />
            <IconButton
              variant="primary"
              size="sm"
              aria-label="Créer"
              icon={<Plus />}
            />
          </>
        }
      />
      {etat.formule === "essai" && <LigneEssai />}
      <main className="flex flex-col gap-3 px-4 pt-2 pb-6">
        <ContenuApp />
      </main>
    </>
  );
}

function ContenuApp() {
  const { etat } = useEtat();
  if (etat.variante === 2) {
    return (
      <>
        <TuilePremiersPas />
        <TuileAFaire />
        <TuilePersona />
        <TuileFacturer />
        <TuileComptePro />
        <TuileChiffreAffaires compacte />
        <TuileTransactions />
        <TuileDocuments />
      </>
    );
  }
  if (etat.variante === 3) {
    const enTete = etat.persona === "creation" || etat.persona === "rien";
    return (
      <>
        {enTete && <TuilePersona />}
        {PILIERS.map((pilier) => (
          <section
            key={pilier.id}
            aria-labelledby={`app-pilier-${pilier.id}`}
            className="flex flex-col gap-3 pt-3"
          >
            <h2
              id={`app-pilier-${pilier.id}`}
              className="px-1 font-brand text-brand-md italic"
            >
              {pilier.titre}
            </h2>
            <ContenuPilier pilier={pilier.id} sansPersona={enTete} compacte />
          </section>
        ))}
      </>
    );
  }
  return (
    <>
      <TuilePersona />
      <TuileChiffreAffaires compacte />
      <TuileComptePro />
      <TuilePremiersPas />
      <TuileAFaire />
      <TuileFacturer />
      <TuileTransactions />
      <TuileDocuments />
    </>
  );
}
