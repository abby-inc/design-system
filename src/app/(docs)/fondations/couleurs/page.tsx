import { PageHeader } from "@/components/docs/page-header";
import { Section } from "@/components/docs/section";
import { Swatch } from "@/components/docs/swatch";

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];

const RULES = [
  ["Toujours un rôle", "Un composant ou une maquette prend un rôle (bg-primary, text-foreground…). Les primitives sont cachées : elles ne servent qu'à définir les rôles."],
  ["Un rôle = un usage", "primary pour l'action principale, foreground pour le texte, border pour les contours… On ne prend pas un rôle pour sa teinte."],
  ["Paires fond / texte", "Chaque fond a son texte : primary → primary-foreground, destructive-soft → destructive-soft-foreground, highlight-subtle → highlight-soft-foreground."],
  ["États", "-hover, -pressed sur le rôle de base ; le focus passe toujours par ring (ring-destructive pour une action qui détruit)."],
  ["Rose", "highlight… porte la marque, jamais l'information seule."],
  ["Gris sur gris", "muted et secondary ont la même valeur : pas d'élément soft sur une surface déjà grise."],
  ["Nouveau besoin", "Pas de couleur en dur : on demande un rôle. Une primitive ne s'ajoute qu'avec son rôle."],
];

const ROLES: { title: string; tokens: [string, string, string][] }[] = [
  {
    title: "Surfaces",
    tokens: [
      ["background", "white", "marine/800"],
      ["card", "white", "marine/800"],
      ["card-hover", "grey/50", "marine/700"],
      ["popover", "white", "marine/700"],
      ["surface-subtle", "grey/50", "marine/900"],
      ["canvas", "beige/100", "beige/900"],
      ["canvas-border", "beige/200", "beige/800"],
      ["overlay", "marine/800 à 40 %", "black à 60 %"],
    ],
  },
  {
    title: "Texte",
    tokens: [
      ["foreground", "marine/800", "grey/50"],
      ["muted-foreground", "grey/600", "grey/300"],
      ["card-foreground", "marine/800", "grey/50"],
      ["popover-foreground", "marine/800", "grey/50"],
      ["secondary-foreground", "marine/800", "grey/50"],
      ["accent-foreground", "marine/800", "grey/50"],
    ],
  },
  {
    title: "Action",
    tokens: [
      ["primary", "marine/800", "marine/100"],
      ["primary-hover", "marine/700", "marine/200"],
      ["primary-pressed", "marine/900", "marine/300"],
      ["primary-border", "marine/900", "marine/300"],
      ["primary-foreground", "white", "marine/900"],
      ["secondary", "grey/100", "marine/700"],
      ["accent", "grey/100", "marine/700"],
    ],
  },
  {
    title: "Muted",
    tokens: [
      ["muted", "grey/100", "marine/700"],
      ["muted-hover", "grey/200", "marine/600"],
      ["muted-pressed", "grey/300", "marine/500"],
    ],
  },
  {
    title: "Bordures et focus",
    tokens: [
      ["border", "grey/200", "marine/700"],
      ["input", "grey/200", "marine/600"],
      ["input-hover", "grey/400", "marine/400"],
      ["ring", "bubblegum/200", "bubblegum/300"],
      ["ring-destructive", "red/300", "red/400"],
      ["highlight-border", "bubblegum/300", "bubblegum/300"],
    ],
  },
  {
    title: "Destructive",
    tokens: [
      ["destructive", "red/600", "red/300"],
      ["destructive-hover", "red/700", "red/200"],
      ["destructive-pressed", "red/800", "red/100"],
      ["destructive-foreground", "white", "red/900"],
      ["destructive-soft", "red/100", "red/900"],
      ["destructive-soft-hover", "red/200", "red/800"],
      ["destructive-soft-pressed", "red/300", "red/700"],
      ["destructive-soft-foreground", "red/800", "red/200"],
    ],
  },
  {
    title: "Statuts",
    tokens: [
      ["success", "green/500", "green/500"],
      ["success-foreground", "green/900", "green/900"],
      ["success-soft", "green/100", "green/900"],
      ["success-soft-foreground", "green/800", "green/200"],
      ["warning", "orange/500", "orange/500"],
      ["warning-foreground", "orange/900", "orange/900"],
      ["warning-soft", "orange/100", "orange/900"],
      ["warning-soft-foreground", "orange/800", "orange/200"],
      ["info", "cyan/500", "cyan/500"],
      ["info-foreground", "cyan/900", "cyan/900"],
      ["info-soft", "cyan/100", "cyan/900"],
      ["info-soft-foreground", "cyan/800", "cyan/200"],
    ],
  },
  {
    title: "Marque (rose)",
    tokens: [
      ["highlight", "bubblegum/200", "bubblegum/200"],
      ["highlight-foreground", "bubblegum/800", "bubblegum/800"],
      ["highlight-soft", "bubblegum/100", "bubblegum/800"],
      ["highlight-soft-foreground", "bubblegum/800", "bubblegum/100"],
      ["highlight-subtle", "bubblegum/50", "bubblegum/900"],
      ["highlight-subtle-hover", "bubblegum/100", "bubblegum/800"],
      ["highlight-subtle-pressed", "bubblegum/200", "bubblegum/700"],
    ],
  },
  {
    title: "Sidebar",
    tokens: [
      ["sidebar", "grey/50", "marine/900"],
      ["sidebar-foreground", "grey/700", "grey/300"],
      ["sidebar-accent", "grey/100", "marine/700"],
      ["sidebar-accent-foreground", "grey/900", "grey/50"],
      ["sidebar-primary", "grey/700", "marine/100"],
      ["sidebar-primary-foreground", "white", "marine/900"],
      ["sidebar-border", "grey/200", "marine/700"],
    ],
  },
  {
    title: "Graphiques",
    tokens: [
      ["chart-1", "bubblegum/100", "bubblegum/100"],
      ["chart-2", "bubblegum/200", "bubblegum/200"],
      ["chart-3", "bubblegum/300", "bubblegum/300"],
      ["chart-4", "bubblegum/400", "bubblegum/400"],
      ["chart-5", "bubblegum/500", "bubblegum/500"],
    ],
  },
];

