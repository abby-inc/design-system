import { DocTable } from "@/components/docs/doc-table";
import { FoundationDoc } from "@/components/docs/doc-page";
import { Section } from "@/components/docs/section";
import { cn } from "@/lib/utils";

const RULES = [
  ["Toujours un style", "Jamais de texte sans style : le style dit le rôle, pas la taille."],
  ["La graisse suit le rôle", "display et heading en Bold, label en Semibold, body en Regular. Un texte Semibold est un label, pas un body épaissi."],
  ["Rôles", "display · brand : marketing ; heading : titres d'écran et de section ; label : interface (boutons, champs, onglets) ; body : texte à lire."],
  ["Playfair (brand)", "Un mot ou un titre de moment de marque (accueil, succès, offre). Jamais dans l'interface courante, jamais un paragraphe."],
  ["Titre en deux temps", "display (Bold) + brand au même corps : le mot Playfair est en Bold Italic, jamais en Italic fin. brand hérite de la graisse de son titre."],
  ["Mot en rose", "text-highlight-text sur fond de page (4,9:1 en clair, 10:1 en sombre). highlight-foreground ne s'emploie que sur un fond highlight."],
  ["Taille minimale", "12 px."],
  ["Interligne", "Paragraphe de 3 lignes et plus ≥ 1,4 → body-md 16/24 ; texte court en body-sm 14/18 ; titres 1,1 à 1,3."],
  ["Interlettrage", "0, sauf display et brand xl/lg (−1 % et −0,5 %)."],
  ["Hiérarchie", "Un label n'est jamais plus gros qu'un titre de même niveau."],
];

const SAMPLE = "Gérez votre activité simplement";

const SCALE: { className: string; spec: string; sample?: string }[] = [
  { className: "text-heading-lg", spec: "Bold 28 / 36" },
  { className: "text-heading-md", spec: "Bold 22 / 28" },
  { className: "text-heading-sm", spec: "Bold 18 / 24" },
  { className: "text-label-xl", spec: "Semibold 20 / 28" },
  { className: "text-label-lg", spec: "Semibold 16 / 20" },
  { className: "text-label-md", spec: "Semibold 14 / 18" },
  { className: "text-label-sm", spec: "Semibold 12 / 16" },
  { className: "text-body-lg", spec: "Regular 18 / 28" },
  { className: "text-body-md", spec: "Regular 16 / 24" },
  { className: "text-body-sm", spec: "Regular 14 / 18" },
  { className: "text-body-xs", spec: "Regular 12 / 16" },
  { className: "font-brand italic font-black text-brand-xl", spec: "Black Italic 56 / 60 · −1 %", sample: "simplement" },
  { className: "font-brand italic font-bold text-brand-xl", spec: "Bold Italic 56 / 60 · −1 %", sample: "simplement" },
  { className: "font-brand italic text-brand-xl", spec: "Italic 56 / 60 · −1 %", sample: "simplement" },
  { className: "font-brand italic font-black text-brand-lg", spec: "Black Italic 40 / 44 · −0,5 %", sample: "simplement" },
  { className: "font-brand italic font-bold text-brand-lg", spec: "Bold Italic 40 / 44 · −0,5 %", sample: "simplement" },
  { className: "font-brand italic text-brand-lg", spec: "Italic 40 / 44 · −0,5 %", sample: "simplement" },
  { className: "font-brand italic font-bold text-brand-md", spec: "Bold Italic 28 / 32", sample: "simplement" },
  { className: "font-brand italic text-brand-md", spec: "Italic 28 / 32", sample: "simplement" },
  { className: "text-display-xl", spec: "Bold 56 / 60 · −1 %", sample: "Votre activité" },
  { className: "text-display-lg", spec: "Bold 40 / 44 · −0,5 %", sample: "Votre activité" },
];

const FAMILIES = [
  ["Averta CY", "Toute l'interface : display, heading, label, body. Regular, Semibold, Bold."],
  ["Playfair Display", "brand-* seulement : Italic et Bold Italic, 56 · 40 · 28. Un mot mis en avant dans un titre de marque."],
];

export default function TypographyPage() {
  return (
    <FoundationDoc
      title="Typographie"
      intro={
        <>
          Averta CY pour toute l&apos;interface, Playfair Display en italique pour les moments de marque. Un style = un
          rôle : la classe porte taille, interligne, graisse et interlettrage. Source : Figma « Design System -
          Rebranding ».
        </>
      }
      rules={RULES}
    >
      <Section
        title="Échelle"
        description="Taille / interligne en pixels. Les styles brand se composent : font-brand italic text-brand-*, plus font-bold pour la version Bold Italic, ou font-black (900, Playfair seulement) pour l'accent d'un grand titre de marque."
      >
        <div className="flex flex-col divide-y divide-border">
          {SCALE.map((item) => (
            <div key={item.className} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:gap-6">
              <div className="flex w-52 shrink-0 flex-col">
                <code className="font-mono text-label-sm">{item.className}</code>
                <span className="text-body-xs text-muted-foreground">{item.spec}</span>
              </div>
              <p className={cn("min-w-0", item.className)}>{item.sample ?? SAMPLE}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Titre en deux temps" description="display (Averta Bold) et brand (Playfair Bold Italic) au même corps : l'italique porte le mot accentué, à graisse égale.">
        <p className="text-display-xl">
          Votre activité, <span className="font-brand font-bold italic text-brand-xl text-highlight-text">simplement</span>
        </p>
      </Section>

      <Section title="Familles">
        <DocTable head={["Famille", "Usage"]} rows={FAMILIES} />
      </Section>

      <Section title="Code">
        <p className="font-mono text-body-md">const facture = await abby.creerFacture(client);</p>
      </Section>
    </FoundationDoc>
  );
}
