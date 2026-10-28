"use client";

import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Mascotte, type MascotteExpression } from "@/components/ui/mascotte";
import { Picto, type PictoColor, type PictoName } from "@/components/ui/picto";
import { cn } from "@/lib/utils";
import { useMarque } from "../_lib/mise-en-page";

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

/** Direction centrée : en-tête de page, contenu à gauche, picto ou mascotte à droite selon le niveau de marque. */
export function EnTeteMarque({
  children,
  picto,
  couleur,
  expression = "content",
}: {
  children: ReactNode;
  picto: PictoName;
  couleur: PictoColor;
  expression?: MascotteExpression;
}) {
  const marque = useMarque();
  return (
    <header className="flex items-center justify-between gap-6">
      <div className="flex min-w-0 flex-col gap-5">{children}</div>
      {marque === "picto" && (
        <Picto
          name={picto}
          color={couleur}
          size="lg"
          className="max-md:hidden"
        />
      )}
      {marque === "mascotte" && (
        <Mascotte
          expression={expression}
          color="rose"
          size="lg"
          className="max-md:hidden"
        />
      )}
    </header>
  );
}

/** Classe d'un grand titre ou d'un solde : Playfair italique dès le niveau « typo », Averta sinon. */
export function useClasseTitre(taille: "titre" | "solde" = "titre") {
  const marque = useMarque();
  if (marque === "sobre") return "text-heading-lg";
  return taille === "solde"
    ? "font-brand text-brand-lg font-bold italic"
    : "font-brand text-brand-lg italic";
}
