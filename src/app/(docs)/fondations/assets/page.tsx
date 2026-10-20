import { AssetGallery } from "@/components/docs/asset-gallery";
import { DocTable } from "@/components/docs/doc-table";
import { FoundationDoc } from "@/components/docs/doc-page";
import { Section } from "@/components/docs/section";
import { BrandGrid } from "@/components/ui/brand-grid";
import { Logo } from "@/components/ui/logo";

const RULES = [
  ["Ne pas toucher", "Ni recoloré, ni déformé, ni lié aux variables de couleur : le rendu est imposé par la charte de chaque marque. Seule exception à « toujours un rôle de couleur ». Exception à l'exception : le mot du logo Abby suit foreground (décision de Romain du 20/10)."],
  ["Ajouter sur besoin", "Un asset entre quand un écran le réclame, pas avant."],
  ["Drapeaux", "Préférer le sélecteur natif quand la plateforme en fournit un."],
  ["Store Badge", "Déclinaison officielle de chaque store, jamais recomposée."],
  ["Thème sombre", "Les logos noirs (Apple, X, GitHub…) passent en blanc en sombre et les icônes Neutral prennent la couleur du texte ; le mot du logo Abby prend la couleur du texte (foreground : marine en clair, clair en sombre), la mascotte garde ses couleurs."],
];

const CATALOGUE = [
  ["Logo", "Logo Abby, avec ou sans mascotte, large ou small."],
  ["BrandGrid", "Trame de fond de marque sur bg-canvas, posée débordante et clippée par l'écran."],
  ["SocialIcon", "Logos de plateformes et fournisseurs d'identité (Social Button, liens). 70 marques, Original ou Neutral."],
  ["PaymentIcon", "Moyens de paiement et réseaux de cartes (Payment Form). 42 logos."],
  ["StoreBadge", "Téléchargement de l'app sur un store. 9 stores, Black ou Outline."],
  ["Flag", "Drapeaux ronds pour l'indicatif (Input Phone) et le choix d'un pays. 260 drapeaux."],
];

function Code({ children }: { children: string }) {
  return (
    <pre className="overflow-x-auto rounded-2xl border border-border bg-surface-subtle px-4 py-3 font-mono text-body-sm">
      <code>{children}</code>
    </pre>
  );
}

export default function AssetsPage() {
  return (
    <FoundationDoc
      title="Assets"
      intro={
        <>
          Logos et éléments de marque, les nôtres et ceux des autres : posés tels quels, jamais recolorés, sauf le mot du logo Abby qui suit le thème. Fichiers SVG
          exportés du Figma dans public/assets/.
        </>
      }
      rules={RULES}
    >
      <Section title="Catalogue">
        <DocTable head={["Composant", "Usage"]} rows={CATALOGUE} />
      </Section>

      <Section
        title="Logo"
        description="Avec ou sans mascotte, large (110 px) ou small (62 px). Le mot suit le thème (foreground), la mascotte garde ses couleurs."
      >
        <div className="flex flex-wrap items-end gap-10 rounded-2xl border border-border bg-background p-8">
          <Logo />
          <Logo mascotte={false} />
          <Logo size="small" />
          <Logo size="small" mascotte={false} />
        </div>
        <Code>{`<Logo />  <Logo mascotte={false} size="small" />  <Logo alt="" /> (décoratif, à côté du nom écrit)`}</Code>
      </Section>

      <Section title="Trame" description="Carreaux de 154 × 48 en canvas-border, sur bg-canvas. Suit le thème.">
        <div className="relative h-64 overflow-hidden rounded-2xl border border-border bg-canvas">
          <BrandGrid />
          <div className="relative flex h-full items-center justify-center">
            <Logo />
          </div>
        </div>
        <Code>{`<div className="relative overflow-hidden bg-canvas">
  <BrandGrid />
  …contenu en relative
</div>`}</Code>
      </Section>

      <Section title="Réseaux sociaux" description={'<SocialIcon name="Google" colors="original" />'}>
        <AssetGallery family="social" />
      </Section>

      <Section title="Moyens de paiement" description={'<PaymentIcon name="Visa" />'}>
        <AssetGallery family="payment" />
      </Section>

      <Section title="Badges de store" description={'<StoreBadge store="App Store" variant="black" />'}>
        <AssetGallery family="store" />
      </Section>

      <Section title="Drapeaux" description={'<Flag name="France" />'}>
        <AssetGallery family="flag" />
      </Section>
    </FoundationDoc>
  );
}
