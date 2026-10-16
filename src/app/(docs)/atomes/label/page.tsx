import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { Checkbox } from "@/components/ui/checkbox";
import { Hint } from "@/components/ui/hint";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const USAGE = [
  ["Utiliser pour", "Nommer un champ, une case, un radio, un interrupteur."],
  ["Ne pas utiliser pour", "Un titre de section → Page Header ou heading-sm."],
];

const A11Y = [
  [
    "Lien avec le champ",
    "Le libellé est relié à son champ (htmlFor = id du champ) : cliquer dessus place le curseur dans le champ, et un lecteur d'écran (logiciel qui lit la page à voix haute) annonce le libellé en arrivant sur le champ.",
  ],
  ["Obligatoire", "L'astérisque se voit, mais le champ doit aussi être marqué obligatoire dans le code (required) : c'est ce qui est annoncé."],
  ["Aide", "L'icône (?) s'ouvre aussi au clavier, et son texte est lu."],
  ["Erreur", "Le libellé passe en rouge, mais l'erreur est dite par le Hint sous le champ : la couleur seule ne suffit pas."],
];

const PROPS = [
  ["weight", "semibold (défaut, libellé de champ) · regular (libellé d'option)"],
  ["invalid", "Libellé en rouge, quand le champ est en erreur"],
  ["required", "Astérisque « obligatoire »"],
  ["help", "Texte d'aide ouvert par l'icône (?)"],
  ["htmlFor", "id du champ nommé"],
];

export default function LabelPage() {
  return (
    <ComponentDoc
      group="Atomes"
      title="Label"
      intro="Libellé d'un champ ou d'un contrôle : il nomme la donnée, au-dessus du champ ou à côté de la case."
      usage={USAGE}
      variants={{
        description: "semibold pour le libellé d'un champ, regular pour le libellé d'une option (case, radio).",
        children: (
          <Preview
            code={`<Label htmlFor="email">Libellé de champ</Label>
<Label weight="regular" htmlFor="news">Libellé d'option</Label>`}
            className="gap-10"
          >
            <Label>Libellé de champ</Label>
            <Label weight="regular">Libellé d&apos;option</Label>
          </Preview>
        ),
      }}
      extras={[
        {
          title: "Options",
          description: "Astérisque pour un champ obligatoire, icône (?) pour une aide courte.",
          children: (
            <Preview code={`<Label htmlFor="email" required help="Pour recevoir vos factures">Adresse e-mail</Label>`}>
              <Label required help="Pour recevoir vos factures">
                Adresse e-mail
              </Label>
            </Preview>
          ),
        },
        {
          title: "Dans un formulaire",
          description: "Au-dessus du champ, à 6 px ; à droite d'une case ou d'un radio, à 8 px.",
          children: (
            <Preview
              code={`<Label htmlFor="siret" required>SIRET</Label>
<Input id="siret" required aria-describedby="siret-aide" />
<Hint id="siret-aide">14 chiffres, sans espaces</Hint>`}
              className="items-start gap-10"
            >
              <div className="flex w-72 flex-col gap-1.5">
                <Label htmlFor="label-siret" required>
                  SIRET
                </Label>
                <Input id="label-siret" required aria-describedby="label-siret-aide" />
                <Hint id="label-siret-aide">14 chiffres, sans espaces</Hint>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="label-news" />
                <Label htmlFor="label-news" weight="regular">
                  Recevoir les actualités
                </Label>
              </div>
            </Preview>
          ),
        },
      ]}
      states={{
        description: "Le libellé suit l'état du champ : rouge quand le champ est en erreur.",
        children: (
          <Preview code={`<Label htmlFor="email" required invalid>Adresse e-mail</Label>`} className="gap-10">
            <Label required>Libellé</Label>
            <Label required invalid>
              Libellé
            </Label>
          </Preview>
        ),
      }}
      content="Le nom de la donnée, en 1 à 4 mots, sans deux-points ni point final. Majuscule au premier mot seulement."
      doDont={[
        {
          do: "Un libellé court qui nomme la donnée : « Adresse e-mail ».",
          dont: "Une consigne en guise de libellé, avec deux-points : « Veuillez saisir votre e-mail : ».",
        },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
