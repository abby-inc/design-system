import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { CarouselDots } from "@/components/ui/carousel-dots";
import { CarouselDotsDemo } from "./demo";

const USAGE = [
  ["Carrousel d'accueil app (3 écrans)", "active = écran courant"],
  ["Ne pas utiliser pour", "plus de 5 pages → Pagination ; des étapes → rien : le titre dit où l'on est"],
];

const A11Y = [
  ["Lecture", "Les points sont cachés aux lecteurs d'écran (logiciels qui lisent la page à voix haute) : c'est le carrousel qui annonce « écran 2 sur 3 »."],
  ["Couleur", "Le point actif diffère aussi par la forme (pilule 24 px)."],
];

const PROPS = [
  ["active", "Écran courant, à partir de 1"],
  ["count", "Nombre d'écrans : 3 par défaut, 5 au plus"],
];

export default function CarouselDotsPage() {
  return (
    <ComponentDoc
      group="Atomes"
      title="Carousel Dots"
      intro="Les points qui disent où l'on est dans un carrousel court. Point actif primary, points inactifs border."
      usage={USAGE}
      variants={{
        description: "Trois positions.",
        children: (
          <Preview
            code={`<CarouselDots active={1} />
<CarouselDots active={2} />
<CarouselDots active={3} />`}
            className="gap-10"
          >
            <CarouselDots active={1} />
            <CarouselDots active={2} />
            <CarouselDots active={3} />
          </Preview>
        ),
      }}
      states={{
        description: "Suit le balayage du carrousel ; non cliquable. Le point actif s'étire en duration-normal.",
        children: (
          <Preview className="justify-center">
            <CarouselDotsDemo />
          </Preview>
        ),
      }}
      content="Pas de texte."
      doDont={[
        {
          do: "Trois écrans d'accueil, trois points.",
          dont: "Des points pour suivre un parcours d'étapes : pas de progression affichée, le titre suffit.",
        },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
