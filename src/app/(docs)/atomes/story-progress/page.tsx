import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { StoryProgress } from "@/components/ui/story-progress";
import { StoryProgressDemo } from "./demo";

const USAGE = [
  ["Carrousel façon stories qui avance seul (découverte de l'app)", "active, duration, onComplete"],
  ["Carrousel qui avance seulement au geste", "Carousel Dots"],
  ["Ne pas utiliser pour", "un parcours d'étapes (le titre dit où l'on est) ou un chargement (Spinner)"],
];

const A11Y = [
  ["Lecture", "Les barres sont cachées aux lecteurs d'écran (logiciels qui lisent la page à voix haute) : c'est le carrousel qui annonce « écran 2 sur 3 », seulement quand on change d'écran soi-même."],
  [
    "Avance automatique",
    "Un contenu qui bouge seul plus de 5 s doit pouvoir s'arrêter (WCAG 2.2.2) : passer paused pendant un appui long, quand le focus est dans le carrousel et quand l'app passe en arrière-plan.",
  ],
  ["Réduire les animations", "Pas d'avance automatique : la barre active est pleine d'un coup et onComplete n'est pas appelé. On avance au geste ou au clavier."],
];

const PROPS = [
  ["active", "Écran courant, à partir de 1"],
  ["count", "Nombre d'écrans : 3 par défaut, 5 au plus"],
  ["duration", "Durée d'un écran en ms (5000 dans l'onboarding). Sans durée, pas de remplissage animé"],
  ["paused", "Arrête la barre active là où elle en est"],
  ["onComplete", "Appelé quand la barre active est pleine : passer à l'écran suivant"],
];

export default function StoryProgressPage() {
  return (
    <ComponentDoc
      group="Atomes"
      title="Story Progress"
      intro="Les barres d'un carrousel façon stories : une par écran, pleines jusqu'à l'écran courant. Remplissage highlight sur une piste border, 4 px de haut, 4 px d'écart."
      usage={USAGE}
      variants={{
        description: "Trois positions, sans avance automatique.",
        children: (
          <Preview
            code={`<StoryProgress active={1} />
<StoryProgress active={2} />
<StoryProgress active={3} />`}
            className="flex-col gap-6"
          >
            <StoryProgress active={1} className="w-72" />
            <StoryProgress active={2} className="w-72" />
            <StoryProgress active={3} className="w-72" />
          </Preview>
        ),
      }}
      states={{
        description:
          "Avec duration, la barre active se remplit en linear puis appelle onComplete. Le carrousel s'arrête au dernier écran, sans boucle. Un changement d'écran (geste, clavier) relance la barre à zéro.",
        children: (
          <Preview className="justify-center">
            <StoryProgressDemo />
          </Preview>
        ),
      }}
      content="Pas de texte."
      doDont={[
        {
          do: "Trois écrans de découverte de 5 s, une pause à l'appui long.",
          dont: "Une avance automatique sans pause, ou qui reprend en boucle après le dernier écran.",
        },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