const PALETTES = [
  ["marine", "Marine — action principale, texte"],
  ["bubblegum", "Bubblegum — marque, focus, graphiques"],
  ["grey", "Grey — surfaces, bordures, texte secondaire"],
  ["beige", "Beige — canvas"],
  ["cyan", "Cyan — info"],
  ["green", "Green — succès"],
  ["orange", "Orange — avertissement"],
  ["red", "Red — destructif, erreur"],
  ["fluo", "Fluo — sans rôle pour l'instant"],
];

const NEUTRALS = ["white", "black", "alpha-black-5", "alpha-black-10", "alpha-black-20", "alpha-black-40", "alpha-white-50", "alpha-white-80"];

const CONTRASTS = [
  ["foreground / background", "14,5:1 · texte · ✓ 4,5:1", "13,7:1"],
  ["muted-foreground / background", "5,4:1 · texte secondaire · ✓ 4,5:1", "8,2:1"],
  ["muted-foreground / muted", "4,7:1 · texte secondaire sur gris · ✓ 4,5:1", "5,9:1"],
  ["muted-foreground / canvas", "4,7:1 · texte secondaire sur canvas · ✓ 4,5:1", "9,6:1"],
  ["primary-foreground / primary", "14,5:1 · bouton principal · ✓ 4,5:1", "13,8:1"],
  ["secondary-foreground / secondary", "12,5:1 · bouton secondaire · ✓ 4,5:1", "9,8:1"],
  ["destructive-foreground / destructive", "5,9:1 · bouton destructif · ✓ 4,5:1", "7,5:1"],
  ["destructive-soft-foreground / destructive-soft", "10,3:1 · alerte, badge erreur · ✓ 4,5:1", "10,4:1"],
  ["destructive / background", "5,9:1 · texte d'erreur · ✓ 4,5:1", "6,6:1"],
  ["success-soft-foreground / success-soft", "7,9:1 · badge succès · ✓ 4,5:1", "10,8:1"],
  ["warning-soft-foreground / warning-soft", "8,0:1 · badge avertissement · ✓ 4,5:1", "10,4:1"],
  ["info-soft-foreground / info-soft", "9,6:1 · badge info · ✓ 4,5:1", "11,9:1"],
  ["highlight-soft-foreground / highlight-subtle", "10,4:1 · badge rose · ✓ 4,5:1", "12,9:1"],
  ["highlight-foreground / highlight", "6,5:1 · rose plein · ✓ 4,5:1", "6,5:1"],
  ["border / background", "1,4:1 · séparateur, contour de carte · décoratif, pas de seuil", "1,4:1"],
  ["input / background", "1,4:1 · contour de champ au repos · sous 3:1, assumé (décision du 15/10/2026)", "2,0:1"],
  ["input-hover / background", "2,5:1 · contour de champ au survol · sous 3:1, assumé (décision du 15/10/2026)", "4,0:1"],
  ["ring / background", "1,9:1 · anneau de focus · sous 3:1, assumé (rose de marque)", "5,8:1"],
];

