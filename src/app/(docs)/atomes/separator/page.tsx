import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { Separator } from "@/components/ui/separator";

const USAGE = [
  ["Séparer des blocs d'une surface", "Horizontal, spacing regular."],
  ["Séparer deux façons de faire la même chose", "Avec le libellé « OU » (ex. entre « Continuer avec Google » et le formulaire e-mail)."],
  ["Séparer des éléments en ligne", "Vertical, entre deux boutons ou deux informations côte à côte."],
  ["Ne pas utiliser pour", "Espacer → l'écart entre les éléments suffit. Encadrer → Card."],
];

const A11Y = [
  ["Lecture", "Par défaut, le filet est décoratif : les lecteurs d'écran (logiciels qui lisent la page à voix haute) l'ignorent. S'il découpe vraiment le contenu en parties, decorative={false} l'annonce comme séparateur."],
  ["Libellé", "Le libellé « OU » est lu : il doit avoir du sens seul."],
];

const PROPS = [
  ["orientation", "horizontal (défaut) · vertical : le filet prend toute la largeur (ou la hauteur) du parent"],
  ["spacing", "none · regular (8 px, défaut) · spacious (16 px) : hauteur minimale, le libellé tient dedans"],
  ["tone", "neutral (défaut) · highlight : filet et libellé roses, sur une surface rose"],
  ["label", "Texte au centre du filet (« OU »)"],
  ["decorative", "true (défaut) : caché aux lecteurs d'écran · false : annoncé comme séparateur"],
];

export default function SeparatorPage() {
  return (
    <ComponentDoc
      group="Atomes"
      title="Separator"
      intro="Un filet fin qui sépare deux groupes de contenu, avec ou sans libellé au centre."
      usage={USAGE}
      variants={{
        description: "Horizontal ou vertical, avec ou sans libellé ; tone highlight sur une surface rose.",
        children: (
          <Preview
            code={`<Separator />
<Separator label="OU" />
<Separator tone="highlight" label="OU" />`}
          >
            <div className="flex w-full max-w-sm flex-col gap-6">
              <Separator />
              <Separator label="OU" />
              <div className="rounded-2xl bg-highlight-subtle p-4">
                <Separator tone="highlight" label="OU" />
              </div>
            </div>
          </Preview>
        ),
      }}
      sizes={{
        description: "La marge autour du filet : none (1 px), regular (8 px), spacious (16 px). En bleu ici pour la montrer.",
        children: (
          <Preview code={`<Separator spacing="spacious" />\n<Separator orientation="vertical" />`}>
            <div className="flex w-full flex-col gap-8">
              <div className="flex w-full max-w-sm flex-col gap-4">
                {(["none", "regular", "spacious"] as const).map((spacing) => (
                  <div key={spacing} className="flex items-center gap-4">
                    <span className="w-16 text-body-xs text-muted-foreground">{spacing}</span>
                    <Separator spacing={spacing} className="bg-info-soft" />
                  </div>
                ))}
              </div>
              <div className="flex h-12 items-stretch gap-4">
                {(["none", "regular", "spacious"] as const).map((spacing) => (
                  <div key={spacing} className="flex items-center gap-4">
                    <span className="text-body-xs text-muted-foreground">{spacing}</span>
                    <Separator orientation="vertical" spacing={spacing} className="bg-info-soft" />
                  </div>
                ))}
              </div>
            </div>
          </Preview>
        ),
      }}
      extras={[
        {
          title: "En contexte",
          description: "Entre deux boutons d'action, en vertical : le filet suit la hauteur de la ligne.",
          children: (
            <Preview>
              <div className="flex h-6 items-center gap-3 text-body-sm">
                <span>Facture F-2026-042</span>
                <Separator orientation="vertical" />
                <span className="text-muted-foreground">Envoyée le 12 octobre</span>
                <Separator orientation="vertical" />
                <span className="text-muted-foreground">1 250,00 €</span>
              </div>
            </Preview>
          ),
        },
      ]}
      states={{
        description: "Pas d'état : ni survol, ni focus. Le libellé n'a pas de fond, il marche sur blanc, gris ou rose.",
        children: (
          <Preview>
            <div className="grid w-full max-w-lg gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-muted p-4">
                <Separator label="OU" />
              </div>
              <div className="rounded-2xl bg-background p-4 inset-ring inset-ring-border">
                <Separator label="OU" />
              </div>
            </div>
          </Preview>
        ),
      }}
      content="Un seul mot au centre, en capitales seulement si c'est « OU »."
      doDont={[
        { do: "Un filet « OU » entre deux façons de faire la même chose.", dont: "Un filet entre chaque élément d'une liste : l'écart suffit, les filets alourdissent." },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
