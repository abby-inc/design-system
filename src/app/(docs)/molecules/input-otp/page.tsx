import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { Field } from "@/components/ui/field";
import { InputOtp } from "@/components/ui/input-otp";
import { InputOtpDemo } from "./demo";

const USAGE = [
  ["Utiliser pour", "Vérifier une adresse e-mail ou un numéro de téléphone avec un code à 6 chiffres reçu par SMS ou e-mail."],
  ["Dans un formulaire", "Toujours dans un Field : libellé au-dessus, aide qui dit où le code a été envoyé."],
  ["Ne pas utiliser pour", "Un mot de passe → Input. Un numéro long (SIRET, IBAN) → Input."],
];

const A11Y = [
  ["Lecteur d'écran", "Un seul champ, pas six : les lecteurs d'écran (logiciels qui lisent la page à voix haute) annoncent « Code de vérification » une fois, puis les chiffres saisis."],
  ["Remplissage automatique", "Le champ est marqué « code à usage unique » (autocomplete=\"one-time-code\") : le téléphone propose le code reçu par SMS au-dessus du clavier."],
  ["Coller", "Coller un code remplit toutes les cases d'un coup et remplace ce qui était saisi ; les espaces et tirets collés sont ignorés. Tout sélectionner puis taper retape le code."],
  ["Clavier", "Le clavier numérique s'ouvre sur mobile. Le focus avance seul ; Retour arrière efface le dernier chiffre. La case active porte le halo gris (rouge en erreur)."],
  ["Taille", "Cases de 42 px, comme les autres champs."],
];

const PROPS = [
  ["length", "Nombre de chiffres, de 4 à 6 : 6 (défaut) ; deux groupes séparés d'un tiret à 5 et 6"],
  ["value · defaultValue", "Les chiffres saisis"],
  ["onValueChange", "Appelé à chaque saisie, avec les chiffres seuls"],
  ["onComplete", "Appelé dès la dernière case remplie : vérifier le code sans bouton"],
  ["invalid", "Cases en rouge ; posé tout seul par Field quand il a une erreur"],
  ["disabled · name · id…", "Comme un champ HTML"],
];

export default function InputOtpPage() {
  return (
    <ComponentDoc
      group="Molécules"
      title="Input OTP"
      intro="Code à usage unique reçu par SMS ou e-mail, saisi en 6 cases. Le code complet est vérifié sans bouton."
      usage={USAGE}
      variants={{
        description: "Vide, puis rempli. Six cases en deux groupes de trois, pour lire le code d'un coup d'œil.",
        children: (
          <Preview
            className="grid items-start gap-8 sm:grid-cols-2"
            code={`<Field label="Code de vérification" hint="Entrez le code envoyé par SMS au 06 •• •• •• 78">
  <InputOtp onComplete={verifier} />
</Field>`}
          >
            <Field label="Code de vérification" hint="Entrez le code envoyé par SMS au 06 •• •• •• 78">
              <InputOtp />
            </Field>
            <Field label="Code de vérification" hint="Entrez le code envoyé par SMS au 06 •• •• •• 78">
              <InputOtp defaultValue="123456" />
            </Field>
          </Preview>
        ),
      }}
      extras={[
        {
          title: "Vérification automatique",
          description: "Dès le 6ᵉ chiffre, le code est vérifié. Essayez 123456, puis un autre code.",
          children: (
            <Preview code={`<InputOtp onComplete={(code) => verifier(code)} />`}>
              <InputOtpDemo />
            </Preview>
          ),
        },
      ]}
      states={{
        description: "Erreur : le code saisi reste visible, cases et message en rouge. Désactivé : tout est grisé.",
        children: (
          <Preview
            className="grid items-start gap-8 sm:grid-cols-2"
            code={`<Field label="Code de vérification" error="Code incorrect, vérifiez le SMS reçu">
  <InputOtp defaultValue="123457" />
</Field>
<Field label="Code de vérification" disabled>…</Field>`}
          >
            <Field label="Code de vérification" error="Code incorrect, vérifiez le SMS reçu">
              <InputOtp defaultValue="123457" />
            </Field>
            <Field label="Code de vérification" disabled hint="Entrez le code envoyé par SMS au 06 •• •• •• 78">
              <InputOtp defaultValue="123456" />
            </Field>
          </Preview>
        ),
      }}
      content="Aide : « Entrez le code envoyé par SMS au 06 •• •• •• 78 », avec le numéro masqué pour qu'on reconnaisse le sien. Erreur : « Code incorrect, vérifiez le SMS reçu »."
      doDont={[
        { do: "Vérifier le code dès la 6ᵉ case, sans bouton.", dont: "Ajouter un bouton Valider qu'il faut aller chercher." },
        { do: "Garder le code saisi en cas d'erreur, pour voir la faute de frappe.", dont: "Effacer les cases après une erreur : on ne voit plus ce qu'on a saisi." },
        { do: "Dire où le code a été envoyé.", dont: "« Entrez le code » sans dire lequel." },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
