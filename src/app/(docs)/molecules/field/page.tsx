import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { CheckboxOption } from "@/components/ui/checkbox-option";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputOtp } from "@/components/ui/input-otp";
import { InputPhone } from "@/components/ui/input-phone";
import { RadioGroup } from "@/components/ui/radio";
import { RadioOption } from "@/components/ui/radio-option";
import { Select, SelectItem } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";

const USAGE = [
  ["Utiliser pour", "Toute saisie dans un formulaire : Input, Select, Textarea, Input Phone, Input OTP, Radio, Checkbox, Slider. Le contrôle se choisit selon ce qu'on demande."],
  ["Plusieurs options sous un libellé", "Cases, radios ou curseur : ajouter group. Le libellé devient le nom du groupe."],
  ["Ne pas utiliser pour", "Un contrôle isolé sans libellé visible (recherche dans un en-tête) : le contrôle seul, avec un aria-label. Une action → Button."],
];

const A11Y = [
  ["Libellé", "Relié au contrôle : cliquer sur le libellé place le curseur dans le champ, et les lecteurs d'écran (logiciels qui lisent la page à voix haute) l'annoncent comme son nom. Field s'en charge tout seul."],
  ["Aide et erreur", "Le message sous le champ est lu avec lui (aria-describedby), et annoncé quand il change. En erreur, le champ est annoncé comme tel."],
  ["Obligatoire", "L'astérisque est visible, et le contrôle reçoit required (un RadioGroup aussi) : le navigateur et les lecteurs d'écran le savent. Pour un groupe de cases, l'obligation est dite dans le nom du groupe ; la vérification reste à faire à l'envoi."],
  ["Groupe", "Avec group, les options sont réunies sous le libellé, lu avant elles. Un RadioGroup ou un Slider reçoit le libellé comme nom, et le message comme description. Un groupe obligatoire est annoncé « obligatoire »."],
  ["Désactivé", "Tout le champ est grisé et le contrôle ne se focalise plus. Préférer un champ en lecture seule si la valeur doit rester lisible."],
];

const PROPS = [
  ["label", "Libellé, au-dessus ou à gauche du contrôle"],
  ["children", "Le contrôle (un seul) ; avec group, les options, un RadioGroup ou un Slider"],
  ["hint", "Aide sous le contrôle"],
  ["error", "Message d'erreur : remplace l'aide, met libellé, contrôle et message en rouge"],
  ["invalid", "Erreur sans message (le message est ailleurs) ; l'aide est alors masquée"],
  ["required", "Astérisque + required sur le contrôle"],
  ["disabled", "Tout le champ grisé, contrôle désactivé"],
  ["help", "Texte de l'icône (?) à droite du libellé"],
  ["orientation", "vertical (défaut) · horizontal (libellé à gauche, 120 px, dès 640 px d'écran)"],
  ["group", "Plusieurs contrôles sous un libellé (cases, radios, curseur)"],
  ["controlId", "id du contrôle, si on doit le connaître (généré sinon)"],
];

