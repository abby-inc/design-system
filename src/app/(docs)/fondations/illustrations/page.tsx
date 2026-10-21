import { FoundationDoc } from "@/components/docs/doc-page";
import { Section } from "@/components/docs/section";
import { DocTable } from "@/components/docs/doc-table";
import { Mascotte, MASCOTTE_COLORS, MASCOTTE_EXPRESSIONS, MASCOTTE_SIZES } from "@/components/ui/mascotte";
import { Picto, PICTO_COLORS, PICTO_SIZES, PICTOS } from "@/components/ui/picto";
import { cn } from "@/lib/utils";

const RULES = [
  ["Pas une icône", "Une illustration illustre un état ou un sujet ; une action garde son icône Lucide."],
  ["Une mascotte par écran", "Seulement aux moments qui comptent : réussite, erreur, écran vide."],
  ["Coloris selon le fond", "Cyan et Rose sur fond clair, Crème sur fond foncé, Fluo pour un accent rare."],
  ["Couleurs liées", "Les dessins sont en code et lisent les rôles illustration-* (trait, blancs, aplat du coloris) : ne pas les recolorer à la main."],
  ["Thème", "En sombre, les dessins gardent leurs couleurs (comme un autocollant) : leur halo de couleur les détache du fond."],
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
