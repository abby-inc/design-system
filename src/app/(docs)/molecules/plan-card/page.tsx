import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { Button } from "@/components/ui/button";
import { PlanCard } from "@/components/ui/plan-card";

const USAGE = [
  ["Choisir une formule", "2 à 4 Plan Card côte à côte (web) ou empilées (mobile), avec la même structure."],
  ["Mettre une formule en avant", "Tone Highlight et un badge (« Le plus choisi ») sur une seule carte."],
  ["Ne pas utiliser pour", "Un contenu générique → Card. Un écran d'offre sans prix → Offer."],
];

const A11Y = [
  [
    "Nom accessible",
    "Le bouton reprend le nom de la formule (« Choisir Business »), pas seulement « Choisir » : ajouter le nom en texte caché (sr-only).",
  ],
  ["Titre", "Le nom de la formule est un titre (h3 par défaut, nameAs pour le régler) : les lecteurs d'écran (logiciels qui lisent la page à voix haute) passent d'une formule à l'autre."],
  ["Prix", "Lu en entier avec sa période : écrire « 9 € HT par mois » plutôt que « 9 €/m »."],
  ["Mise en avant", "Le badge dit pourquoi la formule est mise en avant ; la couleur seule ne suffit pas."],
  ["Inclus", "Une vraie liste : le nombre de lignes est annoncé. Les coches sont décoratives."],
  ["Contraste", "Texte d'au moins 4,5:1 sur le fond rose (highlight-soft-foreground)."],
];

const PROPS = [
  ["tone", "neutral (défaut) · highlight"],
  ["name", "Nom de la formule ; nameAs règle le niveau de titre (h3 par défaut)"],
  ["price", "Montant, HT ou TTC dit clairement"],
  ["mention", "Condition sous le prix (facultative)"],
  ["badge", "Pourquoi la formule est mise en avant : Badge Outline md à droite du nom (facultatif)"],
  ["features", "Liste de ce qui est inclus : 3 à 6 lignes"],
  ["action", "Le bouton, pleine largeur (Button Primary md)"],
];

const FEATURES = ["Dossier juridique complet", "Immatriculation auprès du greffe", "Garantie anti-rejet"];

/** Décision du 21/10 : dans une grille, bouton Primary sur la seule formule mise en avant, Outline sur les autres. */
function Choose({ plan, outline = false }: { plan: string; outline?: boolean }) {
  return (
    <Button variant={outline ? "outline" : "primary"}>
      Choisir<span className="sr-only"> la formule {plan}</span>
    </Button>
  );
}

export default function PlanCardPage() {
  return (
    <ComponentDoc
      group="Molécules"
      title="Plan Card"
      intro="Une formule tarifaire à comparer : nom, prix, ce qui est inclus, bouton. Construite sur Card : même surface, mêmes tokens."
      usage={USAGE}
      variants={{
        description: "Neutral pour chaque formule ; Highlight pour la seule formule mise en avant, avec son badge.",
        children: (
          <Preview
            code={`<PlanCard
  tone="highlight"
  badge="Le plus choisi"
  name="Création Essentielle"
  price="89 € HT"
  mention="puis 22,80 €/mois, sans engagement"
  features={["Dossier juridique complet", "Immatriculation auprès du greffe", "Garantie anti-rejet"]}
  action={<Button>Choisir<span className="sr-only"> la formule Création Essentielle</span></Button>}
/>`}
          >
            <div className="grid w-full gap-6 md:grid-cols-2">
              <PlanCard
                name="Création Essentielle"
                price="89 € HT"
                mention="puis 22,80 €/mois, sans engagement"
                features={FEATURES}
                action={<Choose plan="Création Essentielle" outline />}
              />
              <PlanCard
                tone="highlight"
                badge="Le plus choisi"
                name="Création Essentielle"
                price="89 € HT"
                mention="puis 22,80 €/mois, sans engagement"
                features={FEATURES}
                action={<Choose plan="Création Essentielle" />}
              />
            </div>
          </Preview>
        ),
      }}
      extras={[
        {
          title: "Comparer des formules",
          description:
            "Côte à côte sur web, empilées sur mobile. Les cartes d'une rangée gardent la même hauteur : la liste s'étire, le bouton reste en bas. Un seul bouton Primary, sur la formule mise en avant (tone highlight) ; Outline sur les autres.",
          children: (
            <Preview>
              <div className="grid w-full gap-4 lg:grid-cols-3">
                <PlanCard
                  name="Basique"
                  price="0 €"
                  mention="Gratuit, pour toujours"
                  features={["Devis et factures illimités", "Suivi du chiffre d'affaires", "Application mobile"]}
                  action={<Choose plan="Basique" outline />}
                />
                <PlanCard
                  tone="highlight"
                  badge="Le plus choisi"
                  name="Pro"
                  price="9 € HT par mois"
                  mention="Sans engagement"
                  features={[
                    "Tout Basique",
                    "Déclaration URSSAF préremplie",
                    "Relances de factures automatiques",
                    "Compte pro inclus",
                  ]}
                  action={<Choose plan="Pro" />}
                />
                <PlanCard
                  name="Business"
                  price="19 € HT par mois"
                  mention="Sans engagement"
                  features={["Tout Pro", "Plusieurs utilisateurs", "Export comptable"]}
                  action={<Choose plan="Business" outline />}
                />
              </div>
            </Preview>
          ),
        },
      ]}
      states={{
        description:
          "Pas d'état sur la carte : seul le bouton est interactif. Largeur fixe ou étirée par la grille. Le badge est sur la ligne du nom, à droite : le nom prend la place restante et passe à la ligne ; sur une carte très étroite, le badge passe sous le nom.",
        children: (
          <Preview>
            <div className="w-full max-w-64">
              <PlanCard
                tone="highlight"
                badge="Le plus choisi"
                name="Création Premium avec accompagnement"
                price="249 € HT"
                features={FEATURES}
                action={<Choose plan="Création Premium avec accompagnement" />}
              />
            </div>
          </Preview>
        ),
      }}
      content={
        <>
          Nom : le nom commercial de la formule. Prix : le montant et sa période, HT ou TTC dit clairement. Mention : la
          condition utile (« sans engagement »), sur toutes les cartes d&apos;une rangée ou sur aucune, pour que les filets
          restent alignés. Inclus : 3 à 6 lignes, de même forme dans toutes les cartes, pour que
          la comparaison se fasse ligne à ligne.
        </>
      }
      doDont={[
        {
          do: "Une seule formule en Highlight, avec un badge qui dit pourquoi.",
          dont: "Deux formules en Highlight : plus rien n'est mis en avant.",
        },
        {
          do: "Les mêmes lignes, dans le même ordre, d'une carte à l'autre.",
          dont: "Des listes de longueurs et de formes différentes : on ne peut plus comparer.",
        },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
