import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { Hint } from "@/components/ui/hint";
import { Radio, RadioGroup } from "@/components/ui/radio";
import { RadioOption } from "@/components/ui/radio-option";

const USAGE = [
  ["Utiliser pour", "Un seul choix parmi 2 à 5 options, toutes visibles (périodicité, mode de paiement…)."],
  ["Ne pas utiliser pour", "Plusieurs choix possibles → Checkbox. Plus de 5 options → Select. Un choix en lignes riches → Item avec Radio."],
  ["Toujours en groupe", "Au moins deux options, dans un RadioGroup qui pose la question (« Facturation »)."],
];

const A11Y = [
  ["Groupe", "Le groupe porte une question (légende) : le lecteur d'écran (logiciel qui lit la page à voix haute) l'annonce avant les options."],
  ["Clavier", "Tab entre dans le groupe, puis les flèches passent d'une option à l'autre et la cochent."],
  ["Libellé", "Le texte à côté du bouton est cliquable lui aussi : cliquer dessus coche l'option. Utiliser Radio Option, qui relie les deux."],
  ["Zone de clic", "Seul, le bouton fait 16 px mais réagit sur 24 px autour de lui (zone invisible). Garder au moins 8 px entre deux options."],
  ["Erreur", "Un groupe en erreur est annoncé comme tel ; afficher aussi un message qui dit quoi faire (Hint)."],
];

const PROPS = [
  ["RadioGroup · name", "Nom commun des options (obligatoire) : rend le choix exclusif"],
  ["RadioGroup · legend", "La question posée ; hideLegend la cache à l'écran sans la retirer des lecteurs d'écran"],
  ["RadioGroup · value / defaultValue / onValueChange", "Option cochée, pilotée ou non"],
  ["RadioGroup · invalid / disabled", "Erreur ou désactivation de tout le groupe"],
  ["RadioGroup · required", "Un choix est obligatoire avant d'envoyer le formulaire"],
  ["RadioGroup · orientation", "vertical (défaut) · horizontal"],
  ["Radio · value", "Valeur de l'option"],
  ["RadioOption · layout", "inline (défaut, largeur au contenu) · block (toute la largeur)"],
  ["RadioOption · weight", "medium (défaut, label-md) · normal (body-sm)"],
];

function State({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex w-28 flex-col items-start gap-2">
      {children}
      <span className="text-body-xs text-muted-foreground">{label}</span>
    </div>
  );
}

export default function RadioPage() {
  return (
    <ComponentDoc
      group="Atomes"
      title="Radio"
      intro="Un seul choix parmi plusieurs. Bouton rond de 16 px, coché en primary avec un point blanc. Toujours en groupe, avec un libellé (Radio Option)."
      usage={USAGE}
      variants={{
        description: "Radio Option : le bouton et son libellé cliquable, en libellé appuyé (medium) ou normal.",
        children: (
          <Preview
            code={`<RadioGroup name="frequence" legend="Facturation" defaultValue="mensuel">
  <RadioOption value="mensuel">Mensuel</RadioOption>
  <RadioOption value="annuel">Annuel</RadioOption>
</RadioGroup>`}
          >
            <div className="flex flex-wrap gap-12">
              <RadioGroup name="frequence" legend="Facturation" defaultValue="mensuel">
                <RadioOption value="mensuel">Mensuel</RadioOption>
                <RadioOption value="annuel">Annuel</RadioOption>
                <RadioOption value="unique">Paiement unique</RadioOption>
              </RadioGroup>
              <RadioGroup name="regime" legend="Régime de TVA" defaultValue="franchise">
                <RadioOption value="franchise" weight="normal">
                  Franchise en base
                </RadioOption>
                <RadioOption value="reel" weight="normal">
                  Réel simplifié
                </RadioOption>
              </RadioGroup>
            </div>
          </Preview>
        ),
      }}
      extras={[
        {
          title: "Côte à côte",
          description: "Pour deux ou trois options courtes.",
          children: (
            <Preview code={`<RadioGroup name="type" legend="Type de client" orientation="horizontal">…</RadioGroup>`}>
              <RadioGroup name="type" legend="Type de client" orientation="horizontal" defaultValue="pro">
                <RadioOption value="pro">Professionnel</RadioOption>
                <RadioOption value="part">Particulier</RadioOption>
              </RadioGroup>
            </Preview>
          ),
        },
        {
          title: "Avec un message",
          description: "Le message d'erreur se place sous le groupe, avec Hint.",
          children: (
            <Preview
              code={`<RadioGroup name="paiement" legend="Mode de paiement" invalid aria-describedby="paiement-erreur">…</RadioGroup>
<Hint id="paiement-erreur" invalid>Choisissez un mode de paiement</Hint>`}
            >
              <div className="grid gap-2">
                <RadioGroup name="paiement" legend="Mode de paiement" invalid aria-describedby="paiement-erreur">
                  <RadioOption value="cb">Carte bancaire</RadioOption>
                  <RadioOption value="virement">Virement</RadioOption>
                </RadioGroup>
                <Hint id="paiement-erreur" invalid>
                  Choisissez un mode de paiement
                </Hint>
              </div>
            </Preview>
          ),
        },
      ]}
      states={{
        description: "Survolez, puis passez au clavier (Tab, puis flèches) pour voir le survol et le focus (halo gris).",
        children: (
          <Preview className="gap-6">
            <State label="Default">
              <Radio value="a" name="etat-1" aria-label="Default" />
            </State>
            <State label="Coché">
              <Radio value="b" name="etat-2" defaultChecked aria-label="Coché" />
            </State>
            <State label="Erreur">
              <Radio value="c" name="etat-3" invalid aria-label="Erreur" />
            </State>
            <State label="Erreur · coché">
              <Radio value="d" name="etat-4" invalid defaultChecked aria-label="Erreur coché" />
            </State>
            <State label="Disabled">
              <Radio value="e" name="etat-5" disabled aria-label="Disabled" />
            </State>
            <State label="Disabled · coché">
              <Radio value="f" name="etat-6" disabled defaultChecked aria-label="Disabled coché" />
            </State>
          </Preview>
        ),
      }}
      content="La légende pose la question (« Facturation »), les options y répondent en un ou deux mots (« Mensuel », « Annuel »). Toutes de même nature, sans phrase."
      doDont={[
        { do: "Une option cochée par défaut quand un choix s'impose.", dont: "Cocher par défaut une option payante ou engageante." },
        { do: "2 à 5 options, toutes visibles.", dont: "Une seule option : utiliser Checkbox Option." },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
