import { FoundationDoc } from "@/components/docs/doc-page";
import { Section } from "@/components/docs/section";
import { DocTable } from "@/components/docs/doc-table";
import { Collage, COLLAGES } from "@/components/ui/collage";
import { Mascotte, MASCOTTE_COLORS, MASCOTTE_EXPRESSIONS, MASCOTTE_SIZES } from "@/components/ui/mascotte";
import { Picto, PICTO_COLORS, PICTO_SIZES, PICTOS } from "@/components/ui/picto";
import { cn } from "@/lib/utils";

const RULES = [
  ["Pas une icône", "Une illustration illustre un état ou un sujet ; une action garde son icône Lucide."],
  ["Une mascotte par écran", "Seulement aux moments qui comptent : réussite, erreur, écran vide."],
  ["Coloris selon le fond", "Cyan et Rose sur fond clair, Crème sur fond foncé, Fluo pour un accent rare."],
  ["Couleurs liées", "Les dessins sont en code et lisent les rôles illustration-* (trait, blancs, aplat du coloris) : ne pas les recolorer à la main."],
  ["Thème", "En sombre, les dessins gardent leurs couleurs (comme un autocollant) : leur halo de couleur les détache du fond."],
  ["Collage sur le panneau", "Un collage se pose sur le fond illustration d'un écran d'onboarding, seul dans son panneau : il se met à l'échelle sans être rogné."],
  ["Échelle nommée", "size prend sm, md, lg, xl ou hero. Un nombre en px reste possible pour un cas que l'échelle ne couvre pas, sans en faire une habitude."],
];

// Usages repris mot pour mot des JSDoc de mascotte.tsx et picto.tsx.
const SIZE_ROWS = [
  ["sm", MASCOTTE_SIZES.sm, "ligne, résultat de recherche", PICTO_SIZES.sm, "état vide"],
  ["md", MASCOTTE_SIZES.md, "état vide (défaut)", PICTO_SIZES.md, "état vide (défaut)"],
  ["lg", MASCOTTE_SIZES.lg, "écran de réussite", PICTO_SIZES.lg, "panneau, écran d'attente"],
  ["xl", MASCOTTE_SIZES.xl, "panneau", PICTO_SIZES.xl, "panneau, écran d'attente"],
  ["hero", MASCOTTE_SIZES.hero, "grand visuel d'écran (651 px de large, ordinateur)", PICTO_SIZES.hero, "grand visuel d'écran"],
];

const COLLAGE_LABELS: Record<string, string> = {
  demarrez: "demarrez · 3.1 Démarrez maintenant",
  situation: "situation · 3.4 Où en êtes-vous ?",
  verification: "verification · vérification du profil",
  profil: "profil · témoignage",
};

/** Les quatre collages, chacun dans un panneau illustration au format de l'emplacement (592 × 672). */
function CollageRow() {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {COLLAGES.map((name) => (
        <figure key={name} className="flex min-w-0 flex-col gap-2">
          <div className="aspect-[592/672] rounded-2xl bg-illustration">
            <Collage name={name} fill />
          </div>
          <figcaption className="text-label-sm text-muted-foreground">{COLLAGE_LABELS[name]}</figcaption>
        </figure>
      ))}
    </div>
  );
}

const COLOR_LABELS: Record<string, string> = { cyan: "Cyan", rose: "Rose", creme: "Crème", fluo: "Fluo" };

/** Crème est fait pour un fond foncé : sa colonne est posée sur primary. */
function swatchBg(color: string) {
  return color === "creme" ? "bg-primary" : "bg-surface-subtle";
}

