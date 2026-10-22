import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { MultiComboboxTag } from "@/components/ui/combobox";
import { ComboboxDemo, MultiComboboxDemo, SelectDemo, SelectFilled, SelectPhoneDemo, SelectStates } from "./demo";

const USAGE = [
  ["Select", "Un choix parmi plus de 5 options (statut, mois, devise). Moins de 5 → Radio."],
  ["Combobox", "Un choix dans une longue liste, avec recherche : au-delà d'environ 10 options (pays, banque)."],
  ["Multi Combobox", "Plusieurs choix dans une longue liste (activités, catégories) ; les choix s'affichent en tags. Peu d'options → Checkbox."],
  ["Mobile", "Sous 640 px (web et app), la liste s'ouvre seule en feuille du bas : rien à écrire de plus (voir « Sur mobile »)."],
];

const A11Y = [
  ["Clavier", "Entrée, Espace ou flèche bas ouvrent la liste ; les flèches passent d'une option à l'autre ; Entrée choisit ; Échap ferme. Dans un Select, taper une lettre saute à l'option qui commence par elle."],
  ["Recherche", "Combobox : le curseur va dans « Rechercher » à l'ouverture ; on tape pour filtrer (sans tenir compte des accents), les flèches restent actives."],
  ["Lecture", "Le lecteur d'écran (logiciel qui lit la page à voix haute) annonce le libellé du champ, la valeur choisie et le nombre d'options. Chaque option dit si elle est choisie."],
  ["Feuille du bas", "Mêmes touches que la liste. La feuille est nommée par son titre (le libellé du champ). À l'ouverture, le focus va sur l'option choisie (Select) ou dans « Rechercher » (Combobox) ; à la fermeture, il revient au champ. Pour fermer sans changer : Échap, un appui sur le voile, ou l'option déjà cochée. Multi Combobox : « Valider »."],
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
  ["presentation", "auto (défaut : liste sous le champ à partir de 640 px, feuille du bas en dessous) · dialog (liste) · sheet (feuille)"],
  ["sheetTitle", "Feuille du bas : titre en haut. Par défaut, le libellé du champ (Label ou Field relié par id), sinon aria-label"],
  ["container", "Feuille du bas : où la monter (défaut : body)"],
  ["doneLabel", "Multi Combobox, feuille du bas : bouton qui ferme, « Valider » par défaut"],
];

export default function SelectPage() {
  return (
    <ComponentDoc
      group="Atomes"
      title="Select & Combobox"
      intro="Choisir une ou plusieurs valeurs dans une liste déroulante. Même champ qu'Input ; la liste s'ouvre sous le champ, dans le panneau Dropdown Menu, et en feuille du bas sous 640 px."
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
          title: "Sur mobile",
          description:
            "Sous 640 px, la liste devient une feuille du bas : le libellé du champ en titre, puis les options en lignes de 52 px, la choisie cochée. Un choix ferme la feuille et rend la main au champ. Combobox : la recherche en tête, la liste dessous, la feuille garde sa hauteur pendant la recherche. Multi Combobox : la liste reste ouverte, « Valider » ferme. Ici, presentation=\"sheet\" impose la forme dans l'écran du téléphone.",
          children: (
            <Preview
              code={`<Field label="Statut juridique">
  <Select placeholder="Choisir un statut">  {/* presentation="auto" par défaut */}
    <SelectItem value="EI">EI</SelectItem>
    <SelectItem value="SASU">SASU</SelectItem>
  </Select>
</Field>
<Field label="Pays">
  <Combobox options={pays} placeholder="Choisir un pays" />
</Field>`}
            >
              <SelectPhoneDemo />
            </Preview>
          ),
        },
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
