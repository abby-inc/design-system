import { Download, Ellipsis, FileText, Plus, Search } from "lucide-react";
import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { Subsection } from "@/components/docs/section";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item";
import { NavigationHeader } from "@/components/ui/navigation-header";

const USAGE = [
  ["Page d'un onglet (app)", "platform app · type principal : grand titre et actions sur la même ligne, sans retour (Facturation, Compte…)."],
  ["Page empilée (app)", "type stack : barre retour + actions, grand titre dessous qui se replie dans la barre au défilement (détail d'une facture)."],
  ["En-tête de modale (app)", "type stack compact : barre seule, titre centré (Modal Stack)."],
  ["Page web", "platform web · type principal (icône, titre, actions) ou secondary (Retour et actions en haut, titre dessous qui se replie au défilement)."],
  ["Parcours (app)", "Type Stepper : en réserve dans le Figma (pas de progression dans l'onboarding), pas encore construit."],
  ["Ne pas utiliser pour", "Le titre d'un écran de parcours web → Page Header."],
];

const A11Y = [
  ["Niveau", "Le titre est le h1 de la page (prop as pour un autre niveau). Dans cette page de doc, les aperçus utilisent h3."],
  ["Retour", "Sur app, un Icon Button dont le nom accessible est « Retour » (backLabel). Sur web, le mot est affiché."],
  ["Actions", "Ordre de lecture : titre puis actions (app stack : retour, actions, puis titre, comme iOS). Chaque Icon Button porte son aria-label."],
  ["Défilement", "Le petit titre qui apparaît dans la barre est caché aux lecteurs d'écran : le grand titre reste le seul titre. Avec « réduire les animations », il apparaît sans glisser."],
  ["Zone sûre", "Sur app, l'en-tête descend sous l'encoche du téléphone (env(safe-area-inset-top)), à condition que la page déclare viewport-fit=cover."],
  ["Doigt", "Sur app, boutons ronds dessinés à 32 px, zone de clic invisible portée à 40 × 44 sans chevaucher le bouton voisin."],
];

const LINES = [
  { label: "Client", value: "Jean-Philippe Demart" },
  { label: "Délai de paiement", value: "30 jours" },
  { label: "Date d'émission", value: "06/10/2026" },
  { label: "Date d'échéance", value: "05/11/2026" },
  { label: "Montant HT", value: "0,00 €" },
  { label: "TVA", value: "Non applicable, art. 293 B du CGI" },
  { label: "Montant TTC", value: "0,00 €" },
  { label: "Moyen de paiement", value: "Virement" },
];

const PROPS = [
  ["platform", "app (défaut) · web"],
  ["type", "App : principal (défaut, sans retour) · stack. Web : principal · secondary"],
  ["compact", "App stack : barre seule, titre centré, sans grand titre ni repli (Modal Stack)"],
  ["title · subtitle", "Textes ; subtitle facultatif, sous le grand titre (absent en stack compact)"],
  ["backHref · onBack", "Retour : lien ou action. En app stack et web secondary, jamais en app principal"],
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
            <Subsection title="App · Principal" description="La page d'un onglet : grand titre et actions sur la même ligne, pas de retour.">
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
              </Preview>
            </Subsection>
            <Subsection
              title="App · Stack"
              description="Une page empilée : retour et actions dans la barre, grand titre dessous. Faites défiler : quand le grand titre passe sous la barre, il réapparaît en petit au centre et un dégradé fond le contenu sous la barre."
            >
              <Preview
                code={`<NavigationHeader
  type="stack"
  backHref="/factures"
  title="Facture F-2026-042"
  subtitle="Brouillon"
  actions={<IconButton variant="secondary" size="sm" aria-label="Plus d'options" icon={<Ellipsis />} />}
/>`}
              >
                <div className="mx-auto h-110 w-full max-w-98 overflow-y-auto rounded-2xl border border-border">
                  <NavigationHeader
                    as="h3"
                    type="stack"
                    backHref="#"
                    title="Facture F-2026-042"
                    subtitle="Brouillon"
                    actions={<IconButton variant="secondary" size="sm" aria-label="Plus d'options" icon={<Ellipsis />} />}
                  />
                  <ItemGroup asChild className="px-4 pb-4">
                    <ul>
                      {LINES.map((line) => (
                        <li key={line.label}>
                          <Item variant="outline">
                            <ItemContent>
                              <ItemTitle>{line.label}</ItemTitle>
                              <ItemDescription>{line.value}</ItemDescription>
                            </ItemContent>
                          </Item>
                        </li>
                      ))}
                    </ul>
                  </ItemGroup>
                </div>
              </Preview>
            </Subsection>
            <Subsection title="App · Stack compact" description="Barre seule, titre centré : l'en-tête d'une Modal Stack.">
              <Preview code={`<NavigationHeader type="stack" compact backHref="/clients" title="Nouveau client" />`}>
                <Phone>
                  <NavigationHeader as="h3" type="stack" compact backHref="#" title="Nouveau client" />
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
            <Subsection
              title="Web · Secondary"
              description="Une page de détail : Retour et actions dans la barre du haut, grand titre dessous. Faites défiler : le titre se replie au centre de la barre, comme en app stack."
            >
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
                <div className="h-80 w-full overflow-y-auto rounded-2xl border border-border px-6">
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
                  <ItemGroup asChild className="pb-6">
                    <ul>
                      {LINES.map((line) => (
                        <li key={line.label}>
                          <Item variant="outline">
                            <ItemContent>
                              <ItemTitle>{line.label}</ItemTitle>
                              <ItemDescription>{line.value}</ItemDescription>
                            </ItemContent>
                          </Item>
                        </li>
                      ))}
                    </ul>
                  </ItemGroup>
                </div>
              </Preview>
            </Subsection>
          </div>
        ),
      }}
      states={{
        description:
          "App stack : au défilement, le grand titre se replie dans la barre (voir Variantes). En stack compact, le titre reste centré et passe à la ligne s'il est trop long. Web : la rangée passe à la ligne quand la place manque, les actions sous le titre.",
        children: (
          <Preview>
            <Phone>
              <NavigationHeader
                as="h3"
                type="stack"
                compact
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
