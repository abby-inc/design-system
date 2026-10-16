import { Check } from "lucide-react";
import { IconGrid } from "@/components/docs/icon-grid";
import { FoundationDoc } from "@/components/docs/doc-page";
import { Section } from "@/components/docs/section";

const RULES = [
  ["Lucide seulement", "Icônes Lucide en contour. On la cherche par son sens, pas par son dessin."],
  ["Logos de marque", "Google, Apple, PayPal… sont dans Asset : Lucide n'en fournit pas."],
  ["Taille", "Une classe icon-* (12 à 24 px). La taille suit le composant : icon-sm dans un bouton md, icon-lg dans un Decorative Icon md…"],
  ["Couleur", "L'icône prend la couleur du texte du composant qui la porte (currentColor) ; jamais une couleur en dur."],
  ["Exception", "La coche du Checkbox est en 14 px dans une case de 16 : voulu."],
  ["Ajouter une icône", "L'importer depuis Lucide dans « Icons — composant source » du Figma (nom « Lucide / nom »), puis l'ajouter à la liste de la doc."],
];

const SIZES = [
  ["icon-xs", "12 px"],
  ["icon-sm", "16 px"],
  ["icon-md", "18 px"],
  ["icon-lg", "20 px"],
  ["icon-xl", "24 px"],
];

export default function IconsPage() {
  return (
    <FoundationDoc
      title="Icônes"
      intro={
        <>
          Lucide, en contour : une icône se choisit par son sens, prend une taille icon-* et la couleur du composant
          qui la porte. Code : lucide-react ici, lucide-vue-next dans le produit (mêmes noms).
        </>
      }
      rules={RULES}
      code={`import { Calendar } from "lucide-react";

<Calendar className="icon-sm" />  // couleur : celle du texte autour`}
    >
      <Section title="Tailles" description="Classes icon-xs … icon-xl, aussi en variante : [&_svg]:icon-sm.">
        <div className="flex flex-wrap items-end gap-10">
          {SIZES.map(([name, px]) => (
            <div key={name} className="flex flex-col items-center gap-2">
              <Check className={name} />
              <code className="font-mono text-label-sm">{name}</code>
              <span className="text-body-xs text-muted-foreground">{px}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Bibliothèque"
        description="Les 144 icônes gardées dans le Figma : celles des composants, des écrans et un lot de base. Les autres se réimportent depuis lucide.dev au besoin."
      >
        <IconGrid />
      </Section>
    </FoundationDoc>
  );
}
