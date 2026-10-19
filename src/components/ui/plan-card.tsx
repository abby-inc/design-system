import type { ComponentProps, ReactNode } from "react";
import { CircleCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn, frTypo } from "@/lib/utils";

type PlanCardProps = Omit<ComponentProps<"div">, "children"> & {
  /** neutral : chaque formule. highlight : la seule formule mise en avant, avec son badge. */
  tone?: "neutral" | "highlight";
  /** Nom commercial de la formule. */
  name: ReactNode;
  /** Niveau de titre du nom, selon la page (h3 par défaut). */
  nameAs?: "h2" | "h3" | "h4";
  /** Montant, avec HT ou TTC dit clairement (« 89 € HT »). */
  price: ReactNode;
  /** Condition utile sous le prix (« puis 22,80 €/mois, sans engagement »). */
  mention?: ReactNode;
  /** Pourquoi la formule est mise en avant (« Le plus choisi ») : Badge Outline à droite du nom. */
  badge?: ReactNode;
  /** Ce qui est inclus : 3 à 6 lignes, de même forme dans toutes les cartes. */
  features: ReactNode[];
  /** Le bouton (Button pleine largeur) ; son nom accessible reprend le nom de la formule. */
  action: ReactNode;
};

/**
 * Une formule tarifaire à comparer : nom, prix, inclus, bouton. Construite sur Card (même surface, mêmes tokens) :
 * Neutral = Card Outline, Highlight = Card Solid Highlight. Dans une grille, les cartes d'une rangée gardent
 * la même hauteur : la liste s'étire et le bouton reste en bas.
 */
export function PlanCard({
  tone = "neutral",
  name,
  nameAs = "h3",
  price,
  mention,
  badge,
  features,
  action,
  className,
  ...props
}: PlanCardProps) {
  // Typographie française (frTypo) sur les textes passés en props.
  name = frTypo(name);
  const highlight = tone === "highlight";
  // Texte secondaire : muted-foreground sur Neutral, highlight-soft-foreground sur le fond rose (comme le Figma).
  const secondary = highlight ? "text-highlight-soft-foreground" : "text-muted-foreground";
  const body = (
    <>
      <CardHeader className="gap-y-1">
        {/*
          Ligne du nom, haute de 32 px comme le badge md. Le nom est centré sur une ligne et part du haut sur
          plusieurs ; sous 128 px de place pour le nom, le badge passe en dessous.
        */}
        <div className="flex min-w-0 flex-wrap items-start gap-x-2 gap-y-1">
          <CardTitle
            as={nameAs}
            className={cn("flex min-h-8 min-w-32 flex-1 items-center text-label-md", secondary)}
          >
            {/* Le span garde break-words actif : dans un flex, un mot très long ne passerait pas à la ligne. */}
            <span className="min-w-0 break-words">{name}</span>
          </CardTitle>
          {badge && <Badge variant="outline">{badge}</Badge>}
        </div>
        <p className="text-heading-lg break-words text-foreground">{price}</p>
        {mention && <p className={cn("text-body-xs", secondary)}>{mention}</p>}
      </CardHeader>
      {features.length > 0 ? (
        // Un seul filet, en retrait, entre l'en-tête et l'inclus (pas de filet au-dessus du bouton, comme le Figma).
        <CardContent className="flex-1 gap-4">
          <Separator spacing="none" tone={tone} />
          <ul role="list" className="flex flex-col gap-3">
            {features.map((feature, index) => (
              <li
                key={index}
                className={cn(
                  "flex items-start gap-3 text-label-md break-words",
                  highlight ? "text-highlight-soft-foreground" : "text-foreground",
                )}
              >
                {/* Ligne de 20 px comme le Figma : icône de 20 px, texte de 18 px centré sur elle (py-px). */}
                <CircleCheck aria-hidden className="icon-lg shrink-0" />
                <span className="min-w-0 py-px">{feature}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      ) : (
        // Sans inclus : seulement l'écart de 16 px avant le bouton, qui reste en bas.
        <div className="flex-1 pt-(--card-p)" />
      )}
      <CardFooter className="*:w-full">{action}</CardFooter>
    </>
  );

  return highlight ? (
    <Card variant="solid" tone="highlight" className={className} {...props}>
      {body}
    </Card>
  ) : (
    <Card variant="outline" className={className} {...props}>
      {body}
    </Card>
  );
}
