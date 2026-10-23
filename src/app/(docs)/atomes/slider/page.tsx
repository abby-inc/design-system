import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { Slider } from "@/components/ui/slider";
import { SliderRange, SliderWithValue } from "./demo";

const USAGE = [
  ["Régler une valeur approximative", "Une poignée, avec la valeur affichée à côté."],
  ["Choisir une plage", "Deux poignées : minimum et maximum."],
  ["Réglage vertical", "orientation=\"vertical\", quand la place manque en largeur."],
  ["Ne pas utiliser pour", "Une valeur exacte (montant, date) → Input. Peu de choix → Radio."],
];

const A11Y = [
  ["Lecture", "Chaque poignée est annoncée comme un curseur avec sa valeur, son minimum et son maximum par les lecteurs d'écran (logiciels qui lisent la page à voix haute). Donnez-lui un nom (thumbLabels ou aria-labelledby) : « Part épargnée », « Minimum »…"],
  ["Clavier", "Tab va sur la poignée ; flèches : un pas ; Page haut / bas : 10 % ; Origine / Fin : minimum / maximum."],
  ["Focus", "Halo gris autour de la poignée, au clavier."],
  ["Doigt", "La poignée fait 12 px, mais la zone à toucher en fait 28."],
];

const PROPS = [
  ["defaultValue · value", "Tableau : [30] pour une poignée, [20, 60] pour une plage"],
  ["onValueChange", "Appelé à chaque déplacement, avec le nouveau tableau"],
  ["min · max · step", "Bornes et pas (défaut 0 · 100 · 1)"],
  ["orientation", "horizontal (défaut) · vertical"],
  ["thumbLabels", "Nom de chaque poignée pour les lecteurs d'écran ; avec une seule poignée, aria-label suffit"],
  ["disabled", "Grisé, ne bouge plus"],
];

export default function SliderPage() {
  return (
    <ComponentDoc
      group="Atomes"
      title="Slider"
      intro="Un curseur pour choisir une valeur approximative, ou une plage avec deux poignées."
      usage={USAGE}
      variants={{
        description: "Une poignée (default) ou deux (plage). La valeur et son unité s'affichent près du curseur.",
        children: (
          <Preview code={`<Slider defaultValue={[30]} thumbLabels={["Part épargnée"]} />\n<Slider defaultValue={[1500, 4000]} max={6000} step={100} thumbLabels={["Minimum", "Maximum"]} />`}>
            <div className="flex w-full flex-col gap-8">
              <SliderWithValue />
              <SliderRange />
            </div>
          </Preview>
        ),
      }}
      extras={[
        {
          title: "Vertical",
          children: (
            <Preview code={`<Slider orientation="vertical" defaultValue={[50]} thumbLabels={["Volume"]} />`}>
              <Slider orientation="vertical" defaultValue={[50]} thumbLabels={["Volume"]} />
              <Slider orientation="vertical" defaultValue={[25, 70]} thumbLabels={["Minimum", "Maximum"]} />
            </Preview>
          ),
        },
      ]}
      states={{
        description: "La poignée suit le glisser. Focus au clavier (Tab) : halo gris. Désactivé : le Slider passe à 30 % d'opacité, plus pâle que les autres composants (50 %) : son remplissage marine plein restait trop foncé à 50 % et semblait encore actif.",
        children: (
          <Preview>
            <div className="flex w-full max-w-xs flex-col gap-6">
              <Slider defaultValue={[50]} thumbLabels={["Exemple"]} />
              <Slider defaultValue={[50]} disabled thumbLabels={["Exemple désactivé"]} />
            </div>
          </Preview>
        ),
      }}
      content="Afficher la valeur et son unité près du curseur (« 30 % »)."
      doDont={[
        { do: "Un réglage approximatif dans une plage, avec la valeur affichée.", dont: "Un montant exact au curseur : impossible à viser, préférer Input." },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
