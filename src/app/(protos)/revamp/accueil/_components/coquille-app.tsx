"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import {
  BatteryFull,
  ChartColumn,
  ChevronRight,
  Ellipsis,
  FileText,
  Folder,
  House,
  Inbox,
  Landmark,
  Settings,
  Signal,
  Wifi,
} from "lucide-react";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useCadre } from "../_lib/cadre";
import { ESSAI } from "../_lib/donnees";
import { RACINE, useLien } from "../_lib/lien";
import "./appareil.css";

// Coquille de l'app native (mobile d'abord, D11 de l'accueil) dans un cadre d'iPhone de 390 × 844 : barre d'état,
// contenu de la page qui défile (chaque page porte son en-tête), barre d'onglets native. Le DS n'a pas de barre
// d'onglets : composant local, noté dans audit-ds.md. Onglets : Accueil, Réception (boîte de réception, D3 du sujet
// boite-documents-comptes), Facturation, Comptes, Plus (Documents, Analyses, Paramètres).

const ONGLETS = [
  { id: "accueil", libelle: "Accueil", icone: House, chemin: RACINE },
  {
    id: "boite",
    libelle: "Réception",
    icone: Inbox,
    chemin: `${RACINE}/boite`,
  },
  { id: "facturation", libelle: "Facturation", icone: FileText, chemin: null },
  {
    id: "comptes",
    libelle: "Comptes",
    icone: Landmark,
    chemin: `${RACINE}/comptes`,
  },
] as const;

export function CoquilleApp({
  aTraiter,
  onEcran,
  children,
}: {
  aTraiter: number;
  /** L'écran du téléphone : les surcouches s'y montent (useCadre). */
  onEcran: (element: HTMLElement | null) => void;
  children: ReactNode;
}) {
  const defilement = useRef<HTMLDivElement>(null);
  return (
    <div className="proto-iphone shrink-0">
      <div
        ref={onEcran}
        className="proto-iphone-ecran relative flex h-211 w-97.5 flex-col overflow-hidden bg-background [transform:translateZ(0)]"
      >
        <BarreEtat />
        <div
          ref={defilement}
          className="flex flex-1 flex-col overflow-y-auto overscroll-contain"
        >
          {children}
        </div>
        <BarreOnglets
          aTraiter={aTraiter}
          onRetourHaut={() =>
            defilement.current?.scrollTo({ top: 0, behavior: "smooth" })
          }
        />
      </div>
    </div>
  );
}

/** Essai Business sur mobile : une ligne sous l'en-tête de l'accueil, qui mène aux formules. */
export function LigneEssai() {
  return (
    <a
      href="#"
      className="mx-4 mb-2 flex items-center gap-2 rounded-xl bg-highlight-subtle px-3 py-2.5 text-label-sm text-highlight-soft-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
    >
      <span className="flex-1">
        Essai Business, {ESSAI.restants} jours restants
      </span>
      <span className="text-body-xs">Choisir ma formule</span>
      <ChevronRight aria-hidden className="icon-sm" />
    </a>
  );
}

function BarreEtat() {
  return (
    <div
      aria-hidden
      className="flex h-13.5 shrink-0 items-center justify-between bg-background px-8 pt-1 text-label-md text-foreground"
    >
      <span className="tabular-nums">9:41</span>
      <span className="flex items-center gap-1.5">
        <Signal className="icon-sm" />
        <Wifi className="icon-sm" />
        <BatteryFull className="icon-md" />
      </span>
    </div>
  );
}

const classeOnglet = (actif: boolean) =>
  cn(
    "relative flex min-h-12 w-full flex-col items-center justify-center gap-1 pt-2 text-body-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring",
    actif ? "text-foreground" : "text-muted-foreground",
  );

/** Barre d'onglets native : cibles de 44 px et plus, onglet actif annoncé, réappui sur l'onglet actif = retour en haut (D-12461). */
function BarreOnglets({
  aTraiter,
  onRetourHaut,
}: {
  aTraiter: number;
  onRetourHaut: () => void;
}) {
  const pathname = usePathname();
  const lien = useLien();
  const [plus, setPlus] = useState(false);
  const dansPlus = pathname.startsWith(`${RACINE}/documents`);
  return (
    <nav
      aria-label="Onglets"
      className="shrink-0 border-t border-border bg-background pb-8.5"
    >
      <ul className="grid grid-cols-5">
        {ONGLETS.map(({ id, libelle, icone: Icone, chemin }) => {
          const actif =
            chemin !== null &&
            (chemin === RACINE
              ? pathname === RACINE
              : pathname.startsWith(chemin));
          const contenu = (
            <>
              <span className="relative">
                <Icone
                  aria-hidden
                  className="icon-lg"
                  strokeWidth={actif ? 2.25 : 1.75}
                />
                {id === "boite" && aTraiter > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-highlight px-1 text-body-xs leading-none text-highlight-foreground">
                    {aTraiter}
                    <span className="sr-only"> à traiter</span>
                  </span>
                )}
              </span>
              {libelle}
            </>
          );
          return (
            <li key={id}>
              {chemin === null ? (
                <a
                  href="#"
                  onClick={(event) => event.preventDefault()}
                  className={classeOnglet(false)}
                >
                  {contenu}
                </a>
              ) : (
                <Link
                  href={lien(chemin)}
                  scroll={false}
                  aria-current={actif ? "page" : undefined}
                  onClick={() => {
                    if (actif) onRetourHaut();
                  }}
                  className={classeOnglet(actif)}
                >
                  {contenu}
                </Link>
              )}
            </li>
          );
        })}
        <li>
          <button
            type="button"
            aria-haspopup="dialog"
            aria-current={dansPlus ? "page" : undefined}
            onClick={() => setPlus(true)}
            className={classeOnglet(dansPlus)}
          >
            <Ellipsis aria-hidden className="icon-lg" />
            Plus
          </button>
        </li>
      </ul>
      <FeuillePlus open={plus} onOpenChange={setPlus} />
    </nav>
  );
}

/** Onglet Plus : ce qui ne tient pas dans la barre. Feuille du bas, montée dans le téléphone. */
function FeuillePlus({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const lien = useLien();
  const { conteneur } = useCadre();
  const entrees = [
    { libelle: "Documents", icone: Folder, href: lien(`${RACINE}/documents`) },
    { libelle: "Analyses", icone: ChartColumn, href: "#" },
    { libelle: "Paramètres", icone: Settings, href: "#" },
  ];
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" container={conteneur}>
        <SheetTitle>Plus</SheetTitle>
        <SheetBody className="flex flex-col gap-1">
          {entrees.map(({ libelle, icone: Icone, href }) => (
            <Item key={libelle} asChild align="center">
              <Link
                href={href}
                scroll={false}
                onClick={() => onOpenChange(false)}
              >
                <ItemMedia>
                  <Icone aria-hidden className="icon-lg" />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{libelle}</ItemTitle>
                </ItemContent>
                <ItemActions>
                  <ChevronRight aria-hidden />
                </ItemActions>
              </Link>
            </Item>
          ))}
        </SheetBody>
      </SheetContent>
    </Sheet>
  );
}
