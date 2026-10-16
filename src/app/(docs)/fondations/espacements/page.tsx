import { FoundationDoc } from "@/components/docs/doc-page";
import { Section } from "@/components/docs/section";
import { cn } from "@/lib/utils";

const RULES = [
  ["Toujours une variable", "Marges, écarts et rayons passent par une classe du thème (p-4, gap-6, rounded-md) ; jamais de valeur en dur (p-[16px])."],
  ["Échelle de 4", "Les pas 1 à 36 valent n × 4 px. Les demi-pas 0,5 · 1,5 · 2,5 · 3,5 ne servent qu'à l'intérieur des petits composants."],
  ["Rythme des écrans", "24 entre les blocs d'un écran ; marges latérales 16 sur mobile, 24 dans une carte."],
  ["Coins concentriques", "Rayon intérieur = rayon extérieur − marge. Liste rounded-2xl (16) avec marge 8 → lignes rounded-md (8)."],
  ["Rayons par taille", "Petits contrôles (xs, sm) rounded-md ; contrôles md et lg, cartes rounded-2xl ; feuilles et fenêtres rounded-3xl ; pilules et pastilles rounded-full."],
  ["Bordures", "border (1 px) partout (contour, sélection) ; border-0 pour retirer un côté. Un état ne change jamais la taille : la bordure est intérieure."],
];

const SPACING = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 8, 10, 12, 16, 20, 24, 28, 32, 36];

const RADII = [
  { name: "none", px: 0 },
  { name: "2xs", px: 2 },
  { name: "xs", px: 4 },
  { name: "sm", px: 6 },
  { name: "md", px: 8 },
  { name: "lg", px: 12 },
  { name: "2xl", px: 16 },
  { name: "3xl", px: 24 },
  { name: "full", px: 999 },
];

const BORDERS = [
  { name: "border-0", className: "border-0", label: "0 px" },
  { name: "border", className: "border border-border", label: "1 px" },
];

const label = (step: number) => String(step).replace(".", ",");

export default function SpacingPage() {
  return (
    <FoundationDoc
      title="Espacements et rayons"
      intro={
        <>
          Une échelle de 4 px pour les marges et les écarts, des rayons concentriques, des bordures de 1 px. Source :
          Figma « Design System - Rebranding ».
        </>
      }
      rules={RULES}
    >
      <Section
        title="Espacement"
        description="--spacing vaut 4 px : p-4, gap-4, m-4… = 16 px. Ces pas seulement, même si Tailwind accepte les autres."
      >
        <div className="flex flex-col gap-2">
          {SPACING.map((step) => (
            <div key={step} className="flex items-center gap-4">
              <code className="w-12 shrink-0 font-mono text-label-sm">{label(step)}</code>
              <span className="h-4 shrink-0 bg-highlight" style={{ width: `calc(var(--spacing) * ${step})` }} />
              <span className="text-body-xs text-muted-foreground">{step * 4} px</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Rayons" description="Pas de rounded-xl : l'échelle saute de lg (12) à 2xl (16).">
        <div className="grid grid-cols-3 gap-6 sm:grid-cols-5 lg:grid-cols-9">
          {RADII.map((radius) => (
            <div key={radius.name} className="flex flex-col gap-2">
              <div
                className="aspect-square border border-border bg-muted"
                style={{ borderRadius: `var(--radius-${radius.name})` }}
              />
              <code className="font-mono text-label-sm">rounded-{radius.name}</code>
              <span className="text-body-xs text-muted-foreground">{radius.px} px</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Bordures">
        <div className="grid gap-6 sm:grid-cols-2">
          {BORDERS.map((border) => (
            <div key={border.name} className="flex flex-col gap-2">
              <div className={cn("h-16 rounded-2xl", border.className)} />
              <code className="font-mono text-label-sm">{border.name}</code>
              <span className="text-body-xs text-muted-foreground">{border.label}</span>
            </div>
          ))}
        </div>
      </Section>
    </FoundationDoc>
  );
}
