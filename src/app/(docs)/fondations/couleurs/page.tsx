import { DocTable } from "@/components/docs/doc-table";
import { FoundationDoc } from "@/components/docs/doc-page";
import { Section } from "@/components/docs/section";
import { Swatch } from "@/components/docs/swatch";

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];
const NIGHT_STEPS = [400, 500, 600, 700, 800, 900];

const RULES = [
  ["Toujours un rôle", "Un composant ou une maquette prend un rôle (bg-primary, text-foreground…). Les primitives sont cachées : elles ne servent qu'à définir les rôles."],
  ["Un rôle = un usage", "primary pour l'action principale, foreground pour le texte, border pour les contours… On ne prend pas un rôle pour sa teinte."],
  ["Paires fond / texte", "Chaque fond a son texte : primary → primary-foreground, destructive-soft → destructive-soft-foreground, highlight-subtle → highlight-soft-foreground."],
  ["États", "-hover, -pressed sur le rôle de base ; le focus passe toujours par un halo gris (ring) et une bordure focus-border, en ring-destructive pour une action qui détruit ou un champ en erreur."],
  ["Rose", "highlight… porte la marque, jamais l'information seule. Texte rose sur fond de page : highlight-text."],
  ["Fond d'illustration", "illustration : le fond d'un panneau d'illustration (templates Auth et Step), beige en clair, beige foncé en sombre, comme canvas. Les dessins se détachent du fond sombre par leur halo de couleur. Pour un fond beige ordinaire : canvas."],
  ["Gris sur gris", "muted et secondary ont la même valeur : pas d'élément soft sur une surface déjà grise."],
  ["Nouveau besoin", "Pas de couleur en dur : on demande un rôle. Une primitive ne s'ajoute qu'avec son rôle."],
];

