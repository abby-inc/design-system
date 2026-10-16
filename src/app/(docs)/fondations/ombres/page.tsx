import { DocTable } from "@/components/docs/doc-table";
import { FoundationDoc } from "@/components/docs/doc-page";
import { Section } from "@/components/docs/section";
import { cn } from "@/lib/utils";

const RULES = [
  ["Toujours un style", "Une ombre se pose avec une classe shadow-* ; jamais une ombre réglée à la main (shadow-[…])."],
  ["Élévation", "Plus l'élément est au-dessus de la page, plus l'ombre est grande : liste ancrée (md) → fenêtre et feuille (lg). Les contrôles (Button, Icon Button, Textarea, Field) n'ont pas d'ombre."],
  ["Pas d'ombre pour séparer", "Une carte posée dans la page se sépare par sa bordure ou son fond, pas par une ombre."],
  ["Focus", "Le focus n'est pas une ombre : un halo gris de 3 px (ring, grey-400 à 50 %), collé au composant, et la bordure des champs et boutons à contour passe en gris plus foncé (focus-border), comme shadcn ; Checkbox et Radio gardent leur bordure de repos, le halo suffit. Contraste du halo de 1,5:1 en clair et 2,8:1 en sombre : sous le seuil de 3:1 recommandé pour l'accessibilité, c'est un choix assumé pour un rendu plus discret. En rouge pour une action qui détruit ou un champ en erreur. Toujours via les classes de focus.ts, jamais réglé à la main."],
];

const USAGES = [
  ["shadow-md", "Dropdown Menu (liste ancrée)"],
  ["shadow-lg", "Dialog, Sheet (fenêtres et feuilles)"],
  ["ring · ring-destructive (halo de 3 px)", "Tous les états focus : Button, Icon Button, Social Button, Checkbox, Radio, Input, Select, Multi Combobox, Textarea, Input OTP, Input Phone, Item, Slider"],
  ["shadow-2xs · xs · sm · xl · 2xl", "Non utilisés aujourd'hui ; gardés pour l'échelle"],
];

const SCALE = [
  { className: "shadow-2xs", spec: "0 1 0 · 5 %" },
  { className: "shadow-xs", spec: "0 1 2 · 5 %" },
  { className: "shadow-sm", spec: "0 1 3 + 0 1 2 −1 · 10 %" },
  { className: "shadow-md", spec: "0 4 6 −1 + 0 2 4 −2 · 10 %" },
  { className: "shadow-lg", spec: "0 10 15 −3 + 0 4 6 −4 · 10 %" },
  { className: "shadow-xl", spec: "0 20 25 −5 + 0 8 10 −6 · 10 %" },
  { className: "shadow-2xl", spec: "0 25 50 −12 · 25 %" },
];

export default function ShadowsPage() {
  return (
    <FoundationDoc
      title="Ombres"
      intro={
        <>
          Sept styles d&apos;ombre, de 2xs à 2xl : plus un élément flotte au-dessus de la page, plus son ombre est grande.
          Source : Figma « Design System - Rebranding ».
        </>
      }
      rules={RULES}
    >
      <Section title="Échelle" description="Décalage x y, flou, étalement en pixels · opacité du noir.">
        <div className="grid grid-cols-2 gap-8 rounded-2xl bg-surface-subtle p-8 sm:grid-cols-4 lg:grid-cols-7">
          {SCALE.map((item) => (
            <div key={item.className} className="flex flex-col gap-3">
              <div className={cn("h-20 rounded-2xl bg-card", item.className)} />
              <div className="flex flex-col">
                <code className="font-mono text-label-sm">{item.className}</code>
                <span className="text-body-xs text-muted-foreground">{item.spec}</span>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Focus" description="Halo gris de 3 px, collé au composant (pas d'écart), et bordure grise plus foncée ; en rouge pour une erreur.">
        <div className="flex flex-wrap gap-8 rounded-2xl border border-border p-8">
          <div className="flex flex-col gap-3">
            <div className="h-10 w-32 rounded-md bg-card inset-ring inset-ring-focus-border ring-[3px] ring-ring" />
            <code className="font-mono text-label-sm">focus</code>
          </div>
          <div className="flex flex-col gap-3">
            <div className="h-10 w-32 rounded-md bg-card inset-ring inset-ring-destructive ring-[3px] ring-ring-destructive" />
            <code className="font-mono text-label-sm">focus destructive</code>
          </div>
        </div>
      </Section>

      <Section title="Usages">
        <DocTable head={["Style", "Composants"]} rows={USAGES} />
      </Section>
    </FoundationDoc>
  );
}
