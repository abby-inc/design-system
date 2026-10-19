import { ChevronRight, Ellipsis } from "lucide-react";
import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardLink,
  CardMedia,
  CardTitle,
} from "@/components/ui/card";

const USAGE = [
  [
    "Regrouper un contenu",
    "Outline · Neutral : un bloc d'informations, un résumé, un récapitulatif.",
  ],
  ["Encart discret sur fond blanc", "Soft · Neutral (fond gris)."],
  [
    "Tuile de marque (offre, succès)",
    "Soft · Highlight ou Solid · Highlight : une seule zone rose par écran.",
  ],
  [
    "Toute la carte mène ailleurs",
    "Carte cliquable : un CardLink dans le titre (une facture, un client).",
  ],
  [
    "Ne pas utiliser pour",
    "Une ligne de liste → Item. Une formule tarifaire → Plan Card. Un message → Alert.",
  ],
];

const A11Y = [
  [
    "Rôle",
    "Aucun : la carte est un simple conteneur. Son titre (CardTitle, un h3 par défaut) prend le niveau de titre de la page, pour que les lecteurs d'écran (logiciels qui lisent la page à voix haute) puissent la trouver.",
  ],
  [
    "Carte cliquable",
    "Un seul lien, dans le titre : les lecteurs d'écran annoncent le titre comme lien, pas tout le texte de la carte. Le lien couvre la carte entière au clic ; au clavier (Tab), un halo gris entoure la carte.",
  ],
  [
    "Autres boutons",
    "Dans une carte cliquable, CardAction et CardFooter restent cliquables au-dessus du lien. Les limiter à un bouton, sinon on ne sait plus où l'on clique.",
  ],
  [
    "Contraste",
    "Texte d'au moins 4,5:1 sur chaque fond. Sur fond rose, la description passe en couleur de texte normale (le gris descend à 3,9:1).",
  ],
  ["Bordure", "Décorative : la carte reste lisible sans elle."],
];

const PROPS = [
  ["variant", "outline (défaut) · soft · solid (Highlight seulement)"],
  ["tone", "neutral (défaut) · highlight"],
  ["size", "md (padding 16, défaut) · sm (padding 12, carte dense)"],
  [
    "divided",
    "Filet sous l'en-tête et au-dessus du pied (défaut : sans filet)",
  ],
  ["CardMedia", "Image pleine largeur en haut (un <img> dedans)"],
  ["CardHeader", "En-tête : CardTitle, CardDescription, CardAction"],
  ["CardTitle", 'Titre, h3 par défaut (as="h2" | "h3" | "h4")'],
  ["CardDescription", "Sous-titre en texte secondaire"],
  ["CardAction", "Bouton, badge ou menu à droite du titre"],
  [
    "CardLink",
    "Lien dans le titre qui rend toute la carte cliquable (href, ou asChild avec un Link)",
  ],
  ["CardContent", "Contenu libre"],
  ["CardFooter", "Actions ou lien"],
];

function Offer({
  variant,
  tone,
}: {
  variant: "outline" | "soft" | "solid";
  tone: "neutral" | "highlight";
}) {
  const body = (
    <>
      <CardHeader>
        <CardTitle>14 jours offerts</CardTitle>
      </CardHeader>
      <CardContent>Version Business, sans engagement.</CardContent>
    </>
  );
  return tone === "highlight" ? (
    <Card variant={variant as "soft" | "solid"} tone="highlight" divided>
      {body}
    </Card>
  ) : (
    <Card variant={variant as "outline" | "soft"} divided>
      {body}
    </Card>
  );
}

