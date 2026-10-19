import { Download, Ellipsis, FileText, Plus, Search } from "lucide-react";
import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { Subsection } from "@/components/docs/section";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item";
import { NavigationHeader } from "@/components/ui/navigation-header";

const USAGE = [
  ["Page principale (app)", "platform app · type principal : barre (retour, actions) et grand titre dessous, qui se replie en barre stack au défilement."],
  ["Page empilée (app)", "type stack : retour, titre centré, une action à droite."],
  ["Page web", "platform web · type principal (icône, titre, actions) ou secondary (lien Retour au-dessus)."],
  ["Parcours (app)", "Type Stepper : en réserve dans le Figma (pas de progression dans l'onboarding), pas encore construit."],
  ["Ne pas utiliser pour", "Le titre d'un écran de parcours web → Page Header."],
];

const A11Y = [
  ["Niveau", "Le titre est le h1 de la page (prop as pour un autre niveau). Dans cette page de doc, les aperçus utilisent h3."],
  ["Retour", "Sur app, un Icon Button dont le nom accessible est « Retour » (backLabel). Sur web, le mot est affiché."],
  ["Actions", "Ordre de lecture : retour, titre, puis actions (app principal : retour, actions, puis titre, comme iOS). Chaque Icon Button porte son aria-label."],
  ["Défilement", "Le petit titre qui apparaît dans la barre est caché aux lecteurs d'écran : le grand titre reste le seul titre. Avec « réduire les animations », il apparaît sans glisser."],
  ["Zone sûre", "Sur app, l'en-tête descend sous l'encoche du téléphone (env(safe-area-inset-top)), à condition que la page déclare viewport-fit=cover."],
  ["Doigt", "Sur app, boutons ronds dessinés à 32 px, zone de clic invisible portée à 40 × 44 sans chevaucher le bouton voisin."],
];

const INVOICES = Array.from({ length: 12 }, (_, i) => ({
  number: `F-2026-${String(42 - i).padStart(3, "0")}`,
  client: ["Atelier Dupont", "Boulangerie Martin", "Studio Lumière", "Garage Leroy"][i % 4],
}));

const PROPS = [
  ["platform", "app (défaut) · web"],
  ["type", "App : principal (défaut) · stack. Web : principal · secondary"],
  ["title · subtitle", "Textes ; subtitle facultatif, absent en stack"],
  ["backHref · onBack", "Retour : lien ou action. Facultatif en app principal, attendu en stack et web secondary"],
  ["backLabel", "Nom du retour (défaut : « Retour »)"],
  ["leading", "App stack : remplace le retour par un autre bouton à gauche (la croix d'une Modal Stack)"],
  ["actions", "Icon Button (app) ou Button (web)"],
  ["icon", "Icône avant le titre (web principal)"],
  ["as", "h1 (défaut) · h2 · h3"],
];

