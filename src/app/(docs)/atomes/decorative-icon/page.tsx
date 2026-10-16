import { CreditCard, Info, Receipt, Sparkles, TriangleAlert } from "lucide-react";
import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { DecorativeIcon } from "@/components/ui/decorative-icon";

const USAGE = [
  ["Utiliser pour", "En tête d'une ligne Item, d'une carte, d'un état vide ou d'une alerte forte."],
  ["Ne pas utiliser pour", "Une action → Icon Button. Un statut → Badge."],
  ["Fond gris", "Sur un fond gris (Item Muted, Card Soft Neutral), tone Primary seulement : les pastilles Neutral et Highlight s'y perdent."],
  ["Rose", "Highlight porte la marque (nouveauté, offre), jamais une information seule."],
];

const A11Y = [
  ["Lecture", "La pastille est cachée aux lecteurs d'écran (logiciels qui lisent la page à voix haute) : elle illustre, c'est le texte à côté qui porte le sens."],
  ["Clavier", "On ne peut pas l'atteindre avec la touche Tab : elle ne se clique pas."],
  ["Couleur", "Le sens ne repose jamais sur la seule couleur de la pastille : le titre ou le texte voisin le dit aussi."],
];

const PROPS = [
  ["icon", "Une icône lucide-react"],
  ["tone", "neutral (défaut) · primary · destructive · highlight"],
  ["size", "sm (32) · md (40, défaut) · lg (48) · xl (56)"],
  ["roundness", "default (coins arrondis) · round (rond)"],
];

const TONES = ["neutral", "primary", "destructive", "highlight"] as const;
const SIZES = ["sm", "md", "lg", "xl"] as const;

export default function DecorativeIconPage() {
  return (
    <ComponentDoc
      group="Atomes"
      title="Decorative Icon"
      intro="Icône posée sur une pastille de couleur, décorative : elle illustre, elle ne se clique pas."
      usage={USAGE}
      variants={{
        description: "4 tones, chacune avec son icône assortie.",
        children: (
          <Preview
            code={`<DecorativeIcon icon={<Receipt />} />
<DecorativeIcon tone="primary" icon={<CreditCard />} />
<DecorativeIcon tone="destructive" icon={<TriangleAlert />} />
<DecorativeIcon tone="highlight" icon={<Sparkles />} />`}
          >
            <DecorativeIcon icon={<Receipt />} />
            <DecorativeIcon tone="primary" icon={<CreditCard />} />
            <DecorativeIcon tone="destructive" icon={<TriangleAlert />} />
            <DecorativeIcon tone="highlight" icon={<Sparkles />} />
          </Preview>
        ),
      }}
      sizes={{
        description: "32 · 40 · 48 · 56 px ; icône de 20 px (sm, md) ou 24 px (lg, xl). Deux formes : coins arrondis ou rond.",
        children: (
          <Preview code={`<DecorativeIcon size="xl" roundness="round" icon={<Info />} />`}>
            <div className="flex flex-col gap-4">
              {(["default", "round"] as const).map((roundness) => (
                <div key={roundness} className="flex flex-wrap items-end gap-4">
                  {SIZES.map((size) => (
                    <div key={size} className="flex flex-col items-center gap-2">
                      <DecorativeIcon size={size} roundness={roundness} icon={<Info />} />
                      <span className="text-body-xs text-muted-foreground">
                        {size} · {roundness}
                      </span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </Preview>
        ),
      }}
      extras={[
        {
          title: "Toutes les combinaisons",
          children: (
            <Preview>
              <div className="flex flex-col gap-3">
                {TONES.map((tone) => (
                  <div key={tone} className="flex items-center gap-3">
                    {SIZES.map((size) => (
                      <DecorativeIcon key={size} tone={tone} size={size} icon={<Info />} />
                    ))}
                    {SIZES.map((size) => (
                      <DecorativeIcon key={`r-${size}`} tone={tone} size={size} roundness="round" icon={<Info />} />
                    ))}
                    <span className="text-body-xs text-muted-foreground">{tone}</span>
                  </div>
                ))}
              </div>
            </Preview>
          ),
        },
        {
          title: "En contexte",
          description: "En tête d'une ligne : la pastille illustre, le texte informe.",
          children: (
            <Preview>
              <div className="flex w-full max-w-md items-center gap-3 rounded-2xl border border-border p-4">
                <DecorativeIcon tone="primary" icon={<Receipt />} />
                <div className="flex flex-col">
                  <span className="text-label-md">Facture F-2026-042</span>
                  <span className="text-body-sm text-muted-foreground">Envoyée le 12 octobre · 1 250,00 €</span>
                </div>
              </div>
            </Preview>
          ),
        },
      ]}
      doDont={[
        { do: "Une icône qui illustre le sujet de la ligne (facture, carte, alerte).", dont: "Une pastille cliquable : pour une action, Icon Button." },
        { do: "Primary sur un fond gris.", dont: "Neutral ou Highlight sur un fond gris : la pastille disparaît." },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