export default function CardPage() {
  return (
    <ComponentDoc
      group="Molécules"
      title="Card"
      intro="Une surface qui regroupe un contenu : un titre, un corps, des actions. Construite comme celle de shadcn/ui, en parties à assembler."
      usage={USAGE}
      variants={{
        description:
          "Outline pour un contenu sur fond blanc ; Soft · Neutral pour un encart discret ; Highlight pour une tuile de marque. Ici avec filets (divided), comme le Figma.",
        children: (
          <Preview
            code={`<Card divided>
  <CardHeader><CardTitle>14 jours offerts</CardTitle></CardHeader>
  <CardContent>Version Business, sans engagement.</CardContent>
</Card>
<Card variant="solid" tone="highlight" divided>…</Card>`}
          >
            <div className="grid w-full gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {(
                [
                  ["outline", "neutral"],
                  ["soft", "neutral"],
                  ["soft", "highlight"],
                  ["solid", "highlight"],
                ] as const
              ).map(([variant, tone]) => (
                <div key={`${variant}-${tone}`} className="flex flex-col gap-2">
                  <Offer variant={variant} tone={tone} />
                  <span className="text-center text-body-xs text-muted-foreground">
                    {variant} · {tone}
                  </span>
                </div>
              ))}
            </div>
          </Preview>
        ),
      }}
      sizes={{
        description:
          "md : padding de 16 px. sm : 12 px, pour une carte dense (liste de cartes, colonne étroite).",
        children: (
          <Preview code={`<Card size="sm">…</Card>`}>
            <div className="grid w-full items-start gap-4 sm:grid-cols-2">
              {(["md", "sm"] as const).map((size) => (
                <Card key={size} size={size}>
                  <CardHeader>
                    <CardTitle>Taille {size}</CardTitle>
                    <CardDescription>
                      Padding de {size === "md" ? 16 : 12} px
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    Formule Business, renouvelée le 12 novembre.
                  </CardContent>
                </Card>
              ))}
            </div>
          </Preview>
        ),
      }}
      extras={[
        {
          title: "Description et action",
          description:
            "CardDescription sous le titre ; CardAction en haut à droite, aligné sur le titre (bouton, badge ou menu). Le pied porte l'action principale.",
          children: (
            <Preview
              code={`<Card divided>
  <CardHeader>
    <CardTitle>Votre abonnement</CardTitle>
    <CardDescription>Formule Business</CardDescription>
    <CardAction><Badge variant="soft" tone="success">Actif</Badge></CardAction>
  </CardHeader>
  <CardContent>Renouvelée le 12 novembre. 3 utilisateurs inclus.</CardContent>
  <CardFooter><Button variant="secondary" size="sm">Gérer l'abonnement</Button></CardFooter>
</Card>`}
            >
              <div className="grid w-full items-start gap-4 sm:grid-cols-2">
                <Card divided>
                  <CardHeader>
                    <CardTitle>Votre abonnement</CardTitle>
                    <CardDescription>Formule Business</CardDescription>
                    <CardAction>
                      <Badge variant="soft" tone="success">
                        Actif
                      </Badge>
                    </CardAction>
                  </CardHeader>
                  <CardContent>
                    Renouvelée le 12 novembre. 3 utilisateurs inclus.
                  </CardContent>
                  <CardFooter>
                    <Button variant="secondary" size="sm">
                      Gérer l&apos;abonnement
                    </Button>
                  </CardFooter>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Coordonnées bancaires</CardTitle>
                    <CardDescription>
                      Utilisées pour vos prélèvements
                    </CardDescription>
                    <CardAction>
                      <IconButton
                        size="sm"
                        aria-label="Plus d'options"
                        icon={<Ellipsis />}
                        className="-my-1.5"
                      />
                    </CardAction>
                  </CardHeader>
                  <CardContent>FR76 •••• •••• •••• 4821</CardContent>
                </Card>
              </div>
            </Preview>
          ),
        },
        {
          title: "Carte cliquable",
          description:
            "Toute la carte mène ailleurs : un CardLink dans le titre. Survol, appui et halo de focus portent sur la carte entière.",
          children: (
            <Preview
              code={`<Card>
  <CardHeader>
    <CardTitle><CardLink href="/factures/42">Facture F-2026-042</CardLink></CardTitle>
    <CardDescription>Envoyée le 12 octobre · 1 250,00 €</CardDescription>
    <CardAction className="self-center"><ChevronRight aria-hidden className="icon-sm text-muted-foreground" /></CardAction>
  </CardHeader>
</Card>`}
            >
              <div className="grid w-full items-start gap-4 sm:grid-cols-2">
                {[
                  ["F-2026-042", "Envoyée le 12 octobre · 1 250,00 €"],
                  ["F-2026-043", "Brouillon · 480,00 €"],
                ].map(([n, d]) => (
                  <Card key={n}>
                    <CardHeader>
                      <CardTitle>
                        <CardLink href="#">Facture {n}</CardLink>
                      </CardTitle>
                      <CardDescription>{d}</CardDescription>
                      <CardAction className="self-center">
                        <ChevronRight
                          aria-hidden
                          className="icon-sm text-muted-foreground"
                        />
                      </CardAction>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            </Preview>
          ),
        },
        {
          title: "Avec une image",
          description:
            "CardMedia en haut : une image pleine largeur, sans padding.",
          children: (
            <Preview
              code={`<Card>\n  <CardMedia><img src="…" alt="" /></CardMedia>\n  <CardHeader>…</CardHeader>\n</Card>`}
            >
              <Card variant="soft" tone="highlight" className="w-full max-w-xs">
                <CardMedia className="flex justify-center bg-highlight-soft py-6">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/illustrations/mascotte/clin-doeil-rose.svg"
                    alt=""
                    className="h-28 w-auto! object-contain!"
                  />
                </CardMedia>
                <CardHeader>
                  <CardTitle>14 jours offerts</CardTitle>
                  <CardDescription>
                    Version Business, sans engagement.
                  </CardDescription>
                </CardHeader>
                <CardFooter>
                  <Button size="sm">Essayer</Button>
                </CardFooter>
              </Card>
            </Preview>
          ),
        },
      ]}
      states={{
        description:
          "Une carte simple n'a pas d'état : ce qui s'y clique (boutons, liens) porte ses propres états. Une carte cliquable fonce au survol, se réduit un peu à l'appui et s'entoure du halo gris au clavier.",
        children: (
          <Preview>
            <div className="w-full max-w-sm">
              <Card variant="soft" tone="highlight" divided>
                <CardHeader>
                  <CardTitle>Création réussie</CardTitle>
                  <CardDescription>
                    Votre société est immatriculée.
                  </CardDescription>
                </CardHeader>
                <CardContent>Vous recevrez votre Kbis par e-mail.</CardContent>
                <CardFooter>
                  <Button size="sm">Voir mon Kbis</Button>
                </CardFooter>
              </Card>
            </div>
          </Preview>
        ),
      }}
      content={
        <>
          Titre court, sans point final. Description : une ligne. Corps : un
          seul sujet par carte ; une liste reste courte (3 à 5 points). Pied :
          une action principale au plus. Sur un fond gris (Soft · Neutral),
          aucun élément Soft à l&apos;intérieur : Badge Outline, Decorative Icon
          Primary.
        </>
      }
      doDont={[
        {
          do: "Une carte, un sujet : un titre, un contenu, une action au plus.",
          dont: "Une carte dans une carte : la bordure ne regroupe plus rien. Séparer par un filet ou des Item.",
        },
        {
          do: "Carte cliquable : un seul lien, dans le titre.",
          dont: "Toute la carte cliquable avec trois boutons dedans : on ne sait plus où l'on clique.",
        },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
