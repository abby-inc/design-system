import type { ReactNode } from "react";
import { Building2, ChevronRight, Info, Store } from "lucide-react";
import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Radio, RadioGroup } from "@/components/ui/radio";
import { RevealDemo } from "./reveal-demo";

const USAGE = [
  [
    "Un seul composant de ligne",
    "Ce qu'on pose à gauche (ItemMedia) et à droite (ItemActions) dit à quoi sert la ligne.",
  ],
  ["Navigation : la ligne fait avancer", "Icône à gauche, chevron à droite ; la ligne est un lien ou un bouton (asChild)."],
  ["Choix unique", "Radio à gauche ou à droite, la ligne est un <label>, dans un RadioGroup."],
  ["Choix multiple", "Checkbox à gauche, la ligne est un <label>, dans un groupe avec sa question."],
  ["Ne pas utiliser pour", "Une action → Button. Un contenu riche avec plusieurs actions → Card."],
];

const A11Y = [
  [
    "Rôle",
    "Navigation : lien (<a>) ou bouton. Choix : le Radio ou la Checkbox de la ligne porte le rôle ; la ligne est son libellé (<label>).",
  ],
  ["Nom accessible", "Le titre, lu avec la description : toute la ligne est le libellé du contrôle ou le texte du lien."],
  [
    "Clavier",
    "Tab atteint la ligne ; Entrée ouvre un lien ; Espace coche ; les flèches passent d'un Radio à l'autre dans un groupe.",
  ],
  ["Focus", "Halo gris de 3 px autour de toute la ligne, pas seulement du contrôle."],
  ["Cible", "Toute la ligne est cliquable ; 50 px de haut au minimum (plus que les 44 px demandés sur mobile)."],
  [
    "Choisie",
    "Jamais seule : la bordure foncée suit le contrôle coché, elle ne peut pas être posée sans lui. Le lecteur d'écran (logiciel qui lit la page à voix haute) annonce « coché ».",
  ],
  ["Désactivée", "Contrôle désactivé (disabled) : toute la ligne passe à 50 % et ne réagit plus."],
];

/** Un exemple de la section Alignement, légendé « Bon » ou « À éviter ». */
function AlignExample({ label, good = false, children }: { label: string; good?: boolean; children: ReactNode }) {
  return (
    // 320 px au plus : les titres passent sur deux lignes, là où l'alignement se voit.
    <figure className="flex w-full max-w-80 min-w-0 flex-col gap-2">
      {children}
      <figcaption className="text-body-sm text-muted-foreground">
        <span className={good ? "text-label-sm text-success-soft-foreground" : "text-label-sm text-destructive"}>
          {good ? "Bon" : "À éviter"}
        </span>{" "}
        · {label}
      </figcaption>
    </figure>
  );
}

const PROPS = [
  ["variant", "default (défaut, liste ouverte) · outline (ligne seule ou choix) · muted (fond gris)"],
  ["align", "\"start\" (défaut) | \"center\". start : en haut, pour les choix (Radio, Checkbox) et les titres qui peuvent passer sur deux lignes. center : seulement pour une ligne de navigation avec une grande icône (Decorative Icon) et une flèche."],
  ["asChild", "Rend l'enfant à la place du div : <a>, Link, <button> (navigation) ou <label> (choix). La ligne devient cliquable."],
  ["ItemMedia", "Emplacement de gauche : Decorative Icon, Radio, Checkbox, Spinner"],
  ["ItemContent", "Emplacement central : ItemTitle, ItemDescription, contenu libre"],
  ["ItemTitle · ItemDescription", "Titre (label-md) et détail (body-sm, texte secondaire)"],
  ["ItemActions", "Emplacement de droite : chevron, Radio, Badge, Button, texte court (il ne rétrécit pas)"],
  ["ItemGroup", "Pile de lignes espacées de 8 px (asChild pour la rendre en <ul>)"],
  [
    "ItemChoice · ItemChoiceRow · ItemReveal",
    "Choix qui révèle un champ : la carte (variant outline par défaut), la ligne cliquable (<label>), puis le contenu sous un séparateur (open : affiché quand la ligne est choisie)",
  ],
  ["Choisie", "Automatique : la ligne prend la bordure primary quand son Radio ou sa Checkbox est coché"],
];

