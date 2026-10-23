import { Briefcase, Megaphone, Search, Users } from "lucide-react";
import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { ChoiceChip, ChoiceChipGroup } from "@/components/ui/choice-chip";
import { SocialIcon } from "@/components/ui/social-icon";

const USAGE = [
  [
    "Utiliser pour",
    "Un choix court parmi beaucoup d'options (6 à 15), où chaque réponse tient en un à trois mots : « Comment avez-vous connu Abby ? », des filtres, des tags, des réponses rapides.",
  ],
  ["Ne pas utiliser pour", "Des réponses longues ou expliquées → Item avec Radio. 2 à 5 options → Radio. Une liste très longue → Select."],
  ["Toujours en groupe", "Dans un ChoiceChipGroup, qui pose la question (légende)."],
];

const A11Y = [
  ["Groupe", "La question (légende) est annoncée par le lecteur d'écran (logiciel qui lit la page à voix haute) avant les pastilles."],
  ["Vrai bouton", "Chaque pastille contient un vrai bouton radio ou une vraie case à cocher, cachés à l'écran : le clavier et le lecteur d'écran fonctionnent comme pour Radio et Checkbox."],
  ["Clavier", "Choix unique : Tab entre dans le groupe, les flèches passent d'une pastille à l'autre. Choix multiple : Tab de pastille en pastille, Espace coche."],
  ["Cible", "44 px de haut au moins, et 8 px entre deux pastilles."],
  ["Contraste", "Cochée, la pastille passe en primary avec son texte primary-foreground : marine et blanc en clair, clair et marine en sombre."],
];

const PROPS = [
  ["ChoiceChipGroup · legend", "La question posée ; hideLegend la cache à l'écran sans la retirer des lecteurs d'écran"],
  ["ChoiceChip · type", "radio (défaut, un seul choix) · checkbox (plusieurs choix)"],
  ["ChoiceChip · name · value", "Comme un input : même name dans tout le groupe, une value par pastille"],
  ["ChoiceChip · checked / defaultChecked / onChange", "État coché, piloté ou non"],
  ["ChoiceChip · icon", "Icône facultative à gauche (lucide ou SocialIcon), décorative"],
  ["ChoiceChip · disabled", "Pastille désactivée (50 %), non cliquable"],
];

const SOURCES = [
  { value: "recherche", label: "Recherche Google", icon: <Search /> },
  { value: "bouche", label: "Bouche-à-oreille", icon: <Users /> },
  { value: "instagram", label: "Instagram", icon: <SocialIcon name="Instagram" size={16} alt="" /> },
  { value: "pub", label: "Publicité", icon: <Megaphone /> },
  { value: "comptable", label: "Mon comptable", icon: <Briefcase /> },
  { value: "autre", label: "Autre" },
];

export default function ChoiceChipPage() {
  return (
    <ComponentDoc
      group="Atomes"
      title="Choice Chip"
      intro="La pastille de choix : une réponse courte dans une pilule, cochée en primary. Les pastilles passent à la ligne avec leurs voisines. Pour un choix court parmi beaucoup d'options, à la place d'une liste d'Items."
      usage={USAGE}
      variants={{
        description: "Choix unique (radio, défaut) ou choix multiple (checkbox). Icône facultative à gauche.",
        children: (
          <Preview
            code={`<ChoiceChipGroup legend="Comment avez-vous connu Abby ?">
  <ChoiceChip name="source" value="recherche" icon={<Search />}>Recherche Google</ChoiceChip>
  <ChoiceChip name="source" value="autre">Autre</ChoiceChip>
</ChoiceChipGroup>`}
            className="flex-col items-start gap-8"
          >
            <ChoiceChipGroup legend="Comment avez-vous connu Abby ?" className="max-w-md">
              {SOURCES.map((s) => (
                <ChoiceChip key={s.value} name="source" value={s.value} icon={s.icon} defaultChecked={s.value === "bouche"}>
                  {s.label}
                </ChoiceChip>
              ))}
            </ChoiceChipGroup>
            <ChoiceChipGroup legend="Vos activités (plusieurs choix)" className="max-w-md">
              {["Conseil", "Design", "Formation", "Développement", "Rédaction"].map((a, i) => (
                <ChoiceChip key={a} type="checkbox" name="activites" value={a} defaultChecked={i < 2}>
                  {a}
                </ChoiceChip>
              ))}
            </ChoiceChipGroup>
          </Preview>
        ),
      }}
      states={{
        description:
          "Survol (sur les appareils qui survolent) : fond card-hover. Cochée : aplat primary. Focus au clavier : halo gris. Désactivée : 50 % d'opacité.",
        children: (
          <Preview>
            <ChoiceChipGroup legend="États" hideLegend>
              <ChoiceChip name="etats" value="repos">Au repos</ChoiceChip>
              <ChoiceChip name="etats" value="cochee" defaultChecked>
                Cochée
              </ChoiceChip>
              <ChoiceChip name="etats" value="off" disabled>
                Désactivée
              </ChoiceChip>
            </ChoiceChipGroup>
          </Preview>
        ),
      }}
      content="Un à trois mots, sans point final. Une icône seulement si elle aide à reconnaître (logo d'un réseau, pictogramme clair)."
      doDont={[
        {
          do: "Une question, des réponses courtes qui passent à la ligne.",
          dont: "Des réponses longues ou une explication sous chaque option : prendre Item avec Radio.",
        },
        {
          do: "« Autre » en dernier quand la liste n'est pas exhaustive.",
          dont: "Des pastilles sans question : le lecteur d'écran ne sait pas à quoi elles répondent.",
        },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
