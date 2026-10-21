import type { ReactNode } from "react";
import { Section } from "@/components/docs/section";
import { Illustration } from "@/components/ui/illustration";
import type { IllustrationName } from "@/components/ui/illustration-art";
import { cn } from "@/lib/utils";

// Page temporaire du pilote « Illustrations en code » (21/10) : l'original (fichier SVG) et la version code côte à
// côte, en clair et en sombre, sur le fond de page et sur le panneau. À retirer une fois la migration décidée.

const SUJETS: { name: IllustrationName; file: string; color: "cyan" | "rose" | "creme"; label: string }[] = [
  { name: "picto/folder", file: "picto/folder-cyan", color: "cyan", label: "folder cyan" },
  { name: "picto/bell", file: "picto/bell-rose", color: "rose", label: "bell rose" },
  { name: "picto/folder", file: "picto/folder-creme", color: "creme", label: "folder crème" },
  { name: "mascotte/content", file: "mascotte/content-rose", color: "rose", label: "content rose" },
  { name: "mascotte/content", file: "mascotte/content-creme", color: "creme", label: "content crème" },
];

/** Panneau sombre : l'ancien (clair fixe) et les deux candidats ; beige-900 est la valeur retenue dans tokens.css. */
export const PANNEAUX = {
  ancien: "[--color-illustration:var(--beige-100)] [--color-illustration-foreground:var(--marine-800)]",
  canvas: "",
  card: "[--color-illustration:var(--night-700)] [--color-illustration-foreground:var(--grey-100)]",
} as const;

/** Dessin en sombre : trois directions, posées sur le panneau sombre. */
export const DIRECTIONS = {
  autocollant: "",
  attenue:
    "[--color-illustration-cyan:var(--cyan-500)] [--color-illustration-rose:var(--bubblegum-300)] [--color-illustration-creme:var(--beige-300)] [--color-illustration-fluo:var(--fluo-600)] [--color-illustration-light:var(--grey-200)]",
  "trait-clair": "[--color-illustration-line:var(--grey-100)]",
} as const;

function Rangee({ fond, className, original = true }: { fond: string; className?: string; original?: boolean }) {
  return (
    <div className={cn("flex flex-col gap-2 rounded-2xl p-4", className)}>
      <p className="text-label-sm">{fond}</p>
      <div className="flex flex-wrap items-end gap-6">
        {SUJETS.map((sujet) => (
          <div key={sujet.label} className="flex flex-col items-center gap-1">
            <div className="flex items-end gap-2">
              {original && (
                // eslint-disable-next-line @next/next/no-img-element -- l'original, pour comparer
                <img src={`/illustrations/${sujet.file}.svg`} height={96} alt="" className="h-24 w-auto" />
              )}
              <Illustration name={sujet.name} color={sujet.color} height={96} />
            </div>
            <span className="text-body-xs">
              {sujet.label}
              {original && " · original, code"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Cadre({ id, dark, className, children }: { id: string; dark?: boolean; className?: string; children: ReactNode }) {
  return (
    <div
      data-capture={id}
      className={cn("flex flex-col gap-3 rounded-3xl bg-background p-4 text-foreground", dark && "dark", className)}
    >
      {children}
    </div>
  );
}

export function Comparaison() {
  return (
    <>
      <Section
        title="Original et code"
        description="À gauche de chaque paire, le fichier SVG actuel ; à droite, le même dessin en code, ses couleurs lues dans les rôles illustration-*."
      >
        <Cadre id="clair">
          <Rangee fond="Clair · fond de page" />
          <Rangee fond="Clair · panneau" className="bg-illustration text-illustration-foreground" />
        </Cadre>
        <Cadre id="sombre" dark>
          <Rangee fond="Sombre · fond de page" />
          <Rangee
            fond="Sombre · ancien panneau (restait clair)"
            className={cn("bg-illustration text-illustration-foreground", PANNEAUX.ancien)}
          />
          <Rangee
            fond="Sombre · panneau beige-900 (comme canvas)"
            className={cn("bg-illustration text-illustration-foreground", PANNEAUX.canvas)}
          />
          <Rangee
            fond="Sombre · panneau night-700 (comme card)"
            className={cn("bg-illustration text-illustration-foreground", PANNEAUX.card)}
          />
        </Cadre>
      </Section>

      <Section
        title="Le dessin en sombre"
        description="Trois directions, en code seulement, sur le panneau sombre beige-900."
      >
        <Cadre id="directions" dark>
          <Rangee
            fond="1 · Autocollant : couleurs identiques au clair, le halo détache le trait noir du fond"
            original={false}
            className={cn("bg-illustration text-illustration-foreground", PANNEAUX.canvas, DIRECTIONS.autocollant)}
          />
          <Rangee
            fond="2 · Atténué : aplats un cran plus sombres, blancs cassés"
            original={false}
            className={cn("bg-illustration text-illustration-foreground", PANNEAUX.canvas, DIRECTIONS.attenue)}
          />
          <Rangee
            fond="3 · Trait clair : le contour passe en clair, yeux et bouche restent noirs"
            original={false}
            className={cn("bg-illustration text-illustration-foreground", PANNEAUX.canvas, DIRECTIONS["trait-clair"])}
          />
        </Cadre>
      </Section>
    </>
  );
}