const ROLES: { title: string; tokens: [string, string, string][] }[] = [
  {
    title: "Surfaces",
    tokens: [
      ["background", "white", "night/800"],
      ["card", "white", "night/700"],
      ["card-hover", "grey/50", "night/600"],
      ["popover", "white", "night/600"],
      ["popover-hover", "grey/50", "night/500"],
      ["surface-subtle", "grey/50", "night/900"],
      ["canvas", "beige/100", "beige/900"],
      ["canvas-border", "beige/200", "beige/800"],
      ["illustration", "beige/100", "beige/900"],
      ["overlay", "marine/800 à 40 %", "black à 60 %"],
    ],
  },
  {
    title: "Texte",
    tokens: [
      ["foreground", "marine/800", "grey/100"],
      ["muted-foreground", "grey/600", "grey/400"],
      ["card-foreground", "marine/800", "grey/100"],
      ["popover-foreground", "marine/800", "grey/100"],
      ["secondary-foreground", "marine/800", "grey/100"],
      ["accent-foreground", "marine/800", "grey/100"],
      ["illustration-foreground", "marine/800", "grey/100"],
    ],
  },
  {
    title: "Illustrations",
    tokens: [
      ["illustration-line", "black", "black"],
      ["illustration-detail", "black", "black"],
      ["illustration-light", "white", "white"],
      ["illustration-cyan", "cyan/400", "cyan/400"],
      ["illustration-rose", "bubblegum/200", "bubblegum/200"],
      ["illustration-creme", "beige/100", "beige/100"],
      ["illustration-fluo", "fluo/500", "fluo/500"],
    ],
  },
  {
    title: "Action",
    tokens: [
      ["primary", "marine/800", "grey/100"],
      ["primary-hover", "marine/700", "grey/200"],
      ["primary-pressed", "marine/900", "grey/300"],
      ["primary-border", "marine/900", "grey/300"],
      ["primary-foreground", "white", "night/800"],
      ["secondary", "grey/100", "night/500"],
      ["accent", "grey/100", "night/500"],
    ],
  },
  {
    title: "Muted",
    tokens: [
      ["muted", "grey/100", "night/500"],
      ["muted-hover", "grey/200", "night/400"],
      ["muted-pressed", "grey/300", "grey/800"],
    ],
  },
  {
    title: "Bordures et focus",
    tokens: [
      ["border", "grey/200", "white à 10 %"],
      ["input", "grey/200", "white à 14 %"],
      ["input-hover", "grey/400", "white à 30 %"],
      ["ring", "grey/400 à 50 %", "grey/400 à 50 %"],
      ["focus-border", "grey/400", "grey/500"],
      ["ring-destructive", "red/600 à 70 %", "red/400 à 70 %"],
      ["highlight-border", "bubblegum/300", "bubblegum/300"],
    ],
  },
  {
    title: "Destructive",
    tokens: [
      ["destructive", "red/600", "red/400"],
      ["destructive-hover", "red/700", "red/300"],
      ["destructive-pressed", "red/800", "red/500"],
      ["destructive-foreground", "white", "night/800"],
      ["destructive-soft", "red/100", "red/500 à 16 %"],
      ["destructive-soft-hover", "red/200", "red/500 à 24 %"],
      ["destructive-soft-pressed", "red/300", "red/500 à 32 %"],
      ["destructive-soft-foreground", "red/800", "red/300"],
    ],
  },
  {
    title: "Statuts",
    tokens: [
      ["success", "green/500", "green/500"],
      ["success-foreground", "green/900", "green/900"],
      ["success-soft", "green/100", "green/500 à 16 %"],
      ["success-soft-foreground", "green/800", "green/300"],
      ["warning", "orange/500", "orange/500"],
      ["warning-foreground", "orange/900", "orange/900"],
      ["warning-soft", "orange/100", "orange/500 à 16 %"],
      ["warning-soft-foreground", "orange/800", "orange/300"],
      ["info", "cyan/500", "cyan/500"],
      ["info-foreground", "cyan/900", "cyan/900"],
      ["info-soft", "cyan/100", "cyan/500 à 16 %"],
      ["info-soft-foreground", "cyan/800", "cyan/300"],
    ],
  },
  {
    title: "Marque (rose)",
    tokens: [
      ["highlight", "bubblegum/200", "bubblegum/200"],
      ["highlight-foreground", "bubblegum/800", "bubblegum/800"],
      ["highlight-soft", "bubblegum/100", "bubblegum/300 à 20 %"],
      ["highlight-soft-foreground", "bubblegum/800", "bubblegum/100"],
      ["highlight-subtle", "bubblegum/50", "bubblegum/300 à 12 %"],
      ["highlight-subtle-hover", "bubblegum/100", "bubblegum/300 à 18 %"],
      ["highlight-soft-hover", "bubblegum/100 + 40 % de 200", "bubblegum/300 à 28 %"],
      ["highlight-subtle-pressed", "bubblegum/200", "bubblegum/300 à 24 %"],
      ["highlight-text", "bubblegum/600", "bubblegum/200"],
    ],
  },
  {
    title: "Sidebar",
    tokens: [
      ["sidebar", "grey/50", "night/900"],
      ["sidebar-foreground", "grey/700", "grey/300"],
      ["sidebar-accent", "grey/100", "night/600"],
      ["sidebar-accent-foreground", "grey/900", "grey/100"],
      ["sidebar-primary", "grey/700", "grey/100"],
      ["sidebar-primary-foreground", "white", "night/800"],
      ["sidebar-border", "grey/200", "white à 6 %"],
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
  ["night", "Night — fonds du thème sombre (ajout, absent du Figma)"],
];

const NEUTRALS = ["white", "black", "transparent"];

const ALPHAS = [
  "alpha-white-6", "alpha-white-10", "alpha-white-14", "alpha-white-20", "alpha-white-30", "alpha-white-40", "alpha-white-50", "alpha-white-70", "alpha-white-75", "alpha-white-80", "alpha-white-85", "alpha-white-90", "alpha-white-95",
  "alpha-black-3", "alpha-black-5", "alpha-black-10", "alpha-black-15", "alpha-black-20", "alpha-black-25", "alpha-black-30", "alpha-black-40", "alpha-black-50", "alpha-black-75",
];

const CONTRASTS = [
  ["foreground / background", "14,5:1 · texte · ✓ 4,5:1", "16,3:1"],
  ["muted-foreground / background", "5,4:1 · texte secondaire · ✓ 4,5:1", "7,7:1"],
  ["muted-foreground / muted", "4,7:1 · texte secondaire sur gris · ✓ 4,5:1", "6,1:1"],
  ["muted-foreground / canvas", "4,7:1 · texte secondaire sur canvas · ✓ 4,5:1", "6,9:1"],
  ["illustration-foreground / illustration", "12,6:1 · texte sur panneau d'illustration · ✓ 4,5:1 (ajout)", "14,6:1"],
  ["primary-foreground / primary", "14,5:1 · bouton principal · ✓ 4,5:1", "16,3:1"],
  ["secondary-foreground / secondary", "12,5:1 · bouton secondaire · ✓ 4,5:1", "12,9:1"],
  ["destructive-foreground / destructive", "5,9:1 · bouton destructif · ✓ 4,5:1", "6,1:1"],
  ["destructive-soft-foreground / destructive-soft", "10,3:1 · alerte, badge erreur · ✓ 4,5:1", "7,4:1"],
  ["destructive / background", "5,9:1 · texte d'erreur · ✓ 4,5:1", "6,1:1"],
  ["success-soft-foreground / success-soft", "7,9:1 · badge succès · ✓ 4,5:1", "8,9:1"],
  ["warning-soft-foreground / warning-soft", "8,0:1 · badge avertissement · ✓ 4,5:1", "8,8:1"],
  ["info-soft-foreground / info-soft", "9,6:1 · badge info · ✓ 4,5:1", "8,1:1"],
  ["highlight-soft-foreground / highlight-subtle", "10,4:1 · badge rose · ✓ 4,5:1", "11,6:1"],
  ["highlight-text / background", "4,9:1 · mot accentué en rose · ✓ 4,5:1 (ajout)", "10,0:1"],
  ["highlight-foreground / highlight", "6,5:1 · rose plein · ✓ 4,5:1", "6,5:1"],
  ["border / background", "1,4:1 · séparateur, contour de carte · décoratif, pas de seuil", "1,3:1"],
  ["input / background", "1,4:1 · contour de champ au repos · sous 3:1, assumé (décision du 15/10/2026)", "1,5:1"],
  ["input-hover / background", "2,5:1 · contour de champ au survol · sous 3:1, assumé (décision du 15/10/2026)", "2,7:1"],
  ["ring / background", "1,5:1 · halo de focus gris · sous 3:1, assumé (décision du 16/10/2026)", "2,8:1"],
  ["ring-destructive / background", "3,4:1 · halo de focus en erreur · ✓ 3:1", "3,5:1"],
];

export default function ColorsPage() {
  return (
    <FoundationDoc
      title="Couleurs"
      intro={
        <>
          Deux niveaux : des primitives cachées, des rôles sémantiques publiés. Un composant ne prend que des rôles.
          Source : Figma « Design System - Rebranding », v1.0.0.
        </>
      }
      rules={RULES}
    >
      <Section
        title="Rôles sémantiques"
        description="Les seuls tokens utilisables dans les composants : bg-primary, text-foreground, border-border…"
      >
        <div className="flex flex-col gap-8">
          {ROLES.map(({ title, tokens }) => (
            <div key={title} className="flex flex-col gap-3">
              <h3 className="text-label-md">{title}</h3>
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
              <h3 className="text-label-md">{title}</h3>
              <div className="grid grid-cols-5 gap-3 sm:grid-cols-10">
                {(palette === "night" ? NIGHT_STEPS : STEPS).map((step) => (
                  <Swatch key={step} variable={`--${palette}-${step}`} label={String(step)} />
                ))}
              </div>
            </div>
          ))}
          <div className="flex flex-col gap-3">
            <h3 className="text-label-md">Neutres</h3>
            <div className="grid grid-cols-5 gap-3 sm:grid-cols-10">
              {NEUTRALS.map((name) => (
                <Swatch key={name} variable={`--${name}`} label={name} />
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <h3 className="text-label-md">Alphas</h3>
            <p className="text-body-sm text-muted-foreground">Blanc et noir transparents, pour les ombres et les voiles.</p>
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 lg:grid-cols-11">
              {ALPHAS.map((name) => (
                <Swatch key={name} variable={`--${name}`} label={name.replace("alpha-", "")} />
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section
        title="Contrastes"
        description="Seuils : 4,5:1 pour un texte, 3:1 pour un contour ou une icône utile. Le thème sombre est une proposition (absente du Figma) ; les fonds translucides sont calculés sur background."
      >
        <DocTable head={["Paire (texte / fond)", "Clair · usage · seuil", "Sombre"]} rows={CONTRASTS} />
      </Section>
    </FoundationDoc>
  );
}