function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-left text-sm">
        <thead className="bg-surface-subtle text-muted-foreground">
          <tr>
            {head.map((cell, i) => (
              <th key={cell} className={i === 0 ? "w-64 px-5 py-3 font-semibold" : "px-5 py-3 font-semibold"}>
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row) => (
            <tr key={row[0]}>
              {row.map((cell, i) => (
                <td key={i} className="px-5 py-3 align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ColorsPage() {
  return (
    <>
      <PageHeader eyebrow="Fondations" title="Couleurs">
        Deux niveaux : des primitives cachées, des rôles sémantiques publiés. Un composant ne prend que des rôles.
        Source : Figma « Design System - Rebranding », v1.0.0.
      </PageHeader>

      <Section title="Règles">
        <Table head={["Règle", "Détail"]} rows={RULES} />
      </Section>

      <Section
        title="Rôles sémantiques"
        description="Les seuls tokens utilisables dans les composants : bg-primary, text-foreground, border-border…"
      >
        <div className="flex flex-col gap-8">
          {ROLES.map(({ title, tokens }) => (
            <div key={title} className="flex flex-col gap-3">
              <h3 className="text-sm font-semibold">{title}</h3>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {tokens.map(([token, light, dark]) => (
                  <Swatch key={token} token={token} alias={light} darkAlias={dark} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Primitives"
        description="Pas de classe Tailwind : elles n'existent qu'en variables CSS (--marine-800…) pour définir les rôles."
      >
        <div className="flex flex-col gap-8">
          {PALETTES.map(([palette, title]) => (
            <div key={palette} className="flex flex-col gap-3">
              <h3 className="text-sm font-semibold">{title}</h3>
              <div className="grid grid-cols-5 gap-3 sm:grid-cols-10">
                {STEPS.map((step) => (
                  <Swatch key={step} variable={`--${palette}-${step}`} label={String(step)} />
                ))}
              </div>
            </div>
          ))}
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold">Neutres et alphas</h3>
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-8">
              {NEUTRALS.map((name) => (
                <Swatch key={name} variable={`--${name}`} label={name} />
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section
        title="Contrastes"
        description="Seuils : 4,5:1 pour un texte, 3:1 pour un contour ou une icône utile. Le thème sombre est une proposition, absente du Figma."
      >
        <Table head={["Paire (texte / fond)", "Clair · usage · seuil", "Sombre"]} rows={CONTRASTS} />
      </Section>
    </>
  );
}
