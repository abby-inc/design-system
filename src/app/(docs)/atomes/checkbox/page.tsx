import type { ReactNode } from "react";
import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { Checkbox } from "@/components/ui/checkbox";
import { CheckboxOption } from "@/components/ui/checkbox-option";
import { IndeterminateDemo } from "./demo";

const USAGE = [
  ["Utiliser pour", "Des options indépendantes, ou une acceptation (CGU)."],
  ["Ne pas utiliser pour", "Un choix exclusif → Radio ; un réglage à effet immédiat → Switch."],
];

const A11Y = [
  ["Clavier", "La touche Espace coche ou décoche la case."],
  ["Libellé", "Le texte à côté de la case est cliquable lui aussi : cliquer dessus coche la case. Utiliser Checkbox Option, qui relie les deux."],
  [
    "Zone de clic",
    "Seule, la case fait 16 px mais réagit sur 24 px autour d'elle (zone invisible, rien ne bouge à l'écran). Garder au moins 8 px entre deux cases. Dans une ligne (Item, Field, Option), toute la ligne est cliquable.",
  ],
  ["Erreur", "Une case en erreur est annoncée comme telle aux lecteurs d'écran (logiciels qui lisent la page à voix haute) ; afficher aussi un message qui dit quoi faire."],
  ["Contraste", "La bordure de la case vide reste visible : contraste d'au moins 3 pour 1 avec le fond."],
];

const PROPS = [
  ["checked · defaultChecked", "Cochée ou non (comme une case HTML)"],
  ["indeterminate", "Tiret : une partie seulement des sous-options est cochée"],
  ["invalid", "Case en erreur : bordure rouge et halo rouge"],
  ["disabled", "Désactivée : 50 %"],
  ["CheckboxOption · layout", "inline (défaut, largeur au contenu) · block (toute la largeur)"],
  ["CheckboxOption · weight", "medium (défaut, label-md) · normal (body-sm)"],
];

function State({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex w-28 flex-col items-start gap-2">
      {children}
      <span className="text-body-xs text-muted-foreground">{label}</span>
    </div>
  );
}

export default function CheckboxPage() {
  return (
    <ComponentDoc
      group="Atomes"
      title="Checkbox"
      intro="Activer une option, ou en choisir plusieurs. Case de 16 px, cochée en primary."
      usage={USAGE}
      extras={[
        {
          title: "Checkbox Option",
          description: "Case + libellé cliquable. Seule pour un consentement, ou dans le ⮑ Options d'un Field.",
          children: (
            <Preview
              code={`<CheckboxOption>Recevoir les actualités</CheckboxOption>
<CheckboxOption weight="normal">Recevoir les actualités</CheckboxOption>
<CheckboxOption layout="block" invalid>J'accepte les CGU</CheckboxOption>`}
              className="flex-col items-start gap-3"
            >
              <CheckboxOption>Recevoir les actualités</CheckboxOption>
              <CheckboxOption weight="normal">Recevoir les actualités</CheckboxOption>
              <CheckboxOption disabled defaultChecked>
                Option désactivée
              </CheckboxOption>
              <CheckboxOption layout="block" invalid>
                J&apos;accepte les conditions générales
              </CheckboxOption>
            </Preview>
          ),
        },
      ]}
      states={{
        description:
          "Survolez et passez au clavier (Tab) pour voir le survol et le focus (halo gris). Indeterminate : la case parente quand une partie seulement des sous-options est cochée ; un clic coche tout.",
        children: (
          <>
            <Preview
              code={`<Checkbox aria-label="…" />
<Checkbox defaultChecked aria-label="…" />
<Checkbox indeterminate aria-label="…" />
<Checkbox disabled aria-label="…" />
<Checkbox invalid aria-label="…" />`}
              className="gap-6"
            >
              <State label="Default">
                <Checkbox aria-label="Default" />
              </State>
              <State label="Cochée">
                <Checkbox defaultChecked aria-label="Cochée" />
              </State>
              <State label="Indeterminate">
                <Checkbox indeterminate aria-label="Indeterminate" />
              </State>
              <State label="Disabled">
                <Checkbox disabled aria-label="Disabled" />
              </State>
              <State label="Disabled · cochée">
                <Checkbox disabled defaultChecked aria-label="Disabled cochée" />
              </State>
              <State label="Invalide">
                <Checkbox invalid aria-label="Invalide" />
              </State>
              <State label="Invalide · cochée">
                <Checkbox invalid defaultChecked aria-label="Invalide cochée" />
              </State>
            </Preview>
            <Preview>
              <IndeterminateDemo />
            </Preview>
          </>
        ),
      }}
      content="Libellé à la forme affirmative (« Recevoir les actualités »), jamais une double négation."
      doDont={[
        {
          do: "Acceptation des CGU : une case, décochée par défaut.",
          dont: "Une case pré-cochée pour un consentement.",
        },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
