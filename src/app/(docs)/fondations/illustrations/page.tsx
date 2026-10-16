import { FoundationDoc } from "@/components/docs/doc-page";
import { Section } from "@/components/docs/section";
import { Mascotte, MASCOTTE_COLORS, MASCOTTE_EXPRESSIONS } from "@/components/ui/mascotte";
import { Picto, PICTO_COLORS, PICTOS } from "@/components/ui/picto";
import { cn } from "@/lib/utils";

const RULES = [
  ["Pas une icône", "Une illustration illustre un état ou un sujet ; une action garde son icône Lucide."],
  ["Une mascotte par écran", "Seulement aux moments qui comptent : réussite, erreur, écran vide."],
  ["Coloris selon le fond", "Cyan et Rose sur fond clair, Crème sur fond foncé, Fluo pour un accent rare."],
  ["Couleurs liées", "Les dessins reprennent les primitives (cyan, bubblegum, beige, fluo) : ne pas les recolorer."],
  ["Taille libre", "Cadre fixe, dessin centré : size redimensionne sans déformer."],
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
            <code className="font-mono">{'<Picto name="calendar" color="cyan" size={96} />'}</code>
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
                        <Picto name={name} color={color} size={64} alt={`${name} ${COLOR_LABELS[color]}`} />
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
            écran. <code className="font-mono">{'<Mascotte expression="souriant" color="rose" size={96} />'}</code>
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
                          size={64}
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
    </FoundationDoc>
  );
}
