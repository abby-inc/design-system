import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { Field } from "@/components/ui/field";
import { Form, FormRow } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { FormDemo } from "./demo";

const USAGE = [
  ["Utiliser pour", "Empiler plusieurs champs avec le bon rythme (24 px) : dans une page, un Dialog, un Sheet."],
  ["Deux champs courts liés", "Form Row dans le Form : Prénom + Nom, Code postal + Ville, Date + Heure. Les autres champs restent l'un sous l'autre."],
  ["Ne pas utiliser pour", "Porter le bouton de validation : il se pose sous le Form, dans le conteneur (Action Bar, pied de Dialog). Un seul champ : Field suffit."],
];

const A11Y = [
  ["Ordre", "L'ordre visuel est l'ordre de saisie et de tabulation : dans un Form Row, de gauche à droite."],
  ["Erreurs", "Au clic sur Continuer, le focus va sur le premier champ en erreur, et son message est lu avec lui. Si les erreurs arrivent plus tard (réponse du serveur), appeler focusFirstInvalid(form)."],
  ["Envoi", "Un vrai formulaire : la touche Entrée dans un champ l'envoie. Le bouton hors du formulaire y est relié par form=\"…\"."],
  ["Mobile", "Sous 640 px d'écran, les champs d'un Form Row s'empilent : chacun garde toute la largeur."],
];

const PROPS = [
  ["Form · children", "Les champs (Field, Form Row…), dans l'ordre de saisie"],
  ["Form · onSubmit · action · noValidate…", "Comme un <form> HTML ; le focus va ensuite sur le premier champ en erreur"],
  ["FormRow · children", "2 ou 3 Field, à parts égales, 16 px entre eux"],
  ["focusFirstInvalid(form)", "Place le focus sur le premier champ en erreur, quand les erreurs arrivent après l'envoi"],
];

export default function FormPage() {
  return (
    <ComponentDoc
      group="Molécules"
      title="Form"
      intro="Pile de champs qui porte l'espacement du design system entre les champs, et Form Row pour poser deux champs courts côte à côte."
      usage={USAGE}
      variants={{
        description: "Form empile les champs à 24 px. Un même formulaire mélange les deux : des champs l'un sous l'autre, et un Form Row pour une ligne de champs (ici Prénom et Nom).",
        children: (
          <Preview
            code={`<Form>
  <Field label="Adresse e-mail"><Input type="email" /></Field>
  <FormRow>
    <Field label="Prénom"><Input /></Field>
    <Field label="Nom"><Input /></Field>
  </FormRow>
  <Field label="Téléphone"><Input type="tel" /></Field>
</Form>`}
          >
            <Form className="max-w-xl">
              <Field label="Adresse e-mail">
                <Input type="email" defaultValue="jean@abby.fr" />
              </Field>
              <FormRow>
                <Field label="Prénom">
                  <Input defaultValue="Jean" />
                </Field>
                <Field label="Nom">
                  <Input defaultValue="Dupont" />
                </Field>
              </FormRow>
              <Field label="Téléphone">
                <Input type="tel" defaultValue="06 12 34 56 78" />
              </Field>
            </Form>
          </Preview>
        ),
      }}
      extras={[
        {
          title: "Avec le bouton de validation",
          description: "Le bouton se pose sous le Form, dans une Action Bar. Essayez Continuer sans rien remplir : les champs passent en erreur et le focus va sur le premier.",
          children: (
            <Preview
              code={`<Form id="profil" noValidate onSubmit={submit}>…</Form>
<ActionBar>
  <Button type="submit" form="profil">Continuer</Button>
</ActionBar>`}
            >
              <FormDemo />
            </Preview>
          ),
        },
      ]}
      states={{
        description: "La largeur suit le conteneur : les champs passent en pleine largeur. Un Form Row partage la largeur à parts égales, et s'empile sous 640 px d'écran.",
        children: (
          <Preview code={`{/* Côte à côte dès 640 px d'écran, empilés en dessous */}
<FormRow>…</FormRow>`}>
            <Form className="max-w-md">
              <FormRow>
                <Field label="Code postal">
                  <Input inputMode="numeric" autoComplete="postal-code" defaultValue="75011" />
                </Field>
                <Field label="Ville">
                  <Input autoComplete="address-level2" defaultValue="Paris" />
                </Field>
              </FormRow>
            </Form>
          </Preview>
        ),
      }}
      content="Les champs se suivent dans l'ordre où l'on donne les informations : identité, puis contact, puis le reste. Un Form Row réunit deux données qui vont ensemble et restent courtes."
      doDont={[
        { do: "Le bouton sous le Form, posé par le conteneur.", dont: "Des champs espacés à la main, chacun à sa façon." },
        { do: "Form Row pour deux champs liés et courts : Prénom + Nom.", dont: "Form Row pour des champs sans rapport (e-mail + téléphone) : chacun va dans le Form, l'un sous l'autre." },
        { do: "2 champs par ligne, 3 au plus.", dont: "4 champs ou plus sur une ligne : illisible et trop étroit." },
        { do: "Des libellés courts dans un Form Row, sur une ligne.", dont: "Un libellé sur deux lignes à côté d'un court : les deux champs ne sont plus alignés." },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
