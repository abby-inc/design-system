import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { SuccessAppDemo, SuccessDesktopDemo, SuccessMobileDemo, SuccessSummaryDemo } from "./demo";

const USAGE = [
  ["Un paiement confirmé, un parcours terminé (« Tout est prêt »)", "Success : visuel, titre centré, une action pour continuer."],
  ["Une fin de parcours qui récapitule ce qui a été recueilli", "Success avec un récapitulatif en children (liste d'Item)."],
  ["Une offre à accepter ou à refuser", "Offer."],
  ["Une confirmation dans un écran qui continue (enregistré, envoyé)", "Toast : pas d'écran entier pour une petite réussite."],
];

const A11Y = [
  ["Titre", "Le titre est le h1 (Page Header), centré. Un seul par écran."],
  ["Visuel", "Décoratif : la Mascotte et les Picto n'ont pas de nom (alt vide). Le titre dit la réussite."],
  [
    "Ordre des boutons",
    "Les actions s'écrivent une fois, dans l'ordre du web. Sur app, elles sont remises dans l'ordre de l'app dans le code, pas seulement à l'écran : Tab parcourt la pile de haut en bas, l'action principale d'abord.",
  ],
  [
    "Mouvement",
    "Le texte et les actions montent de 8 px en fondu (300 ms, ease-out) après revealDelay. « Réduire les animations » : fondu de 150 ms, sans déplacement. Les boutons sont dans le DOM dès le début : un lecteur d'écran les trouve pendant le délai.",
  ],
  ["Retour", "Aucun : l'écran mène à la suite. Le bouton retour du navigateur ou le geste de l'app restent possibles."],
];

const PROPS = [
  ["platform", "web (défaut : suit la largeur de son conteneur) · app (écran de l'app native)"],
  ["visual", "Mascotte, composition de Picto. App : plein cadre sur fond highlight. Web : au-dessus du titre, sans fond"],
  ["title · subtitle", "Textes de l'en-tête, centrés (Page Header)"],
  ["actions", "Boutons, dans l'ordre du web (principal en dernier). Web : centrés sous le texte. App : collés en bas, pleine largeur, ordre de l'app ; les passer en size=\"lg\""],
  ["children", "Contenu en plus, sous le titre : récapitulatif (liste d'Item), mention"],
  ["revealDelay", "Délai avant l'entrée du texte et des actions, en ms (défaut : 0). Laisse jouer l'animation du visuel"],
  ["className", "Classes de la racine (ex. min-h-full dans un cadre ; défaut : toute la hauteur de la fenêtre)"],
];

export default function SuccessTemplatePage() {
  return (
    <ComponentDoc
      group="Templates"
      title="Success"
      intro="L'écran type d'une réussite : un visuel, un titre centré, une phrase sur ce qui suit, une action pour continuer. Pas de retour : ce qui est fait est fait, l'écran mène à la suite."
      usage={USAGE}
      variants={{
        description:
          "Web : logo en haut à gauche, colonne de 560 px centrée en largeur et en hauteur (dès le mobile), visuel au-dessus du titre, actions côte à côte et centrées. App : le visuel remplit le haut de l'écran sur fond highlight (rose, dans les deux thèmes), sous la barre d'état ; le texte centré suit ; les actions sont collées en bas, pleine largeur.",
        children: (
          <div className="flex flex-col gap-6">
            <SuccessDesktopDemo />
            <Preview
              code={`<SuccessTemplate
  platform="app"
  revealDelay={700}
  visual={<Mascotte expression="fier" size="lg" />}
  title="Tout est prêt"
  subtitle="Votre entreprise est configurée."
  actions={<>
    <Button variant="secondary" size="lg">Plus tard</Button>
    <Button size="lg">Créer ma première facture</Button>
  </>}
/>`}
              className="items-start justify-center"
            >
              <div className="flex w-full max-w-97.5 flex-col items-center gap-2">
                <SuccessMobileDemo />
                <p className="text-body-sm text-muted-foreground">Web mobile</p>
              </div>
              <div className="flex w-full max-w-97.5 flex-col items-center gap-2">
                <SuccessAppDemo />
                <p className="text-body-sm text-muted-foreground">App (platform=&quot;app&quot;), revealDelay de 700 ms</p>
              </div>
            </Preview>
          </div>
        ),
      }}
      extras={[
        {
          title: "Avec récapitulatif",
          description:
            "Pour une fin de parcours qui montre ce qui a été recueilli : une liste d'Item en children, entre le titre et les actions. Le visuel passe en taille md pour laisser la place au contenu.",
          children: <SuccessSummaryDemo />,
        },
      ]}
      states={{
        description:
          "Entrée : le visuel est là tout de suite (il porte sa propre animation, si besoin) ; le texte et les actions montent après revealDelay. Sans visuel, sur app, le texte se centre dans l'écran. Sans actions, pas d'Action Bar : la marge du bas tient compte de la zone sûre.",
        children: null,
      }}
      content={
        <>
          Titre : ce qui vient de réussir, court (« Tout est prêt », « Pro, c&apos;est payé. »). Sous-titre : ce qui
          suit, en une phrase. Action : où l&apos;on va (« Continuer dans l&apos;app », « Créer ma première facture »),
          pas « OK ».
        </>
      }
      doDont={[
        {
          do: "Dire où mène l'action : « Continuer dans l'app ».",
          dont: "Un « OK » ou « Fermer » qui ne dit pas la suite.",
        },
        {
          do: "Régler revealDelay sur la durée de l'animation du visuel.",
          dont: "Faire attendre le texte plus d'une seconde : l'écran paraît figé.",
        },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
