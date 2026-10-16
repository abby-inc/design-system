import type { ReactNode } from "react";
import { DocTable } from "@/components/docs/doc-table";
import { PageHeader } from "@/components/docs/page-header";
import { Section } from "@/components/docs/section";

/** Bloc d'une section : une phrase d'explication facultative, puis les aperçus. */
type Block = { description?: ReactNode; children: ReactNode };

/**
 * Gabarit d'une page de composant. L'ordre des sections est fixé ici, pas dans chaque page :
 * Quand l'utiliser → Variantes → Tailles → sections propres au composant → États et comportement
 * → Contenu → À faire, à éviter → Accessibilité → Propriétés. Une section vide n'est pas affichée.
 */
export function ComponentDoc({
  group,
  title,
  intro,
  usage,
  variants,
  sizes,
  extras = [],
  states,
  content,
  doDont = [],
  a11y,
  props,
}: {
  /** Groupe affiché au-dessus du titre : « Atomes », « Molécules »… */
  group: string;
  title: string;
  /** Une ou deux phrases : à quoi sert le composant. */
  intro: ReactNode;
  /** Lignes [cas, règle] : quand l'utiliser, quand prendre autre chose. */
  usage: ReactNode[][];
  variants?: Block;
  sizes?: Block;
  /** Sections propres au composant (avec icône, comme lien, en contexte…), dans l'ordre donné. */
  extras?: (Block & { title: string })[];
  states?: Block;
  /** Comment écrire le texte du composant. */
  content?: ReactNode;
  doDont?: { do: ReactNode; dont: ReactNode }[];
  /** Lignes [critère, règle]. */
  a11y: ReactNode[][];
  /** Lignes [prop, valeurs]. */
  props: ReactNode[][];
}) {
  return (
    <>
      <PageHeader eyebrow={group} title={title}>
        {intro}
      </PageHeader>

      <Section title="Quand l'utiliser">
        <DocTable head={["Cas", "Règle"]} rows={usage} />
      </Section>

      {variants && <Section title="Variantes" {...variants} />}
      {sizes && <Section title="Tailles" {...sizes} />}
      {extras.map((extra) => (
        <Section key={extra.title} {...extra} />
      ))}
      {states && <Section title="États et comportement" {...states} />}

      {content && (
        <Section title="Contenu">
          <p className="max-w-2xl text-body-md text-muted-foreground">{content}</p>
        </Section>
      )}

      {doDont.length > 0 && (
        <Section title="À faire, à éviter">
          <DocTable head={["À faire", "À éviter"]} rows={doDont.map((row) => [row.do, row.dont])} />
        </Section>
      )}

      <Section title="Accessibilité">
        <DocTable head={["Critère", "Règle"]} rows={a11y} />
      </Section>

      <Section title="Propriétés">
        <DocTable head={["Prop", "Valeurs"]} rows={props} />
      </Section>
    </>
  );
}

/**
 * Gabarit d'une page de fondation : Règles d'abord, puis les sections propres à la page
 * (passées en enfants), puis « Dans le code » s'il y a un exemple d'import.
 */
export function FoundationDoc({
  title,
  intro,
  rules,
  code,
  children,
}: {
  title: string;
  intro: ReactNode;
  /** Lignes [règle, détail]. */
  rules: ReactNode[][];
  /** Exemple de code à copier, affiché en dernier. */
  code?: string;
  children: ReactNode;
}) {
  return (
    <>
      <PageHeader eyebrow="Fondations" title={title}>
        {intro}
      </PageHeader>

      <Section title="Règles">
        <DocTable head={["Règle", "Détail"]} rows={rules} />
      </Section>

      {children}

      {code && (
        <Section title="Dans le code">
          <pre className="overflow-x-auto rounded-2xl border border-border bg-surface-subtle px-4 py-3 font-mono text-body-sm">
            <code>{code}</code>
          </pre>
        </Section>
      )}
    </>
  );
}
