"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  ChartColumn,
  ChevronsUpDown,
  FileText,
  Folder,
  House,
  Inbox,
  Landmark,
  Search,
  Settings,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { IconButton } from "@/components/ui/icon-button";
import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/utils";
import { ESSAI, NOM_COMPLET, PERSONAS } from "../_lib/donnees";
import { useEtat } from "../_lib/etat";
import { RACINE, useLien } from "../_lib/lien";
import { useFond } from "../_lib/style-ui";
import { useMiseEnPage } from "../_lib/mise-en-page";
import "./fond.css";
import { Progression } from "./progression";

// Coquille web (D9, D14) : menu latéral qui suit le parcours, barre du haut avec recherche et assistant.
// Le DS n'a ni menu latéral ni barre de recherche globale : composants locaux, notés dans audit-ds.md.

// « Boîte de réception » remplace « Activité » (D3 du sujet boite-documents-comptes). chemin null : pas encore conçue.
export const NAVIGATION = [
  {
    id: "accueil",
    libelle: "Accueil",
    court: "Accueil",
    icone: House,
    chemin: RACINE,
  },
  {
    id: "boite",
    libelle: "Boîte de réception",
    court: "Boîte",
    icone: Inbox,
    chemin: `${RACINE}/boite`,
  },
  {
    id: "facturation",
    libelle: "Facturation",
    court: "Factures",
    icone: FileText,
    chemin: null,
  },
  {
    id: "comptes",
    libelle: "Comptes",
    court: "Comptes",
    icone: Landmark,
    chemin: `${RACINE}/comptes`,
  },
  {
    id: "documents",
    libelle: "Documents",
    court: "Documents",
    icone: Folder,
    chemin: `${RACINE}/documents`,
  },
  {
    id: "analyses",
    libelle: "Analyses",
    court: "Analyses",
    icone: ChartColumn,
    chemin: null,
  },
] as const;

// Sidebar sur la coquille sable (choix D du 27/10, « blanc sans rose ») : entrée active en pastille blanche, texte
// marine ; compteur marine plein ; carte d'essai blanche. Le rose reste aux contenus.
const ENTREE = {
  actif: "bg-background text-foreground shadow-xs",
  survol: "hover:bg-background/70 hover:text-foreground",
};

export function CoquilleWeb({
  aTraiter,
  children,
}: {
  aTraiter: number;
  children: ReactNode;
}) {
  const fond = useFond();
  const miseEnPage = useMiseEnPage();
  if (miseEnPage === "barre") {
    return (
      <div
        className={cn(
          "flex h-dvh flex-col overflow-hidden",
          fond.coquille,
          fond.racine,
        )}
      >
        <BarreNavigation aTraiter={aTraiter} />
        <main className="mx-3 mb-3 min-h-0 flex-1 overflow-y-auto rounded-3xl bg-background">
          {children}
        </main>
      </div>
    );
  }
  return (
    // Hauteur de la fenêtre, sans défilement de page : seul le contenu de main défile (comme une app).
    <div
      className={cn("flex h-dvh overflow-hidden", fond.coquille, fond.racine)}
    >
      {miseEnPage === "rail" ? (
        <Rail aTraiter={aTraiter} />
      ) : (
        <MenuLateral aTraiter={aTraiter} />
      )}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <BarreHaut avecEssai={miseEnPage === "rail"} />
        <main
          className={cn(
            "mr-3 mb-3 min-h-0 flex-1 overflow-y-auto rounded-3xl bg-background",
            fond.cadre,
          )}
        >
          {children}
        </main>
      </div>
    </div>
  );
}

