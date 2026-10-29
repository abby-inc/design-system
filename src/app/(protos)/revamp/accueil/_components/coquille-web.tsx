"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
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
import { useHaut } from "../_lib/mise-en-page";
import { RACINE, useLien } from "../_lib/lien";
import { useFond } from "../_lib/style-ui";
import "./fond.css";
import { BoutonIA } from "./ia";
import { Progression } from "./progression";

// Coquille web (D9, D14) : menu latéral qui suit le parcours, barre du haut avec recherche et assistant.
// Le DS n'a ni menu latéral ni barre de recherche globale : composants locaux, notés dans audit-ds.md.

// « Boîte de réception » remplace « Activité » (D3 du sujet boite-documents-comptes). chemin null : pas encore conçue.
export const NAVIGATION = [
  {
    id: "accueil",
    libelle: "Accueil",
    icone: House,
    chemin: RACINE,
  },
  {
    id: "boite",
    libelle: "Boîte de réception",
    icone: Inbox,
    chemin: `${RACINE}/boite`,
  },
  {
    id: "facturation",
    libelle: "Facturation",
    icone: FileText,
    chemin: null,
  },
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
  {
    id: "analyses",
    libelle: "Analyses",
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
  const { barreLaterale, barreFine } = useHaut();
  // Gris des surfaces à comparer (fond.css) : greige par défaut, sable, ou froid (valeurs du DS).
  const gris = useSearchParams().get("gris") ?? "greige";
  return (
    // Hauteur de la fenêtre, sans défilement de page : seul le contenu de main défile (comme une app).
    <div
      className={cn("flex h-dvh overflow-hidden", fond.coquille, fond.racine)}
      data-gris={gris}
    >
      <MenuLateral aTraiter={aTraiter} />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {barreLaterale ? null : <BarreHaut fine={barreFine} />}
        <main
          className={cn(
            barreLaterale && "mt-3 max-lg:ml-3",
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
  const { barreLaterale } = useHaut();
  return (
    <nav
      aria-label="Navigation principale"
      className="flex h-full w-60 shrink-0 overflow-y-auto flex-col gap-6 px-3 py-4 text-sidebar-foreground max-lg:hidden"
    >
      {barreLaterale ? (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between pl-3">
            <a href="#" className="text-foreground" aria-label="Abby, accueil">
              <Logo mascotte={false} size="small" alt="" />
            </a>
            {/* L'assistant à sa couleur et à son survol (BoutonIA, ia.tsx). */}
            <BoutonIA aria-label="Demander à l’assistant" />
          </div>
          <Recherche taille="compacte" />
        </div>
      ) : (
        <a
          href="#"
          className="px-3 pt-1 text-foreground"
          aria-label="Abby, accueil"
        >
          <Logo mascotte={false} size="small" alt="" />
        </a>
      )}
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

function BarreHaut({ fine = false }: { fine?: boolean }) {
  return (
    <header
      className={cn(
        "flex items-center gap-3 pr-3 pl-3 lg:pl-0",
        // Fine : centrée sur le logo de la sidebar (milieu à 30 px), 8 px de moins que la barre d'origine.
        fine ? "pt-3.5 pb-2" : "py-3",
      )}
    >
      <Recherche taille={fine ? "fine" : "large"} />
      <div className="ml-auto flex items-center gap-2">
        {fine ? (
          <BoutonIA aria-label="Demander à l’assistant" />
        ) : (
          <IconButton
            variant="outline"
            size="md"
            aria-label="Demander à l’assistant"
            icon={<Sparkles />}
          />
        )}
      </div>
    </header>
  );
}

/** Champ de recherche globale (⌘K). large : barre du haut d'origine ; fine : barre du haut affinée ; compacte :
 * dans la sidebar, libellé court. */
function Recherche({
  taille = "large",
}: {
  taille?: "large" | "fine" | "compacte";
}) {
  const fond = useFond();
  return (
    <button
      type="button"
      className={cn(
        "flex w-full items-center gap-2 rounded-lg bg-background text-left text-muted-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring",
        taille === "large" && "h-10 max-w-lg px-3 text-body-sm",
        taille === "fine" && "h-8 max-w-md px-3 text-body-xs",
        taille === "compacte" && "h-8 px-2.5 text-body-xs shadow-xs",
        fond.cadre,
      )}
    >
      <Search aria-hidden className="icon-sm" />
      <span className="flex-1 truncate">
        {taille === "compacte"
          ? "Rechercher"
          : "Rechercher une facture, une transaction, un document"}
      </span>
      <kbd
        className={cn(
          "rounded-md bg-muted px-1.5 text-body-xs",
          taille === "large" ? "py-0.5" : "py-0",
        )}
      >
        ⌘K
      </kbd>
    </button>
  );
}