/** Cadre d'écran mobile (392 px, proche des 393 du Figma). */
function Phone({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto w-full max-w-98 overflow-hidden rounded-2xl border border-border">{children}</div>;
}

export default function NavigationHeaderPage() {
  return (
    <ComponentDoc
      group="Molécules"
      title="Navigation Header"
      intro="L'en-tête qui situe la page de l'application et porte la navigation : titre, retour, actions."
      usage={USAGE}
      variants={{
        description: "App : principal et stack. Web : principal et secondary.",
        children: (
          <div className="flex flex-col gap-8">
            <Subsection title="App · Principal">
              <Preview
                code={`<NavigationHeader
  title="Factures"
  subtitle="12 en attente"
  actions={<IconButton variant="secondary" size="sm" aria-label="Rechercher" icon={<Search />} />}
/>`}
              >
                <Phone>
                  <NavigationHeader
                    as="h3"
                    title="Factures"
                    subtitle="12 en attente"
                    actions={<IconButton variant="secondary" size="sm" aria-label="Rechercher" icon={<Search />} />}
                  />
                </Phone>
                <Phone>
                  <NavigationHeader
                    as="h3"
                    backHref="#"
                    title="Paramètres"
                    actions={<IconButton variant="secondary" size="sm" aria-label="Plus d'options" icon={<Ellipsis />} />}
                  />
                </Phone>
              </Preview>
            </Subsection>
            <Subsection title="App · Stack" description="Retour, titre centré, une action à droite.">
              <Preview
                code={`<NavigationHeader
  type="stack"
  backHref="/factures"
  title="Facture F-2026-042"
  actions={<IconButton variant="secondary" size="sm" aria-label="Plus d'options" icon={<Ellipsis />} />}
/>`}
              >
                <Phone>
                  <NavigationHeader
                    as="h3"
                    type="stack"
                    backHref="#"
                    title="Facture F-2026-042"
                    actions={<IconButton variant="secondary" size="sm" aria-label="Plus d'options" icon={<Ellipsis />} />}
                  />
                </Phone>
                <Phone>
                  <NavigationHeader as="h3" type="stack" backHref="#" title="Nouveau client" />
                </Phone>
              </Preview>
            </Subsection>
            <Subsection title="Web · Principal">
              <Preview
                code={`<NavigationHeader
  platform="web"
  icon={<FileText />}
  title="Factures"
  subtitle="12 en attente"
  actions={<Button iconLeft={<Plus />}>Nouvelle facture</Button>}
/>`}
              >
                <NavigationHeader
                  as="h3"
                  platform="web"
                  icon={<FileText />}
                  title="Factures"
                  subtitle="12 en attente"
                  actions={<Button iconLeft={<Plus />}>Nouvelle facture</Button>}
                />
              </Preview>
            </Subsection>
            <Subsection title="Web · Secondary" description="Le lien Retour au-dessus du titre.">
              <Preview
                code={`<NavigationHeader
  platform="web"
  type="secondary"
  backHref="/factures"
  title="Facture F-2026-042"
  subtitle="Envoyée le 12 octobre"
  actions={<Button variant="secondary" iconLeft={<Download />}>Télécharger</Button>}
/>`}
              >
                <NavigationHeader
                  as="h3"
                  platform="web"
                  type="secondary"
                  backHref="#"
                  title="Facture F-2026-042"
                  subtitle="Envoyée le 12 octobre"
                  actions={
                    <Button variant="secondary" iconLeft={<Download />}>
                      Télécharger
                    </Button>
                  }
                />
              </Preview>
            </Subsection>
          </div>
        ),
      }}
      states={{
        description:
          "App principal : faites défiler l'écran. Quand le grand titre passe sous la barre, il réapparaît en petit au centre (comme en stack) et un filet sépare la barre du contenu ; il se replie dans l'autre sens au retour en haut. App stack : le titre reste centré et passe à la ligne s'il est trop long. Web : la rangée passe à la ligne quand la place manque, les actions sous le titre.",
        children: (
          <Preview>
            <div className="mx-auto h-110 w-full max-w-98 overflow-y-auto rounded-2xl border border-border">
              <NavigationHeader
                as="h3"
                title="Factures"
                subtitle="12 en attente"
                actions={<IconButton variant="secondary" size="sm" aria-label="Rechercher" icon={<Search />} />}
              />
              <ItemGroup asChild className="px-4 pb-4">
                <ul>
                  {INVOICES.map((invoice) => (
                    <li key={invoice.number}>
                      <Item variant="outline">
                        <ItemContent>
                          <ItemTitle>{invoice.number}</ItemTitle>
                          <ItemDescription>{invoice.client}</ItemDescription>
                        </ItemContent>
                      </Item>
                    </li>
                  ))}
                </ul>
              </ItemGroup>
            </div>
            <Phone>
              <NavigationHeader
                as="h3"
                type="stack"
                backHref="#"
                title="Facture F-2026-042 · Atelier Dupont et associés"
                actions={
                  <>
                    <IconButton variant="secondary" size="sm" aria-label="Télécharger" icon={<Download />} />
                    <IconButton variant="secondary" size="sm" aria-label="Plus d'options" icon={<Ellipsis />} />
                  </>
                }
              />
            </Phone>
            <div className="w-full max-w-120 rounded-2xl border border-border p-4">
              <NavigationHeader
                as="h3"
                platform="web"
                icon={<FileText />}
                title="Factures"
                subtitle="12 en attente"
                actions={
                  <>
                    <Button variant="secondary" iconLeft={<Download />}>
                      Exporter
                    </Button>
                    <Button iconLeft={<Plus />}>Nouvelle facture</Button>
                  </>
                }
              />
            </div>
          </Preview>
        ),
      }}
      content={
        <>
          Titre : le nom de la page (« Factures »), pas une phrase. Sous-titre : un complément utile (« 12 en
          attente »).
        </>
      }
      doDont={[
        {
          do: "Une page de l'app : Navigation Header, avec retour et actions.",
          dont: "Un écran de parcours web : le titre seul suffit → Page Header.",
        },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
