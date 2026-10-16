import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { Hint } from "@/components/ui/hint";
import { Input } from "@/components/ui/input";

const USAGE = [
  ["Utiliser pour", "Préciser le format attendu, ou expliquer une erreur de saisie."],
  ["Ne pas utiliser pour", "Une alerte qui concerne toute la page → Alert."],
];

const A11Y = [
  [
    "Lien avec le champ",
    "Le message est rattaché à son champ : un lecteur d'écran (logiciel qui lit la page à voix haute) le lit juste après le nom du champ. En code : aria-describedby sur le champ, avec l'id du Hint.",
  ],
  ["Erreur", "Quand le message change (une erreur apparaît), il est lu sans couper ce que la personne écoute."],
  ["Couleur", "L'erreur ne se repère pas qu'au rouge : l'icône change aussi (alerte au lieu d'info), et le texte dit quoi faire."],
];

const PROPS = [
  ["invalid", "false (défaut, aide : icône info, gris) · true (erreur : icône alerte, rouge)"],
  ["id", "À reprendre dans aria-describedby du champ"],
  ["children", "Le texte du message"],
];

/** Champ de démonstration en attendant le composant Input. */
function DemoField({ id, invalid, value }: { id: string; invalid?: boolean; value?: string }) {
  return (
    <div className="flex w-72 flex-col gap-1.5">
      <label htmlFor={`${id}-field`} className="text-label-md">
        SIRET
      </label>
      <Input id={`${id}-field`} defaultValue={value} aria-describedby={id} invalid={invalid} />
      <Hint id={id} invalid={invalid}>
        {invalid ? "Le SIRET comporte 14 chiffres, sans espaces" : "Le SIRET comporte 14 chiffres"}
      </Hint>
    </div>
  );
}

export default function HintPage() {
  return (
    <ComponentDoc
      group="Atomes"
      title="Hint"
      intro="Message sous un champ : aide avant la saisie, ou erreur qui dit comment corriger."
      usage={USAGE}
      variants={{
        description: "L'icône et la couleur suivent invalid : pas d'aide rouge ni d'erreur grise.",
        children: (
          <Preview
            code={`<Hint id="siret-hint">Le SIRET comporte 14 chiffres</Hint>
<Hint id="siret-hint" invalid>Le SIRET comporte 14 chiffres, sans espaces</Hint>`}
            className="flex-col items-start gap-3"
          >
            <Hint>8 caractères minimum</Hint>
            <Hint invalid>Saisissez une adresse e-mail valide</Hint>
          </Preview>
        ),
      }}
      extras={[
        {
          title: "Sous un champ",
          description: "Le Hint se pose sous le champ, relié à lui.",
          children: (
            <Preview
              code={`<input aria-describedby="siret-hint" />
<Hint id="siret-hint">Le SIRET comporte 14 chiffres</Hint>`}
              className="items-start gap-10"
            >
              <DemoField id="siret-aide" />
              <DemoField id="siret-erreur" invalid value="123 456 789" />
            </Preview>
          ),
        },
      ]}
      content="Une phrase courte, sans point final. Aide au présent (« 8 caractères minimum »). Erreur qui dit quoi faire (« Saisissez une adresse e-mail valide »)."
      doDont={[
        {
          do: "L'erreur dit comment corriger : « Le SIRET comporte 14 chiffres, sans espaces ».",
          dont: "Une erreur vague qui ne guide pas : « Champ invalide ».",
        },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
