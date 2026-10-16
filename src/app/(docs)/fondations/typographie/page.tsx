import { PageHeader } from "@/components/docs/page-header";
import { Section } from "@/components/docs/section";
import { cn } from "@/lib/utils";

const SCALE = [
  { className: "text-2xl font-bold", name: "text-2xl", size: "40 / 48", use: "Titre de page" },
  { className: "text-xl font-bold", name: "text-xl", size: "28 / 36", use: "Titre de section" },
  { className: "text-lg font-semibold", name: "text-lg", size: "20 / 28", use: "Sous-titre, titre de carte" },
  { className: "text-base", name: "text-base", size: "16 / 24", use: "Texte courant" },
  { className: "text-sm", name: "text-sm", size: "14 / 20", use: "Libellés, texte secondaire" },
];

const WEIGHTS = [
  { className: "font-normal", name: "Regular 400" },
  { className: "font-medium", name: "Medium 500" },
  { className: "font-semibold", name: "Semibold 600" },
  { className: "font-bold", name: "Bold 700" },
];

export default function TypographyPage() {
  return (
    <>
      <PageHeader eyebrow="Fondations" title="Typographie">
        Inter pour tout le texte, comme sur abby.fr, et Geist Mono pour le code. Le site abby.fr utilise aussi
        « Built Titling » pour certains titres : à confirmer avec le designer.
      </PageHeader>

      <Section title="Échelle" description="5 tailles. Taille / hauteur de ligne en pixels.">
        <div className="flex flex-col divide-y divide-border rounded-lg border border-border">
          {SCALE.map((item) => (
            <div key={item.name} className="flex flex-col gap-2 p-5 sm:flex-row sm:items-baseline sm:gap-8">
              <div className="flex w-40 shrink-0 flex-col">
                <code className="font-mono text-sm text-primary">{item.name}</code>
                <span className="text-sm text-muted-foreground">
                  {item.size} · {item.use}
                </span>
              </div>
              <p className={cn("min-w-0", item.className)}>Gérez votre activité simplement</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Graisses">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {WEIGHTS.map((weight) => (
            <div key={weight.name} className="rounded-lg border border-border p-5">
              <p className={cn("text-xl", weight.className)}>Aa</p>
              <p className="text-sm text-muted-foreground">{weight.name}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Code">
        <p className="font-mono text-base">const facture = await abby.creerFacture(client);</p>
      </Section>
    </>
  );
}