function Navigation({ variant = "outline" }: { variant?: "default" | "outline" | "muted" }) {
  return (
    <Item variant={variant} asChild>
      <a href="#">
        <ItemMedia>
          <DecorativeIcon
            icon={<Info />}
            tone={variant === "muted" ? "primary" : "highlight"}
            size="sm"
            roundness="round"
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Mon entreprise est déjà créée</ItemTitle>
          <ItemDescription>Vous avez votre SIRET</ItemDescription>
        </ItemContent>
        <ItemActions>
          <ChevronRight aria-hidden />
        </ItemActions>
      </a>
    </Item>
  );
}

function Choice({
  variant = "outline",
  value,
  title,
  description,
  disabled,
}: {
  variant?: "default" | "outline" | "muted";
  value: string;
  title: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <Item variant={variant} asChild>
      <label>
        <ItemMedia>
          <Radio value={value} disabled={disabled} />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{title}</ItemTitle>
          {description && <ItemDescription>{description}</ItemDescription>}
        </ItemContent>
      </label>
    </Item>
  );
}

function Caption({ children }: { children: ReactNode }) {
  return <span className="text-center text-body-xs text-muted-foreground">{children}</span>;
}

export default function ItemPage() {
  return (
    <ComponentDoc
      group="Molécules"
      title="Item"
      intro="Une ligne de liste : pour aller quelque part, ou pour choisir. Construite comme celle de shadcn/ui, en parties à assembler : à gauche, au centre, à droite."
      usage={USAGE}
      variants={{
        description:
          "Le fond de la ligne : Default dans une liste ouverte, Outline pour une ligne seule ou un choix, Muted sur un fond blanc chargé.",
        children: (
          <Preview
            code={`<Item variant="outline" asChild>
  <a href="/entreprise">
    <ItemMedia><DecorativeIcon icon={<Info />} tone="highlight" size="sm" roundness="round" /></ItemMedia>
    <ItemContent>
      <ItemTitle>Mon entreprise est déjà créée</ItemTitle>
      <ItemDescription>Vous avez votre SIRET</ItemDescription>
    </ItemContent>
    <ItemActions><ChevronRight aria-hidden /></ItemActions>
  </a>
</Item>`}
          >
            <div className="grid w-full gap-6 lg:grid-cols-3">
              {(["default", "outline", "muted"] as const).map((variant) => (
                <div key={variant} className="flex flex-col gap-2">
                  <Navigation variant={variant} />
                  <Caption>{variant}</Caption>
                </div>
              ))}
            </div>
          </Preview>
        ),
      }}
      extras={[
        {
          title: "Usages",
          description:
            "Même composant, trois usages : ce qu'on pose à gauche et à droite change le rôle de la ligne. Lignes espacées de 8 px (ItemGroup).",
          children: (
            <Preview
              code={`<RadioGroup name="statut" legend="Votre statut" defaultValue="micro">
  <Item variant="outline" asChild>
    <label>
      <ItemMedia><Radio value="micro" /></ItemMedia>
      <ItemContent>
        <ItemTitle>Micro-entreprise</ItemTitle>
        <ItemDescription>Régime simplifié</ItemDescription>
      </ItemContent>
    </label>
  </Item>
  …
</RadioGroup>`}
            >
              <div className="grid w-full items-start gap-6 lg:grid-cols-3">
                <div className="flex flex-col gap-2">
                  <ItemGroup asChild>
                    {/* role="list" : Safari retire la sémantique de liste d'un <ul> sans puces. */}
                    <ul role="list">
                      <li>
                        <Navigation />
                      </li>
                      <li>
                        <Item variant="outline" asChild>
                          <a href="#">
                            <ItemMedia>
                              <DecorativeIcon icon={<Store />} tone="highlight" size="sm" roundness="round" />
                            </ItemMedia>
                            <ItemContent>
                              <ItemTitle>Je crée mon entreprise</ItemTitle>
                              <ItemDescription>Abby vous accompagne</ItemDescription>
                            </ItemContent>
                            <ItemActions>
                              <ChevronRight aria-hidden />
                            </ItemActions>
                          </a>
                        </Item>
                      </li>
                    </ul>
                  </ItemGroup>
                  <Caption>Navigation · icône et chevron</Caption>
                </div>
                <div className="flex flex-col gap-2">
                  <RadioGroup name="statut" legend="Votre statut" hideLegend defaultValue="micro">
                    <Choice value="micro" title="Micro-entreprise" description="Régime simplifié" />
                    <Choice value="societe" title="Société" description="SASU, EURL…" />
                  </RadioGroup>
                  <Caption>Choix unique · Radio</Caption>
                </div>
                <div className="flex flex-col gap-2">
                  <fieldset className="flex min-w-0 flex-col gap-2">
                    <legend className="sr-only">Documents à créer</legend>
                    {[
                      ["factures", "Factures", true],
                      ["devis", "Devis", false],
                    ].map(([value, title, checked]) => (
                      <Item key={value as string} variant="outline" asChild>
                        <label>
                          <ItemMedia>
                            <Checkbox name="documents" value={value as string} defaultChecked={checked as boolean} />
                          </ItemMedia>
                          <ItemContent>
                            <ItemTitle>{title}</ItemTitle>
                          </ItemContent>
                        </label>
                      </Item>
                    ))}
                  </fieldset>
                  <Caption>Choix multiple · Checkbox</Caption>
                </div>
              </div>
            </Preview>
          ),
        },
        {
          title: "Contenu sous le choix",
          description:
            "Un champ qui n'apparaît que pour la ligne choisie (ex. greffe sous RCS) s'ouvre dans la même carte, sous un séparateur, sur toute sa largeur. Utilisez ItemChoice : la carte porte la bordure, la ligne reste un <label> cliquable (un <label> ne peut pas contenir un second champ), ItemReveal s'ouvre en douceur ; fermé, ses champs sont désactivés : hors d'atteinte du clavier et absents du formulaire envoyé. Le groupe est un simple fieldset avec sa légende (pas un RadioGroup, qui ne doit contenir que des boutons radio).",
          children: (
            <Preview>
              <RevealDemo />
            </Preview>
          ),
        },
        {
          title: "Alignement",
          description:
            "En haut par défaut ; au centre seulement pour une ligne de navigation (grande icône, flèche). En haut, le bouton à cocher reste face à la première ligne du titre, même quand le titre passe sur deux lignes. Au centre, une grande icône et une flèche restent équilibrées dans la ligne.",
          children: (
            <Preview>
              <div className="grid w-full items-start gap-8 lg:grid-cols-2">
                <AlignExample label="Liste à choix · en haut (défaut)" good>
                  <RadioGroup name="alignement-haut" legend="Exemple en haut" hideLegend defaultValue="a">
                    <Item variant="outline" asChild>
                      <label>
                        <ItemMedia>
                          <Radio value="a" />
                        </ItemMedia>
                        <ItemContent>
                          <ItemTitle>Je déclare mon chiffre d’affaires chaque trimestre auprès de l’URSSAF</ItemTitle>
                        </ItemContent>
                      </label>
                    </Item>
                  </RadioGroup>
                </AlignExample>
                <AlignExample label="Liste à choix · centrée : le bouton flotte entre deux lignes">
                  <RadioGroup name="alignement-centre" legend="Exemple centré" hideLegend defaultValue="a">
                    <Item variant="outline" align="center" asChild>
                      <label>
                        <ItemMedia>
                          <Radio value="a" />
                        </ItemMedia>
                        <ItemContent>
                          <ItemTitle>Je déclare mon chiffre d’affaires chaque trimestre auprès de l’URSSAF</ItemTitle>
                        </ItemContent>
                      </label>
                    </Item>
                  </RadioGroup>
                </AlignExample>
                <AlignExample label="Navigation · centrée (align=&quot;center&quot;)" good>
                  <Item variant="outline" align="center" asChild>
                    <a href="#alignement">
                      <ItemMedia>
                        <DecorativeIcon icon={<Building2 />} tone="highlight" size="md" roundness="round" />
                      </ItemMedia>
                      <ItemContent>
                        <ItemTitle>Mon entreprise est déjà créée</ItemTitle>
                        <ItemDescription>Je retrouve mes informations légales en quelques secondes</ItemDescription>
                      </ItemContent>
                      <ItemActions>
                        <ChevronRight className="icon-md" />
                      </ItemActions>
                    </a>
                  </Item>
                </AlignExample>
                <AlignExample label="Navigation · en haut : l'icône et la flèche remontent">
                  <Item variant="outline" asChild>
                    <a href="#alignement">
                      <ItemMedia>
                        <DecorativeIcon icon={<Building2 />} tone="highlight" size="md" roundness="round" />
                      </ItemMedia>
                      <ItemContent>
                        <ItemTitle>Mon entreprise est déjà créée</ItemTitle>
                        <ItemDescription>Je retrouve mes informations légales en quelques secondes</ItemDescription>
                      </ItemContent>
                      <ItemActions>
                        <ChevronRight className="icon-md" />
                      </ItemActions>
                    </a>
                  </Item>
                </AlignExample>
              </div>
            </Preview>
          ),
        },
        {
          title: "Statique et à droite",
          description:
            "Sans asChild, la ligne n'est pas cliquable : une information. À droite, un Badge ou un texte ; un Radio peut aussi s'y placer.",
          children: (
            <Preview>
              <div className="grid w-full items-start gap-6 lg:grid-cols-2">
                <Item variant="outline">
                  <ItemMedia>
                    <DecorativeIcon icon={<Building2 />} size="sm" roundness="round" />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>Atelier Martin</ItemTitle>
                    <ItemDescription>SIRET 123 456 789 00012</ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <Badge variant="soft" tone="success" size="sm">
                      Active
                    </Badge>
                  </ItemActions>
                </Item>
                <RadioGroup name="frequence" legend="Fréquence" hideLegend defaultValue="annuel">
                  {[
                    ["mensuel", "Mensuel", "12 € par mois"],
                    ["annuel", "Annuel", "120 € par an"],
                  ].map(([value, title, description]) => (
                    <Item key={value} variant="outline" asChild>
                      <label>
                        <ItemContent>
                          <ItemTitle>{title}</ItemTitle>
                          <ItemDescription>{description}</ItemDescription>
                        </ItemContent>
                        <ItemActions>
                          <Radio value={value} />
                        </ItemActions>
                      </label>
                    </Item>
                  ))}
                </RadioGroup>
              </div>
            </Preview>
          ),
        },
      ]}
      states={{
        description:
          "Les états ne changent jamais la taille. Survol : fond card-hover (muted-hover en Muted). Appui : la ligne se réduit à 99 %. Clavier : halo gris. Choisie : bordure primary de 1 px, qui se combine à chaque état. Désactivée : 50 %.",
        children: (
          <Preview>
            <div className="grid w-full items-start gap-6 lg:grid-cols-3">
              {(["default", "outline", "muted"] as const).map((variant) => (
                <div key={variant} className="flex flex-col gap-2">
                  <RadioGroup name={`etat-${variant}`} legend={`États, ${variant}`} hideLegend defaultValue="choisie">
                    <Choice variant={variant} value="choisie" title="Micro-entreprise" description="Choisie" />
                    <Choice variant={variant} value="libre" title="Société" description="Non choisie" />
                    <Choice variant={variant} value="off" title="Association" description="Désactivée" disabled />
                  </RadioGroup>
                  <Caption>{variant}</Caption>
                </div>
              ))}
            </div>
          </Preview>
        ),
      }}
      content={
        <>
          Titre court, sans point final, qui dit ce que la ligne fait ou ce qu&apos;on choisit (« Micro-entreprise »).
          Description facultative, une ligne : le détail qui aide à choisir (« Régime simplifié »). Dans un choix, des
          titres de même forme dans tout le groupe. Sur fond gris (Muted), aucun élément Soft : Badge Outline,
          Decorative Icon Primary.
        </>
      }
      doDont={[
        {
          do: "Toute la ligne cliquable : asChild avec un lien, un bouton ou un <label>.",
          dont: "Un lien ou un bouton dans une ligne statique : la cible devient minuscule.",
        },
        {
          do: "En haut par défaut ; align=\"center\" seulement pour une ligne de navigation avec une grande icône et une flèche.",
          dont: "Centrer une liste à choix : sur un titre de deux lignes, le bouton flotte entre les lignes au lieu de faire face au début du texte.",
        },
        {
          do: "Un groupe de choix avec sa question (RadioGroup legend, ou fieldset et legend).",
          dont: "Des lignes à cocher sans question : le lecteur d'écran ne sait pas à quoi elles répondent.",
        },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
