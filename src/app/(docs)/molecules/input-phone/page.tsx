import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { Field } from "@/components/ui/field";
import { InputPhone } from "@/components/ui/input-phone";
import { InputPhoneDemo, InputPhoneFormatsDemo, InputPhonePhoneDemo } from "./demo";

const USAGE = [
  ["Utiliser pour", "Un numéro de téléphone, avec le choix de l'indicatif pays."],
  ["Dans un formulaire", "Toujours dans un Field : le libellé vise le numéro, l'indicatif a son propre nom."],
  ["Ne pas utiliser pour", "Un code reçu par SMS → Input OTP."],
];

const A11Y = [
  ["Saisie", "Champ de type téléphone : le clavier numérique s'ouvre sur mobile, et le navigateur propose le numéro enregistré (autocomplete=\"tel-national\")."],
  ["Indicatif", "La liste des pays est nommée « Indicatif pays », suivie du pays choisi, pour les lecteurs d'écran (logiciels qui lisent la page à voix haute). Elle s'ouvre avec Entrée, Espace ou flèche bas ; une lettre saute au pays."],
  ["Sur mobile", "La liste s'ouvre en Modal Stack plein écran, nommée « Indicatif pays », avec la croix « Fermer ». Le focus va sur le pays choisi ; flèches, une lettre, Entrée choisit et ferme ; Échap ou la croix ferment sans changer. Le focus revient ensuite à l'indicatif."],
  ["Libellé et message", "Le libellé du Field et son message sont reliés au numéro. En erreur, indicatif et numéro passent en rouge ensemble."],
  ["Formatage", "Les espaces sont ajoutés pendant la saisie, au format du pays, sans déplacer le curseur ; Retour arrière sur un espace efface le chiffre d'avant. Une frappe en trop sur un numéro complet est refusée, et le message sous le champ dit pourquoi."],
  ["Numéro trop long", "Un numéro collé (ou rempli automatiquement) qui dépasse le maximum du pays est coupé, et le message sous le champ devient « Numéro trop long : 10 chiffres au maximum » (le nombre suit le pays) jusqu'à la saisie suivante. Il est annoncé aux lecteurs d'écran par une région status (role=\"status\"), toujours présente. Un message d'erreur reste prioritaire : il ne change pas, l'annonce passe quand même."],
  ["Coller", "« 06.12.34.56.78 » garde les chiffres. Trop de chiffres : le numéro est coupé et le message le dit (voir Numéro trop long). « +33 6 12 34 56 78 », « 0033… » ou « +33 (0)6… » est remis au format national, et le pays suit l'indicatif collé. « 6 12 34 56 78 », collé ou rempli automatiquement sans son 0 de tête, le retrouve : « 06 12 34 56 78 »."],
];

const PROPS = [
  ["value · defaultValue", "Chiffres du numéro national, sans espaces"],
  ["country · defaultCountry", "Code ISO du pays : « FR » par défaut"],
  ["onCountryChange", "Appelé avec le code du pays choisi"],
  ["onValueChange", "Appelé avec { country, number, e164 } à chaque saisie"],
  ["countries", "Pays proposés : PHONE_COUNTRIES par défaut (France d'abord). Chaque pays : code, name, dial, flag, max (chiffres au plus), trunk (0 de tête), groups (motif d'affichage, par deux sans motif)"],
  ["name", "Envoie le numéro international (+33612345678) dans un champ caché"],
  ["invalid · disabled · required", "Posés tout seuls par Field ; comme un champ HTML"],
  ["placeholder", "Exemple au format attendu : « 06 12 34 56 78 »"],
  ["presentation", "Liste des indicatifs. auto (défaut : sous le champ à partir de 640 px ; en dessous, feuille du bas jusqu'à 4 pays, Modal Stack au-delà) · dialog · sheet · stack"],
  ["container", "Feuille du bas et Modal Stack : où les monter (défaut : body)"],
];

