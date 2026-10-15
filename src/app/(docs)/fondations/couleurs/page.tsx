import { PageHeader } from "@/components/docs/page-header";
import { Section } from "@/components/docs/section";
import { Swatch } from "@/components/docs/swatch";

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];

const SEMANTIC = [
  { token: "bg", use: "Fond de page" },
  { token: "surface", use: "Fond de carte, de zone" },
  { token: "surface-strong", use: "Fond appuyé, survol" },
  { token: "fg", use: "Texte principal" },
  { token: "fg-muted", use: "Texte secondaire" },
  { token: "border", use: "Bordures, séparateurs" },
  { token: "primary", use: "Action principale, liens" },
  { token: "primary-hover", use: "Survol de l'action principale" },
  { token: "ring", use: "Focus clavier" },
];

const STATUS = ["success", "warning", "danger", "info"];

export default function ColorsPage() {
  return (
    <>
      <PageHeader eyebrow="Fondations" title="Couleurs">
        Deux niveaux : des palettes de base (50 → 900) et des tokens sémantiques. Les composants n&apos;utilisent
        que les tokens sémantiques, ce qui permet de changer de thème sans les toucher. Valeurs provisoires,
        reprises du site abby.fr.
      </PageHeader>

      <Section title="Tokens sémantiques" description="Ceux à utiliser dans les composants. Ils changent avec le thème.">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {SEMANTIC.map(({ token, use }) => (
            <div key={token} className="flex flex-col gap-1">
              <Swatch token={token} />
              <span className="text-sm text-fg-muted">{use}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Statuts" description="Couleur de texte ou d'icône, et sa version douce pour les fonds.">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {STATUS.map((status) => (
            <div key={status} className="flex flex-col gap-3">
              <Swatch token={status} />
              <Swatch token={`${status}-soft`} />
            </div>
          ))}
        </div>
      </Section>

      <Section title="Marque" description="Le jaune Abby, en accent ponctuel.">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          <Swatch token="brand-yellow" />
          <Swatch token="brand-yellow-soft" />
        </div>
      </Section>

      {["primary", "secondary", "background"].map((palette) => (
        <Section key={palette} title={`Palette ${palette}`}>
          <div className="grid grid-cols-5 gap-3 sm:grid-cols-10">
            {STEPS.map((step) => (
              <Swatch key={step} token={`${palette}-${step}`} label={String(step)} />
            ))}
          </div>
        </Section>
      ))}
    </>
  );
}
