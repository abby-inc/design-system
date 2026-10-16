import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { MultiComboboxTag } from "@/components/ui/combobox";
import { ComboboxDemo, MultiComboboxDemo, SelectDemo, SelectFilled, SelectStates } from "./demo";

const USAGE = [
  ["Select", "Un choix parmi plus de 5 options (statut, mois, devise). Moins de 5 → Radio."],
  ["Combobox", "Un choix dans une longue liste, avec recherche : au-delà d'environ 10 options (pays, banque)."],
  ["Multi Combobox", "Plusieurs choix dans une longue liste (activités, catégories) ; les choix s'affichent en tags. Peu d'options → Checkbox."],
  ["Mobile", "Sur mobile, la liste s'ouvre en Sheet (7 options ou moins) ou en Modal Stack (plus, ou recherche) : à venir avec ces composants."],
];

const A11Y = [
  ["Clavier", "Entrée, Espace ou flèche bas ouvrent la liste ; les flèches passent d'une option à l'autre ; Entrée choisit ; Échap ferme. Dans un Select, taper une lettre saute à l'option qui commence par elle."],
  ["Recherche", "Combobox : le curseur va dans « Rechercher » à l'ouverture ; on tape pour filtrer (sans tenir compte des accents), les flèches restent actives."],
  ["Lecture", "Le lecteur d'écran (logiciel qui lit la page à voix haute) annonce le libellé du champ, la valeur choisie et le nombre d'options."],
  ["Tags", "Chaque tag a une croix « Retirer … » atteignable avec Tab ; sa zone de clic fait 24 px."],
  ["Libellé", "Toujours un libellé visible au-dessus (Label) ; « Choisir… » n'est qu'un texte d'attente."],
];

const PROPS = [
  ["Select · children", "Les options : <SelectItem value=\"…\">Libellé</SelectItem>"],
  ["Combobox / MultiCombobox · options", "Liste [{ value, label, disabled? }]"],
  ["value · defaultValue · onValueChange", "Choix piloté ou non (un tableau pour Multi Combobox)"],
  ["placeholder", "Texte d'attente, « Choisir… » par défaut"],
  ["searchPlaceholder · emptyText", "Combobox : « Rechercher », « Aucun résultat »"],
  ["invalid · disabled", "Erreur (bordure rouge et halo rouge) ou désactivé"],
  ["name", "Nom du champ dans un formulaire"],
  ["iconLeft", "Select : icône à gauche de la valeur"],
];

export default function SelectPage() {
  return (
    <ComponentDoc
      group="Atomes"
      title="Select & Combobox"
      intro="Choisir une ou plusieurs valeurs dans une liste déroulante. Même champ qu'Input ; la liste s'ouvre sous le champ, dans le panneau Dropdown Menu."
      usage={USAGE}
      variants={{
        description: "Select (chevron), Combobox avec recherche (double flèche), Multi Combobox en tags. Ouvre-les pour voir la liste.",
        children: (
          <Preview
            code={`<Select placeholder="Choisir un statut">
  <SelectItem value="EI">EI</SelectItem>
  <SelectItem value="SASU">SASU</SelectItem>
</Select>
<Combobox options={pays} placeholder="Choisir un pays" />
<MultiCombobox options={activites} defaultValue={["conseil"]} />`}
          >
            <div className="grid w-full max-w-sm gap-3">
              <SelectDemo />
              <SelectFilled />
              <ComboboxDemo />
              <MultiComboboxDemo />
            </div>
          </Preview>
        ),
      }}
      extras={[
        {
          title: "Tag de Multi Combobox",
          description: "Fond secondary, libellé label-sm, croix de 12 px pour retirer le choix.",
          children: (
            <Preview>
              <MultiComboboxTag>Conseil</MultiComboboxTag>
              <MultiComboboxTag>Formation</MultiComboboxTag>
            </Preview>
          ),
        },
      ]}
      states={{
        description: "Survol (bordure plus foncée), halo gris au clavier et à l'ouverture, erreur avec message, désactivé.",
        children: (
          <Preview>
            <SelectStates />
          </Preview>
        ),
      }}
      content="Le libellé au-dessus dit ce qu'on choisit (« Statut juridique ») ; le texte d'attente invite à choisir (« Choisir un statut »). Options courtes, dans un ordre logique : alphabétique, ou du plus fréquent au plus rare."
      doDont={[
        { do: "Plus de 5 options → Select ; plus de 10 → Combobox avec recherche.", dont: "Un Select pour 2 ou 3 options : Radio les montre toutes d'un coup." },
        { do: "« Aucun résultat » quand la recherche ne trouve rien.", dont: "Une liste vide sans explication." },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