export default function InputPhonePage() {
  return (
    <ComponentDoc
      group="Molécules"
      title="Input Phone"
      intro="Numéro de téléphone : indicatif pays avec son drapeau, puis le numéro, formaté pendant la saisie au format du pays."
      usage={USAGE}
      variants={{
        description: "Vide (exemple au format attendu), puis rempli. L'indicatif est préréglé sur France (+33). Une seule taille, 42 px de haut, comme Input.",
        children: (
          <Preview
            className="grid items-start gap-8 sm:grid-cols-2"
            code={`<Field label="Numéro de téléphone">
  <InputPhone name="telephone" placeholder="06 12 34 56 78" />
</Field>`}
          >
            <Field label="Numéro de téléphone">
              <InputPhone name="telephone" placeholder="06 12 34 56 78" />
            </Field>
            <Field label="Numéro de téléphone">
              <InputPhone name="telephone-rempli" defaultValue="0612345678" />
            </Field>
          </Preview>
        ),
      }}
      extras={[
        {
          title: "Formatage et indicatif",
          description: "Tapez un numéro : il se range au format du pays. Collez « +32 470 12 34 56 » : le pays passe sur la Belgique, et le numéro s'affiche « 0470 12 34 56 ». Collez « 06 12 34 56 78 90 » : le numéro est coupé à 10 chiffres et le message sous le champ le dit. Changez de pays : le numéro envoyé suit l'indicatif, et revenir au pays d'avant ne perd aucun chiffre.",
          children: (
            <Preview code={`<InputPhone onValueChange={({ e164 }) => …} />  // « +33612345678 »`}>
              <InputPhoneDemo />
            </Preview>
          ),
        },
        {
          title: "Format de chaque pays",
          description:
            "Chaque pays a son motif de groupement (groups, dans PHONE_COUNTRIES), celui du mobile, le plus courant : 06 12 34 56 78 en France, 0470 12 34 56 en Belgique, 079 123 45 67 en Suisse, 0151 23456789 en Allemagne, 07700 900123 au Royaume-Uni, 514 555 0123 au Canada et aux États-Unis. Un pays sans motif se range par deux.",
          children: (
            <Preview code={`{ code: "BE", name: "Belgique", dial: "32", flag: "Belgium", max: 10, trunk: true, groups: [4, 2, 2, 2] }`}>
              <InputPhoneFormatsDemo />
            </Preview>
          ),
        },
        {
          title: "Sur mobile",
          description:
            "Sous 640 px (web et app), la liste des indicatifs s'ouvre en Modal Stack plein écran : « Indicatif pays » en titre, la croix « Fermer », puis un pays par ligne, drapeau, nom et indicatif sur la même ligne, le choisi coché à droite. Un choix ferme et rend la main au champ. Avec 4 pays ou moins (prop countries), une feuille du bas. Ici, presentation=\"stack\" impose la forme dans l'écran du téléphone.",
          children: (
            <Preview
              code={`<Field label="Numéro de téléphone">
  <InputPhone placeholder="06 12 34 56 78" />  {/* presentation="auto" par défaut */}
</Field>`}
            >
              <InputPhonePhoneDemo />
            </Preview>
          ),
        },
      ]}
      states={{
        description: "Erreur : indicatif, numéro et message en rouge. Désactivé : tout est grisé.",
        children: (
          <Preview
            className="grid items-start gap-8 sm:grid-cols-2"
            code={`<Field label="Numéro de téléphone" error="Le numéro doit compter 10 chiffres : 06 12 34 56 78">
  <InputPhone defaultValue="061234" />
</Field>`}
          >
            <Field label="Numéro de téléphone" error="Le numéro doit compter 10 chiffres : 06 12 34 56 78">
              <InputPhone defaultValue="061234" />
            </Field>
            <Field label="Numéro de téléphone" disabled>
              <InputPhone defaultValue="0612345678" />
            </Field>
          </Preview>
        ),
      }}
      content="Placeholder au format attendu du pays : « 06 12 34 56 78 ». Un numéro trop long : « Numéro trop long : 10 chiffres au maximum », posé tout seul par le composant. L'erreur dit ce qui manque : « Le numéro doit compter 10 chiffres », pas « Numéro invalide »."
      doDont={[
        { do: "Indicatif séparé, préréglé selon le pays.", dont: "Demander l'indicatif dans le même champ que le numéro." },
        { do: "Accepter le numéro comme on le tape, avec ou sans espaces.", dont: "Refuser « 06.12.34.56.78 » : les points sont retirés tout seuls." },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
