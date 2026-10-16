import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { ForgotPasswordDemo, SignInDemo, SignUpDemo } from "./demo";

const USAGE = [
  ["Inscription", "Connexion Google + e-mail + mot de passe + mention légale + lien « Déjà un compte ? »."],
  ["Connexion", "Connexion Google + e-mail + mot de passe + lien « Mot de passe oublié ? » + lien vers l'inscription."],
  ["Mot de passe oublié", "Un seul champ, sans connexion tierce."],
  ["Ne pas utiliser pour", "Une étape après la création du compte (profil, SIRET) → Form dans un Step."],
];

const A11Y = [
  ["Champs", "Chaque champ est un Field : libellé visible, erreur annoncée et reliée au champ, autocomplete adapté (email, new-password, current-password) pour que le navigateur remplisse."],
  ["Connexion tierce", "Bouton avec le nom du fournisseur : « Continuer avec Google », pas seulement le logo."],
  ["Ordre", "Connexion tierce, « OU », champs, bouton, bascule, mention légale : l'ordre de lecture et de tabulation."],
  ["Envoi", "Un vrai formulaire : Entrée dans un champ l'envoie ; en erreur, le focus va sur le premier champ à corriger. Si le bouton est dans l'Action Bar, hors du formulaire, le relier par form=\"<id>\" pour garder Entrée."],
];

const PROPS = [
  ["social", "Boutons de connexion tierce (SocialButton), suivis du séparateur « OU »"],
  ["children", "Les champs (Field), le moins possible"],
  ["inlineLink", "Lien à droite sous les champs : « Mot de passe oublié ? »"],
  ["submit", "Bouton d'envoi pleine largeur ; dans un template avec Action Bar, l'y mettre plutôt, relié par form=\"<id>\""],
  ["redirect", "Bascule vers l'autre écran : texte + Button variant=\"link\""],
  ["legal", "Mention légale avec les liens CGU et confidentialité"],
  ["onSubmit · action · noValidate…", "Comme Form (un <form> HTML)"],
];

export default function AuthFormPage() {
  return (
    <ComponentDoc
      group="Organismes"
      title="Auth Form"
      intro="Le corps des écrans d'inscription et de connexion : connexion tierce, séparateur « OU », champs, bascule vers l'autre écran, mention légale."
      usage={USAGE}
      variants={{
        description: "Un seul composant : ses emplacements composent chaque écran. Essayez d'envoyer sans rien remplir.",
        children: (
          <Preview
            className="grid items-start gap-10 lg:grid-cols-2"
            code={`<AuthForm
  social={<SocialButton provider="Google Colors" />}
  submit={<Button type="submit">Créer un compte gratuitement</Button>}
  redirect={<>Déjà un compte ? <Button variant="link" asChild><a href="/connexion">Se connecter</a></Button></>}
  legal={<>En vous inscrivant, vous acceptez les <a href="/cgu">conditions générales d'utilisation</a>…</>}
>
  <Field label="Adresse e-mail"><Input type="email" autoComplete="email" /></Field>
  <Field label="Mot de passe" hint="8 caractères minimum"><Input type="password" autoComplete="new-password" /></Field>
</AuthForm>`}
          >
            <div className="flex flex-col gap-3">
              <p className="text-label-sm text-muted-foreground">Inscription</p>
              <SignUpDemo />
            </div>
            <div className="flex flex-col gap-3">
              <p className="text-label-sm text-muted-foreground">Connexion</p>
              <SignInDemo />
            </div>
          </Preview>
        ),
      }}
      extras={[
        {
          title: "Mot de passe oublié",
          description: "Un seul champ, sans connexion tierce, avec un lien pour revenir à la connexion.",
          children: (
            <Preview code={`<AuthForm submit={<Button type="submit">Recevoir le lien</Button>} redirect={…}>
  <Field label="Adresse e-mail">…</Field>
</AuthForm>`}>
              <ForgotPasswordDemo />
            </Preview>
          ),
        },
      ]}
      states={{
        description: "Le composant n'a pas d'état propre : chaque champ porte le sien (erreur, désactivé). La largeur suit le conteneur, 400 px au plus ; 24 px entre chaque bloc.",
        children: (
          <Preview className="justify-center bg-surface-subtle">
            <div className="w-full max-w-90 rounded-2xl bg-background p-6">
              <SignInDemo />
            </div>
          </Preview>
        ),
      }}
      content="Libellés de champs courts : « Adresse e-mail », « Mot de passe ». Le bouton dit ce qui se passe : « Créer un compte gratuitement », « Se connecter ». La mention légale tient en une phrase, avec les liens vers les CGU et la politique de confidentialité."
      doDont={[
        { do: "Le minimum de champs pour l'écran : e-mail et mot de passe.", dont: "Tous les champs « au cas où » : chaque champ en plus coûte des inscriptions." },
        { do: "La connexion Google en premier, puis « OU » et l'e-mail.", dont: "La connexion tierce sous le bouton d'envoi : on ne la voit plus." },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