export default function FieldPage() {
  return (
    <ComponentDoc
      group="Molécules"
      title="Field"
      intro="Un champ de formulaire complet : libellé, contrôle, aide ou erreur. Field relie le libellé et le message au contrôle, et lui transmet l'erreur, l'obligation et la désactivation."
      usage={USAGE}
      variants={{
        description: "Le même Field pour chaque contrôle. Le contrôle reçoit l'état du champ : il n'y a rien à répéter dessus.",
        children: (
          <Preview
            className="grid items-start gap-8 sm:grid-cols-2 lg:grid-cols-3"
            code={`<Field label="Adresse e-mail" hint="Nous y enverrons vos factures">
  <Input type="email" placeholder="nom@exemple.fr" />
</Field>

<Field label="Fréquence" group hint="Modifiable à tout moment">
  <RadioGroup name="frequence" defaultValue="mensuelle">
    <RadioOption value="mensuelle">Mensuelle</RadioOption>
    …
  </RadioGroup>
</Field>`}
          >
            <Field label="Adresse e-mail" hint="Nous y enverrons vos factures">
              <Input type="email" placeholder="nom@exemple.fr" />
            </Field>
            <Field label="Statut juridique" hint="Celui inscrit sur votre extrait Kbis">
              <Select>
                <SelectItem value="ei">Entreprise individuelle</SelectItem>
                <SelectItem value="eurl">EURL</SelectItem>
                <SelectItem value="sasu">SASU</SelectItem>
              </Select>
            </Field>
            <Field label="Message" hint="Il apparaîtra en bas de la facture">
              <Textarea placeholder="Merci pour votre confiance." />
            </Field>
            <Field label="Numéro de téléphone" hint="Pour vous joindre en cas de besoin">
              <InputPhone placeholder="06 12 34 56 78" />
            </Field>
            {/* Six cases de 42 px : le code prend deux colonnes de la grille. */}
            <Field label="Code de vérification" hint="Entrez le code envoyé par SMS" className="sm:col-span-2">
              <InputOtp />
            </Field>
            <Field label="Fréquence de déclaration" group hint="Modifiable à tout moment">
              <RadioGroup name="frequence" defaultValue="mensuelle">
                <RadioOption value="mensuelle">Mensuelle</RadioOption>
                <RadioOption value="trimestrielle">Trimestrielle</RadioOption>
              </RadioGroup>
            </Field>
            <Field label="Notifications" group hint="Vous pouvez en choisir plusieurs">
              <CheckboxOption defaultChecked>Facture payée</CheckboxOption>
              <CheckboxOption>Facture en retard</CheckboxOption>
              <CheckboxOption>Nouveau devis signé</CheckboxOption>
            </Field>
            <Field label="Part mise de côté" group hint="Pour vos cotisations URSSAF">
              <Slider defaultValue={[25]} />
            </Field>
          </Preview>
        ),
      }}
      extras={[
        {
          title: "Orientation",
          description: "Vertical par défaut. Horizontal pour un formulaire de réglages large : libellé à gauche sur 120 px, centré sur la première ligne du contrôle. Sous 640 px d'écran, le champ horizontal repasse en vertical.",
          children: (
            <Preview
              className="grid items-start gap-8 sm:grid-cols-2"
              code={`<Field label="Nom" orientation="horizontal" hint="…">…</Field>`}
            >
              <Field label="Nom commercial" hint="Affiché sur vos factures">
                <Input defaultValue="Atelier Dupont" />
              </Field>
              <Field label="Nom commercial" orientation="horizontal" hint="Affiché sur vos factures">
                <Input defaultValue="Atelier Dupont" />
              </Field>
              <Field label="Fréquence" orientation="horizontal" group hint="Modifiable à tout moment">
                <RadioGroup name="frequence-h" defaultValue="mensuelle">
                  <RadioOption value="mensuelle">Mensuelle</RadioOption>
                  <RadioOption value="trimestrielle">Trimestrielle</RadioOption>
                </RadioGroup>
              </Field>
            </Preview>
          ),
        },
        {
          title: "Obligatoire et aide",
          description: "required ajoute l'astérisque et le passe au contrôle. help ajoute l'icône (?) qui explique un terme.",
          children: (
            <Preview code={`<Field label="SIRET" required help="Numéro à 14 chiffres qui identifie votre entreprise." hint="…">…</Field>`}>
              <div className="w-full max-w-sm">
                <Field label="SIRET" required help="Numéro à 14 chiffres qui identifie votre entreprise." hint="Il figure sur votre avis de situation Insee">
                  <Input inputMode="numeric" placeholder="123 456 789 00012" />
                </Field>
              </div>
            </Preview>
          ),
        },
      ]}
      states={{
        description: "Erreur : libellé, contrôle et message passent en rouge ensemble. Désactivé : tout le champ est grisé.",
        children: (
          <Preview
            className="grid items-start gap-8 sm:grid-cols-2 lg:grid-cols-3"
            code={`<Field label="Adresse e-mail" error="Ajoutez le domaine : marie@exemple.fr">…</Field>
<Field label="Adresse e-mail" disabled>…</Field>`}
          >
            <Field label="Adresse e-mail" hint="Nous y enverrons vos factures">
              <Input defaultValue="marie@exemple.fr" />
            </Field>
            <Field label="Adresse e-mail" error="Ajoutez le domaine : marie@exemple.fr">
              <Input defaultValue="marie@" />
            </Field>
            <Field label="Adresse e-mail" disabled hint="Nous y enverrons vos factures">
              <Input defaultValue="marie@exemple.fr" />
            </Field>
            <Field label="Fréquence de déclaration" group required error="Choisissez une fréquence pour continuer">
              <RadioGroup name="frequence-erreur">
                <RadioOption value="mensuelle">Mensuelle</RadioOption>
                <RadioOption value="trimestrielle">Trimestrielle</RadioOption>
              </RadioGroup>
            </Field>
            <Field label="Notifications" group required error="Choisissez au moins une notification">
              <CheckboxOption>Facture payée</CheckboxOption>
              <CheckboxOption>Facture en retard</CheckboxOption>
            </Field>
            <Field label="Statut juridique" disabled>
              <Select defaultValue="ei">
                <SelectItem value="ei">Entreprise individuelle</SelectItem>
              </Select>
            </Field>
          </Preview>
        ),
      }}
      content="Libellé court, sans deux-points : « Adresse e-mail ». Aide sans point final, au présent : « 8 caractères minimum ». Message d'erreur qui dit comment corriger : « Saisissez une adresse e-mail valide », pas « Champ invalide »."
      doDont={[
        { do: "Un choix unique : au moins deux options, la plus probable cochée.", dont: "Un bouton radio seul : on ne peut pas le décocher (prendre une Checkbox)." },
        { do: "Une erreur qui dit quoi faire, sous le champ concerné.", dont: "Le rouge seul, ou un message général en haut du formulaire." },
        { do: "Le libellé dans Field, toujours visible.", dont: "Le placeholder comme libellé : il disparaît dès qu'on tape." },
        { do: "error sur Field : tout passe en rouge d'un coup.", dont: "invalid répété sur le contrôle, le libellé et le message." },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
