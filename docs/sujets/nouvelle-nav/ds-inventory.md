# Inventaire du design system — pour le proto « nouvelle navigation »

Source : `src/components/ui/` et `src/styles/tokens.css` de ce repo (état de `main` au 6 nov. 2026).
Le proto vit dans `src/app/(protos)/nouvelle-nav/` et importe le DS par `@/components/ui/…`.

## Tokens

**Couleurs (rôles sémantiques uniquement, les primitives n'ont pas de classe)**
- Surfaces : `background`, `card`, `card-hover`, `popover`, `popover-hover`, `surface-subtle`, `canvas` (sable, fond de coquille), `canvas-border`, `overlay`.
- Texte : `foreground` (marine), `muted-foreground` (gris), `card-foreground`, `popover-foreground`.
- Action : `primary` (+ `-hover`, `-pressed`, `-foreground`), `secondary`, `muted` (+ `-hover`, `-pressed`).
- Bordures, focus : `border`, `input`, `input-hover`, `ring`, `focus-border`.
- Statuts, chacun en `X`, `X-foreground`, `X-soft`, `X-soft-foreground` : `success`, `warning`, `info`, `destructive`.
- Marque : `highlight` (rose), `highlight-soft`, `highlight-subtle`, `highlight-text`… Porte la marque, jamais l'information seule.
- Sidebar : `sidebar`, `sidebar-foreground`, `sidebar-accent`, `sidebar-accent-foreground`, `sidebar-border`.

**Typographie** (une classe = taille + interlignage + graisse)
`display-xl/lg`, `heading-lg/md/sm`, `label-xl/lg/md/sm`, `body-lg/md/sm/xs`, `brand-xl/lg/md` (Playfair italique, avec `font-brand`). Graisses : `regular`, `semibold`, `bold`. Police : Averta, puis Inter.

**Autres** : rayons Tailwind (`rounded-lg`, `-2xl`, `-3xl`…), ombres `shadow-xs` → `shadow-2xl`, z-index nommés (`z-sticky`, `z-header`, `z-overlay`, `z-modal`, `z-popover`, `z-toast`), `opacity-disabled`, durées `duration-fast/normal/slow`, utilitaires `pressable`, `pressable-subtle`, `icon-sm/md/lg/xl`.
Espacements : échelle Tailwind standard (multiples de 4 px).

## Composants

| Composant | Fichier | Props principales | Usage dans le proto |
|---|---|---|---|
| Button | `button.tsx` | `variant` primary/secondary/outline/ghost/link, `tone` neutral/destructive, `size` xs–lg, `iconLeft/Right`, `loading`, `asChild` | Toutes les actions |
| IconButton | `icon-button.tsx` | `icon`, `variant`, `size`, `aria-label` obligatoire | Fermer, menus |
| Badge | `badge.tsx` | `variant` solid/soft/outline, `tone` neutral/highlight/success/warning/info/destructive, `size` sm/md, `iconLeft` | Statuts, compteurs, « Pro » |
| Card (+ Header, Title, Description, Action, Content, Footer, Link) | `card.tsx` | `variant` outline/soft/solid, `tone`, `size` md/sm, `divided` | Accueil, documents, RIB |
| Item (+ Media, Content, Title, Description, Actions, Group) | `item.tsx` | `variant` default/outline/muted, `align`, `asChild` | Listes, événements, sous-nav |
| Empty (+ Media, Content, Title, Description, Actions) | `empty.tsx` | `variant` ghost/outline/soft/dashed | États vides, dépôt de justificatif |
| Alert | `alert.tsx` | `tone`, `title`, `description`, `action`, `onClose` | Messages en page (Free/Pro, motif de refus) |
| Dialog (+ Content, Title, Description, Body, Footer) | `dialog.tsx` | `size` md/lg/xl | Ajout manuel, connexion banque |
| Sheet (+ Content, Title, Description, Body, Footer) | `sheet.tsx` | `side` bottom/right (440 px) | Détail de transaction |
| DropdownMenu (+ Trigger, Content, Item, RadioGroup, RadioItem) | `dropdown-menu.tsx` | Item : `icon`, `description`, `trailing`, `tone` | Menu utilisateur |
| Field | `field.tsx` | `label`, `hint`, `error`, `required`, `orientation` | Tous les formulaires |
| Input | `input.tsx` | `iconLeft/Right`, `prepend`, `append`, `clearable`, `invalid` | Montant (`append="€"`), recherche |
| Select (+ SelectItem) | `select.tsx` | `placeholder`, `value`, `onValueChange`, `iconLeft` | Catégorie, client, compte |
| Textarea | `textarea.tsx` | `invalid`, `resizable` | Motif |
| Checkbox | `checkbox.tsx` | `indeterminate`, `invalid` | Sélection du digest |
| Radio / RadioGroup | `radio.tsx` | `name`, `value`, `onValueChange`, `legend` | — |
| ChoiceChip (+ Group) | `choice-chip.tsx` | `type` radio/checkbox, `icon`, `legend`, `hideLegend` | Filtres Tout / À faire, Entrée / Sortie, années |
| Separator | `separator.tsx` | `orientation`, `spacing`, `label` | Séparations |
| DecorativeIcon | `decorative-icon.tsx` | `icon`, `tone` neutral/primary/destructive/highlight, `size` sm–xl | Pastilles d'icônes |
| Spinner | `spinner.tsx` | `size`, `label` | Chargements du backend simulé |
| Accordion | `accordion.tsx` | `label`, `open` | — |
| PageHeader | `page-header.tsx` | `title`, `subtitle`, `align` | Écran « point de départ » |
| NavigationHeader | `navigation-header.tsx` | `title`, `subtitle`, `actions`, `onBack` | — (pensé mobile) |
| Logo | `logo.tsx` | `mascotte`, `size` large/small | Sidebar |
| Picto / Mascotte / Illustration | `picto.tsx`… | `name`, `color`, `size` | États vides, point de départ |
| Label, Hint | `label.tsx`, `hint.tsx` | — | Via Field |
| ActionBar, ModalStack, PlanCard, ProcessStep, Testimonial, InputOTP, InputPhone, AuthForm, PaymentForm, Slider, Combobox, templates | — | — | Hors besoin du proto |
