import { FileText, SearchX, Upload } from "lucide-react";
import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { Button } from "@/components/ui/button";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { Empty, EmptyActions, EmptyContent, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Picto } from "@/components/ui/picto";

const USAGE = [
  ["Quand il n'y a rien à montrer", "Dire pourquoi, et quoi faire. Empty remplace la liste tant qu'elle est vide."],
  ["Liste encore vide", "Decorative Icon, titre et phrase, bouton « Créer »."],
  ["Recherche sans résultat", "Sans bouton, ou un lien « Effacer les filtres »."],
  ["Zone de dépôt ou à remplir", "Variante Dashed."],
  ["Ne pas utiliser pour", "Une erreur → Alert. Un chargement → Spinner (ou Skeleton, à venir)."],
];

const A11Y = [
  [
    "Titre",
    "EmptyTitle est un h3 par défaut : le régler (as) sur le niveau de titre de la zone, pour que les lecteurs d'écran (logiciels qui lisent la page à voix haute) la trouvent. h1 quand l'état vide est tout le contenu d'un écran qui n'a pas d'autre titre : une page a toujours un h1, et un seul.",
  ],
  ["Illustration", "Décorative : Decorative Icon, Picto et Mascotte sont cachés aux lecteurs d'écran (alt vide)."],
  ["Action", "Un seul bouton principal, au libellé explicite (« Créer une facture », pas « Créer »)."],
  [
    "Apparition",
    "Si l'état vide apparaît après une action (filtre, recherche), l'annoncer : le placer dans un conteneur aria-live=\"polite\" déjà présent dans la page avant l'action (une zone ajoutée en même temps que son contenu n'est pas lue).",
  ],
];

const PROPS = [
  ["variant", "ghost (défaut) · outline · soft · dashed"],
  ["EmptyMedia", "Illustration : Decorative Icon, Picto ou Mascotte. Facultative : sans elle, le titre ouvre le bloc"],
  ["EmptyContent", "Titre et phrase, centrés, 448 px de large au plus"],
  ["EmptyTitle", 'Ce qui manque, h3 par défaut (as="h1" | "h2" | "h3" | "h4")'],
  ["EmptyDescription", "Comment commencer, en une phrase"],
  ["EmptyActions", "Un Button Primary, éventuellement un second en Outline (facultatif)"],
  ["Lien secondaire", 'Un Button variant="link" placé après EmptyActions'],
];

function Invoices({ variant }: { variant: "ghost" | "outline" | "soft" | "dashed" }) {
  return (
    <Empty variant={variant}>
      <EmptyMedia>
        <DecorativeIcon icon={<FileText />} tone={variant === "soft" ? "primary" : "highlight"} />
      </EmptyMedia>
      <EmptyContent>
        <EmptyTitle>Aucune facture pour l&apos;instant</EmptyTitle>
        <EmptyDescription>Créez votre première facture en deux minutes.</EmptyDescription>
      </EmptyContent>
      <EmptyActions>
        <Button>Créer une facture</Button>
      </EmptyActions>
    </Empty>
  );
}

function Caption({ children }: { children: React.ReactNode }) {
  return <span className="text-center text-body-xs text-muted-foreground">{children}</span>;
}

