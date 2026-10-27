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
import { useFond, useRose, type OptionRose } from "../_lib/style-ui";
import "./fond.css";
import { Progression } from "./progression";

// Coquille web (D9, D14) : menu latéral qui suit le parcours, barre du haut avec recherche et assistant.
// Le DS n'a ni menu latéral ni barre de recherche globale : composants locaux, notés dans audit-ds.md.

// « Boîte de réception » remplace « Activité » (D3 du sujet boite-documents-comptes). chemin null : pas encore conçue.
export const NAVIGATION = [
  { id: "accueil", libelle: "Accueil", icone: House, chemin: RACINE },
  {
    id: "boite",
    libelle: "Boîte de réception",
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
  {
    id: "documents",
    libelle: "Documents",
    icone: Folder,
    chemin: `${RACINE}/documents`,
  },
  { id: "analyses", libelle: "Analyses", icone: ChartColumn, chemin: null },
] as const;

// Rose de la sidebar (choix A du 27/10) sur la coquille sable : options de contraste en comparaison (useRose).
// actif : entrée active ; survol ; icone : icône active ; compteur : variante du Badge ; carte et bouton : essai.
const ROSE: Record<
  OptionRose,
  {
    actif: string;
    survol: string;
    icone?: string;
    compteur: "soft" | "outline" | "solid";
    carte: "rose" | "rose-soutenu" | "blanche";
    carteLiseré?: boolean;
    bouton: "secondary" | "outline";
  }
> = {
  "0": {
    actif: "bg-highlight-subtle text-highlight-soft-foreground",
    survol: "hover:bg-highlight-subtle/60 hover:text-foreground",
    compteur: "soft",
    carte: "rose",
    bouton: "secondary",
  },
  a: {
    actif: "bg-highlight-soft text-highlight-soft-foreground",
    survol: "hover:bg-highlight-subtle hover:text-foreground",
    compteur: "outline",
    carte: "rose-soutenu",
    bouton: "outline",
  },
  b: {
    actif: "bg-background text-highlight-soft-foreground shadow-xs",
    survol: "hover:bg-background/70 hover:text-foreground",
    icone: "text-highlight-text",
    compteur: "soft",
    carte: "blanche",
    bouton: "secondary",
  },
  d: {
    actif: "bg-background text-foreground shadow-xs",
    survol: "hover:bg-background/70 hover:text-foreground",
    compteur: "solid",
    carte: "blanche",
    bouton: "secondary",
  },
  c: {
    actif: "bg-highlight-subtle text-highlight-soft-foreground inset-ring inset-ring-highlight-border",
    survol: "hover:bg-highlight-subtle/60 hover:text-foreground",
    compteur: "outline",
    carte: "rose",
    carteLiseré: true,
    bouton: "outline",
  },
};

export function CoquilleWeb({
  aTraiter,
  children,
}: {
  aTraiter: number;
  children: ReactNode;
}) {
  const fond = useFond();
  return (
    // Hauteur de la fenêtre, sans défilement de page : seul le contenu de main défile (comme une app).
    <div className={cn("flex h-dvh overflow-hidden", fond.coquille, fond.racine)}>
      <MenuLateral aTraiter={aTraiter} />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <BarreHaut />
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
  const rose = useRose();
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
                  actif ? ROSE[rose].actif : ROSE[rose].survol,
                )}
              >
                <Icone aria-hidden className={cn("icon-md", actif && ROSE[rose].icone)} />
                <span className="flex-1">{libelle}</span>
                {id === "boite" && aTraiter > 0 && (
                  <Badge
                    {...(ROSE[rose].compteur === "outline"
                      ? { variant: "outline" as const }
                      : ROSE[rose].compteur === "solid"
                        ? { variant: "solid" as const, tone: "neutral" as const }
                        : { variant: "soft" as const, tone: "highlight" as const })}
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
          className="mt-3 flex items-center gap-3 rounded-lg px-3 py-2.5 text-label-md outline-none hover:bg-highlight-subtle/60 focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          <Settings aria-hidden className="icon-md" />
          Paramètres
        </a>
        <button
          type="button"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-left outline-none hover:bg-highlight-subtle/60 focus-visible:ring-[3px] focus-visible:ring-ring"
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
  const option = ROSE[useRose()];
  const carte =
    option.carte === "blanche"
      ? ({ variant: "outline", tone: "neutral" } as const)
      : option.carte === "rose-soutenu"
        ? ({ variant: "solid", tone: "highlight" } as const)
        : ({ variant: "soft", tone: "highlight" } as const);
  return (
    <Card {...carte} size="sm" className={cn(option.carteLiseré && "inset-ring inset-ring-highlight-border", className)}>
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
          className={option.carte === "blanche" ? "bg-muted" : undefined}
        />
        <p>Tout est débloqué pendant l’essai, sans carte bancaire.</p>
      </CardContent>
      <CardFooter>
        <Button size="sm" variant={option.bouton} className="w-full">
          Choisir ma formule
        </Button>
      </CardFooter>
    </Card>
  );
}

function BarreHaut() {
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
