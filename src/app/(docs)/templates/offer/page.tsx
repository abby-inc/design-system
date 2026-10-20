import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { OfferAppDemo, OfferDesktopDemo, OfferMobileDemo } from "./demo";

const USAGE = [
  ["Fin d'un parcours : une offre à accepter ou à refuser (essai Business)", "Offer : titre de marque, blocs de l'offre, deux actions."],
  ["Une étape avec un formulaire ou un choix", "Step."],
  ["Un prix à payer, un moyen de paiement", "Paywall (à venir) : l'offre ne montre pas de prix."],
];

const A11Y = [
  ["Titre", "Les deux lignes forment un seul h1 (Page Header), lu d'une traite."],
  [
    "Actions",
    "Écrites une fois, dans l'ordre du web. Desktop : en haut à droite, après le titre dans l'ordre de Tab. Mobile et app : collées en bas, remises dans l'ordre de l'app dans le code (principal en premier). La forme cachée est en display: none : jamais lue deux fois. Les boutons sont rendus deux fois : pas d'id dessus.",
  ],
  ["Retour", "Lien (backHref) ou bouton (onBack), Précédent sur web, Icon Button « Retour » sur app. Absent par défaut sur app (Figma)."],
  ["Blocs", "Donner un titre (CardTitle as=\"h2\") aux Card qui en ont un, pour parcourir la page par titres. Les coches des avantages sont décoratives."],
];

const PROPS = [
  ["platform", "web (défaut : suit la largeur de son conteneur) · app (écran de l'app native)"],
  ["title", "Première ligne du titre, en Averta"],
  ["titleAccent", "Seconde ligne, en typo de marque italique. Facultative"],
  ["actions", "Boutons, dans l'ordre du web (principal en dernier)"],
  ["backHref · onBack", "Destination de retour explicite : lien ou action (backHref l'emporte). Absente : pas de retour. Sur mobile web, Précédent s'ajoute en dernier dans la barre du bas"],
  ["backLabel", "Nom du retour (défaut : « Précédent » sur web, « Retour » sur app)"],
  ["children", "Les blocs de l'offre : trois colonnes sur desktop, empilés sur mobile"],
  ["className", "Classes de la racine (ex. min-h-full dans un cadre ; défaut : toute la hauteur de la fenêtre)"],
];

export default function OfferTemplatePage() {
  return (
    <ComponentDoc
      group="Templates"
      title="Offer"
      intro="L'écran type de l'offre en fin de parcours : titre de marque sur deux lignes, blocs de l'offre sur trois colonnes, actions à côté du titre. Le retour, quand il existe, mène à une destination écrite par l'écran."
      usage={USAGE}
      variants={{
        description:
          "Web : la mise en page suit la largeur du conteneur. À partir de 768 px : zone de 970 px, actions en haut à droite, trois colonnes ; si le titre et les actions ne tiennent pas sur une ligne, les actions passent dessous, à droite. En dessous de 768 px : blocs empilés dans l'ordre du code, actions collées en bas, pleine largeur. App : sans logo ni retour par défaut, actions collées en bas.",
        children: (
          <div className="flex flex-col gap-6">
            <OfferDesktopDemo />
            <Preview
              code={`<OfferTemplate
  title="Pendant 14 jours,"
  titleAccent="le meilleur d'Abby, offert."
  backHref="/onboarding/situation"
  actions={<>
    <Button variant="link">Rester sur la version gratuite</Button>
    <Button>Activer mes 14 jours offerts</Button>
  </>}
>
  <Testimonial … />
  <div className="flex flex-col gap-4"><Card …/><Card …/></div>
  <Card …/>
</OfferTemplate>`}
              className="items-start justify-center"
            >
              <div className="flex w-full max-w-97.5 flex-col items-center gap-2">
                <OfferMobileDemo />
                <p className="text-body-sm text-muted-foreground">Web mobile</p>
              </div>
              <div className="flex w-full max-w-97.5 flex-col items-center gap-2">
                <OfferAppDemo />
                <p className="text-body-sm text-muted-foreground">App (platform=&quot;app&quot;)</p>
              </div>
            </Preview>
          </div>
        ),
      }}
      content={
        <>
          Titre : la promesse, en deux temps (« Pendant 14 jours, » puis « le meilleur d&apos;Abby, offert. »). Actions :
          le verbe de ce qui se passe (« Activer mes 14 jours offerts »), et une sortie claire en lien (« Rester sur la
          version gratuite »). Pas de prix sur cet écran.
        </>
      }
      doDont={[
        {
          do: "Trois blocs au plus sur desktop, un par colonne (un div pour empiler deux Card).",
          dont: "Une grille de six blocs : l'offre se lit en un coup d'œil.",
        },
        {
          do: "Écrire la destination du retour : backHref=\"/onboarding/situation\".",
          dont: "Revenir à la page précédente de l'historique.",
        },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