function MenuLateral({ aTraiter }: { aTraiter: number }) {
  const { etat } = useEtat();
  const persona = PERSONAS.find((p) => p.id === etat.persona)!;
  const pathname = usePathname();
  const lien = useLien();
  return (
    <nav
      aria-label="Navigation principale"
      className="flex h-full w-60 shrink-0 overflow-y-auto flex-col gap-6 px-3 py-4 text-sidebar-foreground max-lg:hidden"
    >
      <a
        href="#"
        className="px-3 pt-1 text-foreground"
        aria-label="Abby, accueil"
      >
        <Logo mascotte={false} size="small" alt="" />
      </a>
      <ul className="flex flex-col gap-1">
        {NAVIGATION.map(({ id, libelle, icone: Icone, chemin }) => {
          const actif =
            chemin !== null &&
            (chemin === RACINE
              ? pathname === RACINE
              : pathname.startsWith(chemin));
          return (
            <li key={id}>
              <Link
                href={chemin ? lien(chemin) : "#"}
                scroll={false}
                aria-current={actif ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-label-md transition-colors duration-fast",
                  "outline-none focus-visible:ring-[3px] focus-visible:ring-ring",
                  actif ? ENTREE.actif : ENTREE.survol,
                )}
              >
                <Icone aria-hidden className="icon-md" />
                <span className="flex-1">{libelle}</span>
                {id === "boite" && aTraiter > 0 && (
                  <Badge
                    variant="solid"
                    tone="neutral"
                    size="sm"
                    aria-label={`${aTraiter} à traiter`}
                  >
                    {String(aTraiter)}
                  </Badge>
                )}
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="mt-auto flex flex-col gap-1">
        {etat.formule === "essai" && <CarteEssai />}
        <a
          href="#"
          className="mt-3 flex items-center gap-3 rounded-lg px-3 py-2.5 text-label-md outline-none hover:bg-background/70 focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          <Settings aria-hidden className="icon-md" />
          Paramètres
        </a>
        <button
          type="button"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-left outline-none hover:bg-background/70 focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          <span
            aria-hidden
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sidebar-accent text-label-sm text-sidebar-accent-foreground"
          >
            RS
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-label-md text-foreground">
              {NOM_COMPLET}
            </span>
            <span className="truncate text-body-xs">{persona.entreprise}</span>
          </span>
          <ChevronsUpDown aria-hidden className="icon-sm" />
        </button>
      </div>
    </nav>
  );
}

/** Essai Business : jours restants en texte, la barre n'est qu'un appui. Absent en version gratuite (CA7). */
export function CarteEssai({ className }: { className?: string }) {
  return (
    <Card variant="outline" size="sm" className={className}>
      <CardHeader>
        <CardTitle
          as="h2"
          className="flex items-baseline justify-between gap-2 text-label-md"
        >
          Essai Business
          <span className="text-label-sm">{ESSAI.restants} jours restants</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="gap-2">
        <Progression
          valeur={ESSAI.total - ESSAI.restants}
          total={ESSAI.total}
          libelle={`Essai Business, jour ${ESSAI.total - ESSAI.restants} sur ${ESSAI.total}`}
          className="bg-muted"
        />
        <p>Tout est débloqué pendant l’essai, sans carte bancaire.</p>
      </CardContent>
      <CardFooter>
        <Button size="sm" variant="secondary" className="w-full">
          Choisir ma formule
        </Button>
      </CardFooter>
    </Card>
  );
}

function BarreHaut({ avecEssai = false }: { avecEssai?: boolean }) {
  const fond = useFond();
  return (
    <header className="flex items-center gap-3 py-3 pr-3 pl-3 lg:pl-0">
      <button
        type="button"
        className={cn(
          "flex h-10 w-full max-w-lg items-center gap-2 rounded-lg bg-background px-3 text-left text-body-sm text-muted-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring",
          fond.cadre,
        )}
      >
        <Search aria-hidden className="icon-sm" />
        <span className="flex-1 truncate">
          Rechercher une facture, une transaction, un document
        </span>
        <kbd className="rounded-md bg-muted px-1.5 py-0.5 text-body-xs">⌘K</kbd>
      </button>
      <div className="ml-auto flex items-center gap-2">
        {avecEssai && <PastilleEssai />}
        <IconButton
          variant="outline"
          size="md"
          aria-label="Demander à l’assistant"
          icon={<Sparkles />}
        />
      </div>
    </header>
  );
}

/** Entrée active d'une navigation, partagée par les trois concepts. */
function useActif() {
  const pathname = usePathname();
  return (chemin: string | null) =>
    chemin !== null &&
    (chemin === RACINE ? pathname === RACINE : pathname.startsWith(chemin));
}

/** Essai Business compact (rail, barre haute) : la carte quitte la sidebar, l'essai reste visible et mène aux formules. */
function PastilleEssai() {
  const { etat } = useEtat();
  if (etat.formule !== "essai") return null;
  return (
    <Button asChild variant="outline" size="sm">
      <a href="#">Essai Business · {ESSAI.restants} jours</a>
    </Button>
  );
}

/** Concept A · rail à libellés : 80 px, icône et libellé court, même grammaire que la barre d'onglets mobile. */
function Rail({ aTraiter }: { aTraiter: number }) {
  const lien = useLien();
  const estActif = useActif();
  return (
    <nav
      aria-label="Navigation principale"
      className="flex h-full w-20 shrink-0 flex-col items-center gap-4 py-4 text-sidebar-foreground max-lg:hidden"
    >
      <a href="#" className="pt-1 text-foreground" aria-label="Abby, accueil">
        <Logo mascotte={false} size="small" alt="" />
      </a>
      <ul className="flex w-full flex-col gap-1 px-2">
        {NAVIGATION.map(({ id, court, libelle, icone: Icone, chemin }) => {
          const actif = estActif(chemin);
          return (
            <li key={id}>
              <Link
                href={chemin ? lien(chemin) : "#"}
                scroll={false}
                aria-current={actif ? "page" : undefined}
                aria-label={libelle}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-lg py-2 text-body-xs transition-colors duration-fast",
                  "outline-none focus-visible:ring-[3px] focus-visible:ring-ring",
                  actif ? ENTREE.actif : ENTREE.survol,
                )}
              >
                <span className="relative">
                  <Icone aria-hidden className="icon-md" />
                  {id === "boite" && aTraiter > 0 && (
                    <span className="absolute -top-1.5 -right-3 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-body-xs leading-none text-primary-foreground">
                      {aTraiter}
                    </span>
                  )}
                </span>
                <span aria-hidden>{court}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="mt-auto flex flex-col items-center gap-2">
        <IconButton
          variant="ghost"
          size="md"
          aria-label="Paramètres"
          icon={<Settings />}
        />
        <button
          type="button"
          aria-label={`${NOM_COMPLET}, compte`}
          className="flex size-9 items-center justify-center rounded-full bg-sidebar-accent text-label-sm text-sidebar-accent-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          RS
        </button>
      </div>
    </nav>
  );
}

/** Concept C · barre haute : logo, navigation horizontale, recherche, essai et compte sur une ligne ; pas de sidebar. */
function BarreNavigation({ aTraiter }: { aTraiter: number }) {
  const lien = useLien();
  const estActif = useActif();
  return (
    <header className="flex items-center gap-4 px-4 py-3">
      <a
        href="#"
        className="shrink-0 text-foreground"
        aria-label="Abby, accueil"
      >
        <Logo mascotte={false} size="small" alt="" />
      </a>
      <nav aria-label="Navigation principale" className="min-w-0">
        <ul className="flex items-center gap-1">
          {NAVIGATION.map(({ id, libelle, court, chemin }) => {
            const actif = estActif(chemin);
            return (
              <li key={id}>
                <Link
                  href={chemin ? lien(chemin) : "#"}
                  scroll={false}
                  aria-current={actif ? "page" : undefined}
                  aria-label={libelle}
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-3 py-2 text-label-md whitespace-nowrap transition-colors duration-fast",
                    "outline-none focus-visible:ring-[3px] focus-visible:ring-ring",
                    actif
                      ? ENTREE.actif
                      : cn("text-sidebar-foreground", ENTREE.survol),
                  )}
                >
                  <span aria-hidden>{court}</span>
                  {id === "boite" && aTraiter > 0 && (
                    <Badge variant="solid" tone="neutral" size="sm">
                      {String(aTraiter)}
                    </Badge>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          className="flex h-10 w-56 items-center gap-2 rounded-lg bg-background px-3 text-left text-body-sm text-muted-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring max-xl:w-10 max-xl:justify-center max-xl:px-0"
          aria-label="Rechercher une facture, une transaction, un document"
        >
          <Search aria-hidden className="icon-sm shrink-0" />
          <span className="flex-1 truncate max-xl:hidden">Rechercher</span>
          <kbd className="rounded-md bg-muted px-1.5 py-0.5 text-body-xs max-xl:hidden">
            ⌘K
          </kbd>
        </button>
        <PastilleEssai />
        <IconButton
          variant="outline"
          size="md"
          aria-label="Demander à l’assistant"
          icon={<Sparkles />}
        />
        <button
          type="button"
          aria-label={`${NOM_COMPLET}, compte`}
          className="flex size-10 items-center justify-center rounded-full bg-sidebar-accent text-label-sm text-sidebar-accent-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          RS
        </button>
      </div>
    </header>
  );
}
