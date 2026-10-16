<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Conventions du design system Abby

- **Tout passe par les tokens** (`src/styles/tokens.css`). Pas de couleur, taille de texte ou rayon en dur : les palettes Tailwind par défaut sont désactivées.
- **Les composants n'utilisent que les rôles sémantiques** (`background`, `foreground`, `muted-foreground`, `border`, `primary`, `destructive`…, issus du Figma). Les primitives (`--marine-800`…) sont hors de `@theme` : aucune classe Tailwind n'existe pour elles. Chaque fond a son texte (`primary` → `primary-foreground`).
- **Un fichier par composant** dans `src/components/ui/`, nommé en minuscules (`button.tsx`), export nommé (`Button`).
- **Variantes avec `cva`**, combinaison de classes avec `cn()` (`src/lib/utils.ts`), `asChild` (Radix Slot) quand le composant doit pouvoir rendre un lien.
- **Icônes : `lucide-react`** uniquement.
- **Chaque composant a sa page de doc** dans `src/app/(docs)/composants/<nom>/page.tsx`, construite avec `PageHeader`, `Section` et `Preview`, et une entrée dans `src/components/docs/sidebar.tsx`.
- **Thème** : clair / sombre via `next-themes` (classe `.dark`), touche D pour basculer. Toujours vérifier un composant dans les deux thèmes.
- **Textes de l'interface en français.**
