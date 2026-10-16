import { TriangleAlert, Check, Clock, Sparkles } from "lucide-react";
import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { Badge } from "@/components/ui/badge";

const USAGE = [
  ["Statut d'un objet", "variant=\"soft\" · success / warning / destructive / info (« Payée », « En retard », « Refusée », « En cours »)"],
  ["Catégorie neutre", "variant=\"soft\" ou variant=\"outline\" · neutral"],
  ["Compteur ou alerte forte", "variant=\"solid\" · neutral ou destructive"],
  ["Mise en avant de marque", "variant=\"soft\" tone=\"highlight\" (« Nouveau », « Le plus choisi ») — jamais un statut"],
  ["Ne pas utiliser pour", "une action → Button ; un filtre → Toggle ; un message → Alert"],
];

const A11Y = [
  ["Lecture", "Un lecteur d'écran (logiciel qui lit la page à voix haute) lit le badge comme un texte, avec l'élément qu'il qualifie. On ne peut pas l'atteindre au clavier : il ne déclenche rien."],
  ["Couleur", "Le libellé porte le sens : la couleur seule ne suffit pas."],
  ["Contraste", "Le texte reste lisible sur chaque fond : contraste d'au moins 4,5 pour 1 (le plus faible mesuré est de 5,9 pour 1)."],
  ["Icône", "Elle décore : le libellé dit déjà tout, le lecteur d'écran ne la lit pas."],
];

const PROPS = [
  ["variant", "solid (défaut) · soft · outline"],
  ["tone", "neutral (défaut) · highlight · destructive · success · warning · info — solid : neutral, destructive ; outline : neutral"],
  ["size", "sm (20 px) · md (32 px, défaut)"],
  ["iconLeft · iconRight", "Icône lucide-react, 12 px"],
  ["loading", "Spinner à gauche : statut en cours de traitement"],
];

export default function BadgePage() {
  return (
    <ComponentDoc
      group="Atomes"
      title="Badge"
      intro="Une étiquette courte : un statut, une catégorie, une mise en avant. Un badge qualifie un élément voisin ; il ne se clique pas."
      usage={USAGE}
      variants={{
        description: "Soft pour les statuts, Solid pour un compteur ou une alerte forte, Outline pour une catégorie discrète.",
        children: (
          <Preview
            code={`<Badge>2 en retard</Badge>
<Badge tone="destructive">Refusée</Badge>
<Badge variant="soft">Brouillon</Badge>
<Badge variant="soft" tone="highlight">Nouveau</Badge>
<Badge variant="soft" tone="success">Payée</Badge>
<Badge variant="outline">Freelance</Badge>`}
          >
            <Badge>2 en retard</Badge>
            <Badge tone="destructive">Refusée</Badge>
            <Badge variant="soft">Brouillon</Badge>
            <Badge variant="soft" tone="highlight">
              Nouveau
            </Badge>
            <Badge variant="soft" tone="destructive">
              Refusée
            </Badge>
            <Badge variant="soft" tone="success">
              Payée
            </Badge>
            <Badge variant="soft" tone="warning">
              En attente
            </Badge>
            <Badge variant="soft" tone="info">
              En cours
            </Badge>
            <Badge variant="outline">Freelance</Badge>
          </Preview>
        ),
      }}
      sizes={{
        description: "md par défaut ; sm existe pour chaque combinaison.",
        children: (
          <Preview
            code={`<Badge variant="soft" tone="success" size="sm">Payée</Badge>
<Badge variant="soft" tone="success">Payée</Badge>`}
          >
            <Badge variant="soft" tone="success" size="sm">
              Payée
            </Badge>
            <Badge variant="soft" tone="success">
              Payée
            </Badge>
            <Badge size="sm">3</Badge>
            <Badge variant="outline" size="sm">
              Freelance
            </Badge>
          </Preview>
        ),
      }}
      extras={[
        {
          title: "Icônes et spinner",
          description: "loading pour un statut en cours (« Envoi… »).",
          children: (
            <Preview
              code={`<Badge variant="soft" tone="success" iconLeft={<Check />}>Payée</Badge>
<Badge variant="soft" tone="info" loading>Envoi…</Badge>`}
            >
              <Badge variant="soft" tone="success" iconLeft={<Check />}>
                Payée
              </Badge>
              <Badge variant="soft" tone="warning" iconLeft={<Clock />}>
                En attente
              </Badge>
              <Badge variant="soft" tone="destructive" iconLeft={<TriangleAlert />}>
                En retard
              </Badge>
              <Badge variant="soft" tone="highlight" iconRight={<Sparkles />}>
                Nouveau
              </Badge>
              <Badge variant="soft" tone="info" loading>
                Envoi…
              </Badge>
            </Preview>
          ),
        },
      ]}
      states={{
        description:
          "Pas d'état : il ne réagit ni à la souris ni au clavier. Largeur au contenu ; un libellé long ne passe pas à la ligne, il se raccourcit.",
        children: (
          <Preview className="block">
            <div className="w-40">
              <Badge variant="soft">Accompagnement création d&apos;entreprise</Badge>
            </div>
          </Preview>
        ),
      }}
      content="Un ou deux mots, sans point final, avec une majuscule initiale (« En retard »). Le même statut porte toujours le même libellé et la même tone dans tout le produit. Sur fond gris (Item muted, Card soft neutral), préférer outline : les soft s'y perdent."
      doDont={[
        {
          do: "Un statut dans sa tone : « Payée » en success, toujours le même libellé.",
          dont: "Le rose pour un statut : highlight est la marque, il ne dit pas « payée ».",
        },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