export default function IllustrationsPage() {
  return (
    <FoundationDoc
      title="Illustrations"
      intro={
        <>
          Les pictos et la mascotte Abby, dessinés par Buzzman : ils illustrent un état, ils ne remplacent pas une icône.
        </>
      }
      rules={RULES}
    >
      <Section
        title="Picto"
        description={
          <>
            Onze dessins, quatre coloris. À poser dans un bloc vide, un état sans contenu, un écran d&apos;attente.{" "}
            <code className="font-mono">{'<Picto name="calendar" color="cyan" size="md" />'}</code>
          </>
        }
      >
        <div className="overflow-x-auto">
          <table className="text-left text-body-sm">
            <thead>
              <tr>
                <th className="pr-4" />
                {PICTO_COLORS.map((color) => (
                  <th key={color} className="px-2 pb-2 text-label-sm text-muted-foreground">
                    {COLOR_LABELS[color]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PICTOS.map((name) => (
                <tr key={name}>
                  <td className="pr-4">
                    <code className="font-mono text-label-sm">{name}</code>
                  </td>
                  {PICTO_COLORS.map((color) => (
                    <td key={color} className="p-1">
                      <div className={cn("rounded-md p-2", swatchBg(color))}>
                        <Picto name={name} color={color} size="sm" alt={`${name} ${COLOR_LABELS[color]}`} />
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section
        title="Mascotte"
        description={
          <>
            Abby, en dix expressions et deux coloris. Elle parle à la place d&apos;un texte d&apos;état : elle sourit
            quand c&apos;est réussi, s&apos;inquiète quand ça bloque, dort quand il n&apos;y a rien à voir. Une seule par
            écran. <code className="font-mono">{'<Mascotte expression="souriant" color="rose" size="md" />'}</code>
          </>
        }
      >
        <div className="overflow-x-auto">
          <table className="text-left text-body-sm">
            <thead>
              <tr>
                <th className="pr-4" />
                {MASCOTTE_COLORS.map((color) => (
                  <th key={color} className="px-2 pb-2 text-label-sm text-muted-foreground">
                    {COLOR_LABELS[color]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MASCOTTE_EXPRESSIONS.map((expression) => (
                <tr key={expression}>
                  <td className="pr-4">
                    <code className="font-mono text-label-sm">{expression}</code>
                  </td>
                  {MASCOTTE_COLORS.map((color) => (
                    <td key={color} className="p-1">
                      <div className={cn("rounded-md p-2", swatchBg(color))}>
                        <Mascotte
                          expression={expression}
                          color={color}
                          size="sm"
                          alt={`Mascotte ${expression} ${COLOR_LABELS[color]}`}
                        />
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section
        title="Collage"
        description={
          <>
            Quatre visuels composés pour le panneau d&apos;un écran d&apos;onboarding : titre de marque, notes, facture,
            cartes de profils, témoignage. Le texte est du vrai texte et les cartes sont des Card : tout suit le thème.
            Dessinés à 592 × 672, ils remplissent leur conteneur sans être rognés. Dans le panneau d&apos;un template,
            avec fill : le cadre prend toute la place du panneau, sans ratio, et ne le dépasse jamais.{" "}
            <code className="font-mono">{'<Collage name="demarrez" fill />'}</code>
          </>
        }
      >
        <CollageRow />
        {/* Aperçu sombre forcé, utile quand le site est en clair (en sombre, la rangée du dessus l'est déjà). */}
        <div className="dark:hidden">
          <div className="dark flex flex-col gap-3 rounded-3xl bg-background p-4 text-foreground">
            <p className="text-label-md">En sombre</p>
            <CollageRow />
          </div>
        </div>
        <DocTable
          head={["Écart avec le design system", "Pourquoi", "Choix (22/10)"]}
          rows={[
            ["Badge de statut fluo", "Badge n'a pas de teinte fluo", "Couleur illustration-fluo posée sur Badge, gardée dans le collage"],
            ["Notes sous le grand titre", "Badge n'a pas de taille plus grande que md", "Texte et icône agrandis dans le collage"],
            ["Frise des relances", "Process Step (pastilles numérotées) ne colle pas au dessin", "Frise construite dans le collage"],
            ["« N°1 » géant", "Aucun style de texte à cette taille", "display-xl agrandi"],
          ]}
        />
      </Section>

      <Section
        title="Tailles"
        description={
          <>
            Cinq tailles communes aux deux, mêmes pas jusqu&apos;à xl ; hero diffère, la mascotte remplit un panneau
            d&apos;écran. <code className="font-mono">{'<Mascotte expression="fier" color="rose" size="lg" />'}</code>
          </>
        }
      >
        <DocTable
          head={["size", "Mascotte, hauteur (px)", "Mascotte, usage", "Picto, côté (px)", "Picto, usage"]}
          rows={SIZE_ROWS}
        />
        <div className="flex flex-wrap items-end gap-6 overflow-x-auto">
          {(["sm", "md", "lg", "xl"] as const).map((size) => (
            <div key={size} className="flex flex-col items-center gap-2">
              <div className="flex items-end gap-2 rounded-md bg-surface-subtle p-2">
                <Picto name="calendar" size={size} />
                <Mascotte expression="souriant" color="rose" size={size} />
              </div>
              <code className="font-mono text-label-sm">{size}</code>
            </div>
          ))}
        </div>
      </Section>
    </FoundationDoc>
  );
}
