import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { AuthAppDemo, AuthBackDemo, AuthDesktopDemo, AuthMobileDemo } from "./demo";

const USAGE = [
  ["Inscription, connexion, mot de passe oublié ou nouveau", "Auth : logo, titre centré, Auth Form dans une colonne de 400 px."],
  ["Premier écran d'un parcours, pour donner envie", "Auth avec illustration : le panneau de droite (web, à partir de 1024 px) ou du haut (app)."],
  ["Une étape après la création du compte (profil, situation)", "Step : titre aligné à gauche, boutons Précédent et Continuer."],
  ["Ne pas utiliser pour", "Un écran de l'application elle-même : en-tête Navigation Header, pas de logo de parcours."],
];

const A11Y = [
  ["Titre", "Le titre de l'écran est le h1 (Page Header). Un seul par écran."],
  ["Logo", "Lu « Abby » par les lecteurs d'écran (image nommée), en premier dans l'ordre de lecture."],
  [
    "Illustration",
    "Décorative : alt vide sur l'image ou la Mascotte. Si elle porte une information, la redire dans le texte.",
  ],
  [
    "Retour",
    "Lien (backHref) ou bouton (onBack), avant le titre dans l'ordre de Tab. Sur app, Icon Button nommé par backLabel (« Retour » par défaut).",
  ],
  ["Formulaire", "Celui d'Auth Form : Entrée envoie, le focus va sur le premier champ en erreur."],
  ["Thème", "Le panneau d'illustration suit le thème (rôle illustration : beige en clair, beige foncé en sombre)."],
];

const PROPS = [
  ["platform", "web (défaut : suit la largeur de son conteneur) · app (écran de l'app native)"],
  ["title · subtitle", "Textes du Page Header, centrés"],
  ["illustration", "ReactNode facultatif : image ou Mascotte, sur le fond illustration, réduite pour tenir dans le panneau. Une illustration composée à taille fixe passe par un cadre qui la met à l'échelle (size-full)"],
  ["backHref · onBack", "Destination de retour explicite : lien ou action (backHref l'emporte si les deux sont donnés). Absente : pas de retour"],
  ["backLabel", "Nom du retour (défaut : « Retour ») : affiché sur web, lu sur app"],
  ["children", "Le corps de l'écran : un Auth Form (ou, sur l'accueil de l'app, les boutons des fournisseurs)"],
  ["className", "Classes de la racine (ex. min-h-full dans un cadre ; défaut : toute la hauteur de la fenêtre)"],
];

export default function AuthTemplatePage() {
  return (
    <ComponentDoc
      group="Templates"
      title="Auth"
      intro="L'écran type de l'inscription et de la connexion : logo, titre centré, Auth Form dans une colonne de 400 px, illustration facultative. Le retour, quand il existe, mène à une destination écrite par l'écran, jamais à l'historique du navigateur."
      usage={USAGE}
      variants={{
        description:
          "Web : la mise en page suit la largeur du conteneur. Moins de 768 px : logo en haut, colonne pleine largeur, pas d'illustration. À partir de 768 px : colonne centrée dans la page, horizontalement et verticalement, logo en haut à gauche. À partir de 1152 px, avec illustration : deux moitiés.",
        children: (
          <div className="flex flex-col gap-6">
            <AuthDesktopDemo illustration />
            <AuthDesktopDemo illustration={false} />
            <Preview
              code={`<AuthTemplate
  title="Démarrez maintenant"
  subtitle="Sans carte de crédit, sans engagement"
  illustration={<Mascotte expression="content" size="xl" />}
>
  <AuthForm …>…</AuthForm>
</AuthTemplate>`}
              className="items-start justify-center"
            >
              <div className="flex w-full max-w-97.5 flex-col items-center gap-2">
                <AuthMobileDemo />
                <p className="text-body-sm text-muted-foreground">Web mobile</p>
              </div>
              <div className="flex w-full max-w-97.5 flex-col items-center gap-2">
                <AuthAppDemo />
                <p className="text-body-sm text-muted-foreground">App (platform=&quot;app&quot;)</p>
              </div>
            </Preview>
          </div>
        ),
      }}
      extras={[
        {
          title: "Retour",
          description:
            "Le retour mène à l'écran précédent du parcours, écrit par l'écran : backHref (un lien) ou onBack (une action). Sur web, un bouton discret au-dessus du titre ; sur app, la flèche en haut à gauche. Sans destination, pas de retour : le premier écran d'un parcours n'en a pas.",
          children: <AuthBackDemo />,
        },
      ]}
      content={
        <>
          Titre : ce que la personne fait ici, à l&apos;impératif ou en promesse (« Démarrez maintenant »), sans point
          final. Sous-titre : une réassurance courte. Retour : la destination quand elle n&apos;est pas évidente
          (« Retour à la connexion »).
        </>
      }
      doDont={[
        {
          do: "Écrire la destination du retour : backHref=\"/connexion\".",
          dont: "Revenir à la page précédente de l'historique : elle peut être hors du parcours, ou absente.",
        },
        {
          do: "Une seule illustration, décorative, sur le premier écran du parcours.",
          dont: "Une illustration qui porte une information absente du texte.",
        },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