export default function EmptyPage() {
  return (
    <ComponentDoc
      group="Molécules"
      title="Empty"
      intro="Un état vide : ce qui manque, et comment le remplir. Construit comme celui de shadcn/ui : une illustration, un titre, une phrase, une action."
      usage={USAGE}
      variants={{
        description:
          "Le contour s'accorde à la zone qu'Empty remplace : Ghost dans une page ou une carte, Outline à la place d'une carte ou d'un tableau, Soft en encart gris, Dashed pour une zone à remplir.",
        children: (
          <Preview
            code={`<Empty variant="outline">
  <EmptyMedia><DecorativeIcon icon={<FileText />} tone="highlight" /></EmptyMedia>
  <EmptyContent>
    <EmptyTitle>Aucune facture pour l'instant</EmptyTitle>
    <EmptyDescription>Créez votre première facture en deux minutes.</EmptyDescription>
  </EmptyContent>
  <EmptyActions><Button>Créer une facture</Button></EmptyActions>
</Empty>`}
          >
            <div className="grid w-full gap-6 md:grid-cols-2">
              {(["ghost", "outline", "soft", "dashed"] as const).map((variant) => (
                <div key={variant} className="flex flex-col gap-2">
                  <Invoices variant={variant} />
                  <Caption>{variant}</Caption>
                </div>
              ))}
            </div>
          </Preview>
        ),
      }}
      extras={[
        {
          title: "Deux actions et un lien",
          description:
            "Un bouton Primary, au plus un second en Outline, et un lien secondaire en dessous (importer, en savoir plus).",
          children: (
            <Preview
              code={`<Empty variant="outline">
  …
  <EmptyActions>
    <Button>Créer une facture</Button>
    <Button variant="outline">Importer des factures</Button>
  </EmptyActions>
  <Button variant="link">Comment ça marche ?</Button>
</Empty>`}
            >
              <Empty variant="outline" className="max-w-lg">
                <EmptyMedia>
                  <DecorativeIcon icon={<FileText />} tone="highlight" />
                </EmptyMedia>
                <EmptyContent>
                  <EmptyTitle>Aucune facture pour l&apos;instant</EmptyTitle>
                  <EmptyDescription>Créez votre première facture en deux minutes.</EmptyDescription>
                </EmptyContent>
                <EmptyActions>
                  <Button>Créer une facture</Button>
                  <Button variant="outline">Importer des factures</Button>
                </EmptyActions>
                <Button variant="link">Comment ça marche ?</Button>
              </Empty>
            </Preview>
          ),
        },
        {
          title: "Recherche sans résultat",
          description: "Pas de bouton de création : un lien pour élargir la recherche suffit.",
          children: (
            <Preview>
              <Empty className="max-w-lg">
                <EmptyMedia>
                  <DecorativeIcon icon={<SearchX />} />
                </EmptyMedia>
                <EmptyContent>
                  <EmptyTitle>Aucun client trouvé</EmptyTitle>
                  <EmptyDescription>Vérifiez l&apos;orthographe ou retirez un filtre.</EmptyDescription>
                </EmptyContent>
                <Button variant="link">Effacer les filtres</Button>
              </Empty>
            </Preview>
          ),
        },
        {
          title: "Avec une illustration",
          description:
            "Un Picto à la place de la Decorative Icon pour un écran entier vide (premier usage). Une seule illustration par écran.",
          children: (
            <Preview>
              <div className="grid w-full gap-6 md:grid-cols-2">
                <Empty variant="soft">
                  <EmptyMedia>
                    <Picto name="folder" size={80} />
                  </EmptyMedia>
                  <EmptyContent>
                    <EmptyTitle>Aucun document</EmptyTitle>
                    <EmptyDescription>Vos justificatifs apparaîtront ici dès le premier envoi.</EmptyDescription>
                  </EmptyContent>
                </Empty>
                <Empty variant="dashed">
                  <EmptyMedia>
                    <DecorativeIcon icon={<Upload />} />
                  </EmptyMedia>
                  <EmptyContent>
                    <EmptyTitle>Déposez vos relevés ici</EmptyTitle>
                    <EmptyDescription>PDF ou CSV, 10 Mo au plus.</EmptyDescription>
                  </EmptyContent>
                  <EmptyActions>
                    <Button variant="outline">Choisir un fichier</Button>
                  </EmptyActions>
                </Empty>
              </div>
            </Preview>
          ),
        },
      ]}
      states={{
        description:
          "Pas d'état propre : Empty remplace la liste tant qu'elle est vide et disparaît au premier élément. Il se centre dans la zone qu'il remplace ; ses boutons portent leurs propres états.",
        children: (
          <Preview>
            <div className="w-full">
              <Invoices variant="ghost" />
            </div>
          </Preview>
        ),
      }}
      content={
        <>
          Titre : ce qui manque (« Aucune facture pour l&apos;instant »). Phrase : comment commencer, une seule. Action :
          le verbe de création (« Créer une facture »). Sur fond gris (Soft), aucun élément Soft : Decorative Icon
          Primary.
        </>
      }
      doDont={[
        {
          do: "Dire ce qui manque et proposer de le créer.",
          dont: "Un état vide sans action ni piste : on ne sait pas quoi faire.",
        },
        {
          do: "Une erreur de chargement dans une Alert, avec « Réessayer ».",
          dont: "Un état vide pour masquer une erreur : on croit qu'il n'y a rien.",
        },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
