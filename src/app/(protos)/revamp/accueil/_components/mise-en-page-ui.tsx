"use client";

import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/lib/utils";

// Direction centrée en fonds gris du DS (choix du 28/10) ; filtre choisi en marine plein, comme l'onboarding.
// Pièces communes aux deux directions de mise en page (cadre=dense, cadre=centre). Locales au proto : à porter dans le
// DS (audit) selon la direction retenue.

/** Direction dense (Linear) : barre d'outils fine en tête d'un volet, titre court à gauche, outils à droite. */
export function BarreOutils({
  children,
  outils,
}: {
  children: ReactNode;
  outils?: ReactNode;
}) {
  return (
    <div className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-4">
      <div className="flex min-w-0 flex-1 items-center gap-2">{children}</div>
      {outils && (
        <div className="flex shrink-0 items-center gap-1">{outils}</div>
      )}
    </div>
  );
}

/** Direction dense : pastilles de filtre petites, comme les vues de Linear (« Assigned », « Created »). */
export function Pastilles<T extends string | null>({
  libelle,
  options,
  valeur,
  onChoisir,
}: {
  libelle: string;
  options: { valeur: T; libelle: string }[];
  valeur: T;
  onChoisir: (valeur: T) => void;
}) {
  return (
    <div role="group" aria-label={libelle} className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <Button
          key={o.libelle}
          size="sm"
          variant={o.valeur === valeur ? "primary" : "outline"}
          aria-pressed={o.valeur === valeur}
          className="rounded-full"
          onClick={() => onChoisir(o.valeur)}
        >
          {o.libelle}
        </Button>
      ))}
    </div>
  );
}

/** Direction dense : bandeau gris d'un groupe de lignes, libellé et compte. */
export function BandeauGroupe({
  titre,
  nombre,
}: {
  titre: string;
  nombre?: number;
}) {
  return (
    <h3 className="flex h-9 items-center gap-2 bg-surface-subtle px-4 text-label-sm">
      {titre}
      {nombre !== undefined && (
        <span className="text-muted-foreground tabular-nums">{nombre}</span>
      )}
    </h3>
  );
}

/** Direction centrée (Wise) : retour rond en haut à gauche du conteneur. */
export function RetourRond({
  libelle,
  onRetour,
}: {
  libelle: string;
  onRetour: () => void;
}) {
  return (
    <IconButton
      variant="secondary"
      size="lg"
      aria-label={libelle}
      icon={<ArrowLeft />}
      className="rounded-full"
      onClick={onRetour}
    />
  );
}

/** Direction centrée : pastille d'icône ronde de 48 px en tête de ligne. */
export function IconeRonde({
  children,
  ton = "neutre",
}: {
  children: ReactNode;
  ton?: "neutre" | "accent";
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-12 shrink-0 items-center justify-center rounded-full [&_svg]:icon-md",
        ton === "accent"
          ? "bg-highlight-soft text-highlight-soft-foreground"
          : "bg-muted text-foreground",
      )}
    >
      {children}
    </span>
  );
}

/** Direction centrée : titre de groupe sur un filet, comme les dates de Wise. */
export function TitreFilet({ children }: { children: ReactNode }) {
  return (
    <h3 className="border-b border-border pb-2 text-label-md text-muted-foreground">
      {children}
    </h3>
  );
}

/** Onglets soulignés (Comptes, Boîte). Le DS n'a pas de Tabs : local, noté dans audit-ds.md (point 2). */
export function Onglets({
  libelle,
  onglets,
  actif,
  onChoisir,
}: {
  libelle: string;
  onglets: { id: string; libelle: string; nombre?: number }[];
  actif: string;
  onChoisir: (id: string) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label={libelle}
      className="flex gap-1 border-b border-border"
    >
      {onglets.map((o) => (
        <button
          key={o.id}
          type="button"
          role="tab"
          aria-selected={o.id === actif}
          onClick={() => onChoisir(o.id)}
          className={cn(
            "-mb-px flex items-center gap-1.5 border-b-2 px-3 pb-2.5 pt-1 text-label-md outline-none transition-colors duration-fast focus-visible:ring-[3px] focus-visible:ring-ring",
            o.id === actif
              ? "border-foreground text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          {o.libelle}
          {o.nombre !== undefined && o.nombre > 0 && (
            <span className="text-body-xs text-muted-foreground tabular-nums">
              {o.nombre}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
