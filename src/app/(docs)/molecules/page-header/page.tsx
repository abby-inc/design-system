import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { PageHeader } from "@/components/ui/page-header";

const USAGE = [
  ["Titre d'un écran Auth, Step, Success", "align left sur web et dans une étape ; center sur app, en auth, à l'accueil et au succès de fin de parcours."],
  ["Ne pas utiliser pour", "Un en-tête de page avec retour, icône ou actions → Navigation Header."],
];

const A11Y = [
  ["Niveau", "Le titre est le h1 de l'écran, un seul par écran (prop as pour un autre niveau). Dans cette page de doc, les aperçus utilisent h3."],
  ["Sous-titre", "Texte simple, lu après le titre."],
  ["Contraste", "Titre en foreground, sous-titre en muted-foreground : au moins 4,5:1 sur background, en clair et en sombre."],
];

const PROPS = [
  ["align", "left (défaut) · center"],
  ["title", "Texte du titre (heading-lg, foreground)"],
  ["subtitle", "Texte facultatif (body-md, muted-foreground) ; absent = pas de sous-titre"],
  ["as", "h1 (défaut) · h2 · h3"],
];

export default function PageHeaderPage() {
  return (
    <ComponentDoc
      group="Molécules"
      title="Page Header"
      intro="Le titre d'un écran de parcours, et une phrase qui l'explique."
      usage={USAGE}
      variants={{
        description: "Left pour les étapes, Center pour l'accueil et la fin.",
        children: (
          <Preview
            className="items-start gap-10"
            code={`<PageHeader title="Créez votre compte" subtitle="Deux minutes suffisent, sans carte bancaire." />

<PageHeader align="center" title="Bienvenue sur Abby" subtitle="Facturez, déclarez, encaissez au même endroit." />`}
          >
            <div className="max-w-100 min-w-0 flex-1 basis-72">
              <PageHeader as="h3" title="Créez votre compte" subtitle="Deux minutes suffisent, sans carte bancaire." />
            </div>
            <div className="max-w-100 min-w-0 flex-1 basis-72">
              <PageHeader
                as="h3"
                align="center"
                title="Bienvenue sur Abby"
                subtitle="Facturez, déclarez, encaissez au même endroit."
              />
            </div>
          </Preview>
        ),
      }}
      extras={[
        {
          title: "Sans sous-titre",
          description: "Le sous-titre est facultatif : sans lui, le titre reste seul.",
          children: (
            <Preview code={`<PageHeader title="Votre compte est prêt" />`}>
              <div className="mx-auto w-full max-w-100">
                <PageHeader as="h3" title="Votre compte est prêt" />
              </div>
            </Preview>
          ),
        },
      ]}
      states={{
        description: "Largeur du parent : le texte passe à la ligne, sans couper ni tronquer.",
        children: (
          <Preview>
            <div className="mx-auto w-full max-w-80">
              <PageHeader
                as="h3"
                title="Votre première facture est envoyée à votre client"
                subtitle="Vous serez prévenu dès qu'il l'aura ouverte, puis quand il l'aura payée."
              />
            </div>
          </Preview>
        ),
      }}
      content={
        <>
          Titre : la question ou la promesse de l&apos;écran, sans point final. Sous-titre : une phrase qui dit pourquoi
          ou ce qui suit.
        </>
      }
      doDont={[
        {
          do: "Un titre court, une phrase qui explique.",
          dont: "Un titre de deux lignes qui raconte tout : le sous-titre est là pour ça.",
        },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
