import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { StepAppDemo, StepDesktopDemo, StepIllustrationDemo, StepMobileDemo } from "./demo";

const USAGE = [
  ["Une étape d'un parcours : profil, situation, recherche d'entreprise", "Step : titre à gauche, contenu, Précédent et Continuer."],
  ["Une étape qui donne envie (la première après l'inscription)", "Step avec illustration : panneau à droite à partir de 1024 px, colonne de 400 px."],
  ["Inscription, connexion, mot de passe", "Auth : titre centré, Auth Form."],
  ["La fin d'un parcours, une offre à accepter", "Offer : titre de marque, contenu large, actions en haut à droite."],
];

const A11Y = [
  ["Titre", "Le titre de l'étape est le h1 (Page Header sur web, Navigation Header sur app). Un seul par écran."],
  [
    "Retour",
    "Web : bouton Précédent, premier de l'Action Bar, lien (backHref) ou bouton (onBack). App : Icon Button en haut à gauche, nommé par backLabel (« Retour » par défaut).",
  ],
  [
    "Ordre des boutons",
    "Les actions s'écrivent une fois, dans l'ordre du web. Sur app, elles sont remises dans l'ordre de l'app dans le code, pas seulement à l'écran : Tab parcourt la pile de haut en bas, l'action principale d'abord.",
  ],
  [
    "Formulaire",
    "Le bouton Continuer est hors du formulaire (dans l'Action Bar) : relié par form=\"<id>\", il envoie le formulaire, et Entrée dans un champ aussi.",
  ],
  ["Illustration", "Décorative : alt vide sur le Picto ou la Mascotte."],
];

const PROPS = [
  ["platform", "web (défaut : suit la largeur de son conteneur) · app (écran de l'app native)"],
  ["title · subtitle", "Textes de l'en-tête : Page Header sur web, Navigation Header stack sur app"],
  ["actions", "Boutons, dans l'ordre du web (principal en dernier). Sur app : Action Bar collée en bas, ordre de l'app"],
  ["backHref · onBack", "Destination de retour explicite : lien ou action. Absente : pas de retour"],
  ["backLabel", "Nom du retour (défaut : « Précédent » sur web, « Retour » sur app)"],
  ["headerActions", "App seulement : action à droite de l'en-tête (« Passer »)"],
  ["illustration", "Web seulement : panneau à droite à partir de 1024 px ; la colonne passe de 560 à 400 px"],
  ["children", "Le contenu de l'étape : Form, liste d'Item…"],
  ["className", "Classes de la racine (ex. min-h-full dans un cadre ; défaut : toute la hauteur de la fenêtre)"],
];

export default function StepTemplatePage() {
  return (
    <ComponentDoc
      group="Templates"
      title="Step"
      intro="L'écran type d'une étape de parcours : logo, titre aligné à gauche, contenu dans une colonne de 560 px, boutons Précédent et Continuer. Le retour mène à l'étape précédente, écrite par l'écran, jamais à l'historique du navigateur."
      usage={USAGE}
      variants={{
        description:
          "Web : la mise en page suit la largeur du conteneur. Moins de 768 px : logo en haut, colonne pleine largeur, boutons alignés à droite sous le contenu. À partir de 768 px : colonne centrée sous le logo. À partir de 1152 px, avec illustration : deux moitiés, colonne centrée horizontalement et verticalement. App : retour en haut, grand titre qui se replie au défilement, boutons collés en bas.",
        children: (
          <div className="flex flex-col gap-6">
            <StepDesktopDemo />
            <Preview
              code={`<StepTemplate
  title="Faisons connaissance"
  subtitle="Votre nom apparaîtra sur vos factures."
  backHref="/onboarding/verification"
  actions={<Button type="submit" form="profil">Continuer</Button>}
>
  <Form id="profil" onSubmit={…}>…</Form>
</StepTemplate>`}
              className="items-start justify-center"
            >
              <div className="flex w-full max-w-97.5 flex-col items-center gap-2">
                <StepMobileDemo />
                <p className="text-body-sm text-muted-foreground">Web mobile</p>
              </div>
              <div className="flex w-full max-w-97.5 flex-col items-center gap-2">
                <StepAppDemo />
                <p className="text-body-sm text-muted-foreground">App (platform=&quot;app&quot;), avec « Passer »</p>
              </div>
            </Preview>
          </div>
        ),
      }}
      extras={[
        {
          title: "Avec illustration",
          description:
            "Pour une étape qui donne envie : le panneau d'illustration à droite, comme Auth, à partir de 1024 px. La colonne passe à 400 px. Ici, un choix qui fait avancer d'un clic : pas de Continuer, Précédent seul.",
          children: <StepIllustrationDemo />,
        },
      ]}
      states={{
        description:
          "Sans actions ni retour, pas d'Action Bar. Sur app, sans retour, la place de la flèche reste vide : le titre ne bouge pas d'un écran à l'autre.",
        children: null,
      }}
      content={
        <>
          Titre : la question de l&apos;étape (« Où en êtes-vous ? ») ou ce qu&apos;on y fait (« Faisons
          connaissance »), sans point final. Sous-titre : pourquoi on le demande. Boutons : « Précédent » et
          « Continuer », sauf quand l&apos;action dit mieux ce qui se passe (« Rechercher »).
        </>
      }
      doDont={[
        {
          do: "Écrire l'étape précédente : backHref=\"/onboarding/profil\".",
          dont: "Revenir à la page précédente de l'historique : un lien ouvert depuis un e-mail n'en a pas.",
        },
        {
          do: "Passer les actions dans l'ordre du web, une seule fois.",
          dont: "Écrire une seconde liste de boutons pour l'app, ou les retourner à la main.",
        },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
