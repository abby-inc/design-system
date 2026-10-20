import { DocTable } from "@/components/docs/doc-table";
import { FoundationDoc } from "@/components/docs/doc-page";
import { Section } from "@/components/docs/section";

const MOTION = [
  ["duration-fast", "150 ms · survol, focus, petits changements d'état (durée par défaut de transition-*)"],
  ["duration-normal", "200 ms · ouverture d'une liste, d'un Accordion"],
  ["duration-slow", "300 ms · Sheet, Dialog, Modal Stack qui entrent"],
  ["ease-out", "cubic-bezier(0.16, 1, 0.3, 1) · ce qui entre ou apparaît (courbe par défaut)"],
  ["ease-in-out", "cubic-bezier(0.65, 0, 0.35, 1) · ce qui se déplace d'un point à un autre"],
];

const PRESS = [
  ["pressable", "97 % pendant l'appui · Button, Icon Button, Social Button, Toggle"],
  ["pressable-subtle", "99 % pendant l'appui · grandes surfaces cliquables : Item, Card cliquable"],
];

const RULES = [
  ["Mouvement réduit", "« Réduire les animations » du système respecté : tout devient un fondu d'opacité de 150 ms, sans glisser, grandir, tourner ni rebondir, et sans effet d'appui. Le Spinner pulse au lieu de tourner. Géré globalement dans tokens.css : une nouvelle animation qui déplace y ajoute sa version en fondu."],
  [
    "Appui",
    "Tout ce qui se clique comme un bouton se réduit légèrement pendant l'appui, avec la même classe partout. Jamais sur un champ de saisie, une case à cocher ou un lien dans le texte.",
  ],
];

const Z_INDEX = [
  ["z-sticky", "10 · en-tête ou barre collée au défilement"],
  ["z-header", "20 · Navigation Header"],
  ["z-overlay", "40 · voile bg-overlay"],
  ["z-modal", "50 · Dialog, Sheet, Modal Stack"],
  ["z-popover", "50 · Dropdown Menu (au-dessus de la page ; ouvert depuis une fenêtre, il passe devant par l'ordre du DOM)"],
  ["z-toast", "100 · notifications éphémères, toujours au-dessus"],
];

const BREAKPOINTS = [
  ["sm:", "640 · grand mobile"],
  ["md:", "768 · tablette : passage Responsive Mobile → Desktop"],
  ["lg:", "1024 · desktop"],
  ["xl:", "1280 · desktop large, largeur des maquettes web"],
  ["2xl:", "1536 · très grand écran"],
];

/** Première colonne en code : c'est la classe à écrire. */
const asCode = (rows: string[][]) =>
  rows.map(([name, value]) => [
    <code key={name} className="font-mono text-label-sm">
      {name}
    </code>,
    value,
  ]);

const OPACITY = [["opacity-disabled", "50 % · état Disabled : tout le composant passe à 50 % (disabled:opacity-disabled)"]];

export default function OtherTokensPage() {
  return (
    <FoundationDoc
      title="Autres tokens"
      intro={
        <>
          Mouvement, superposition, points de rupture et opacité : des valeurs pour le code, peu visibles dans une
          maquette mais à respecter.
        </>
      }
      rules={RULES}
    >
      <Section title="Mouvement" description="Survolez les blocs : même trajet, trois durées.">
        <DocTable head={["Classe", "Valeur · usage"]} rows={asCode(MOTION)} />
        <div className="flex flex-wrap gap-4">
          {(["duration-fast", "duration-normal", "duration-slow"] as const).map((duration) => (
            <div
              key={duration}
              className={`group flex h-16 w-48 items-center rounded-2xl border border-border px-3 transition-colors ${duration} hover:bg-muted`}
            >
              <span className={`size-6 rounded-full bg-highlight transition-transform ease-out ${duration} group-hover:translate-x-32`} />
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Appui"
        description="Appuyez sans relâcher : le bloc se réduit, puis reprend sa taille au relâchement (duration-fast, ease-out). Rien ne bouge autour."
      >
        <DocTable head={["Classe", "Valeur · usage"]} rows={asCode(PRESS)} />
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" className="pressable h-11 rounded-full bg-primary px-5 text-label-md text-primary-foreground hover:bg-primary-hover active:bg-primary-pressed">
            pressable
          </button>
          <button type="button" className="pressable-subtle flex h-20 w-72 items-center rounded-2xl border border-border px-5 text-left text-label-md hover:bg-card-hover">
            pressable-subtle
          </button>
        </div>
      </Section>

      <Section title="Superposition (z-index)">
        <DocTable head={["Classe", "Valeur · usage"]} rows={asCode(Z_INDEX)} />
      </Section>

      <Section title="Points de rupture" description="Largeur minimale en px, préfixes Tailwind.">
        <DocTable head={["Préfixe", "Largeur min. · usage"]} rows={asCode(BREAKPOINTS)} />
      </Section>

      <Section title="Opacité">
        <DocTable head={["Classe", "Valeur · usage"]} rows={asCode(OPACITY)} />
      </Section>
    </FoundationDoc>
  );
}
