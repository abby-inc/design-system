/**
 * Style de focus unique du design system (décision de l'utilisateur, 16/10/2026) :
 * un halo gris de 3 px façon shadcn (ring : grey-400 à 50 % en clair et en sombre, opacité dans le token),
 * collé au composant (sans décalage), et la bordure passe en focus-border (grey-400 plein), comme shadcn
 * (border-ring + ring-ring/50). Halo 1,5:1 (clair) / 2,8:1 (sombre), sous le seuil de 3:1 : choix assumé
 * par l'utilisateur ; la bordure grise pleine porte le repère. Seuls les éléments qui ont déjà une bordure
 * (inset-ring) la voient changer : aucun bord n'est ajouté à un composant qui n'en a pas ; Checkbox et Radio
 * gardent leur bordure de repos. En erreur ou pour une action qui détruit, la bordure
 * reste rouge et le halo passe en destructive (cn / tailwind-merge garde la dernière couleur).
 *
 * Une constante par contexte, écrites en entier pour que Tailwind les trouve (pas de classes construites à la volée).
 */

/** Élément qui reçoit lui-même le focus clavier (boutons, liens, croix…). */
export const focusRing =
  "outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:inset-ring-focus-border";

/** Variante destructive / en erreur de focusRing (à ajouter après). */
export const focusRingDestructive = "focus-visible:ring-ring-destructive focus-visible:inset-ring-destructive";

/** Cadre d'un champ qui contient la saisie (Input) : focus dès que le curseur est dans le champ. */
export const focusWithinField =
  "has-[input:focus]:ring-[3px] has-[input:focus]:ring-ring has-[input:focus]:inset-ring-focus-border";

export const focusWithinFieldDestructive = "has-[input:focus]:ring-ring-destructive has-[input:focus]:inset-ring-destructive";

/**
 * Déclencheur en forme de champ (Select, Combobox) : comme Input, le halo apparaît dès que le champ a le focus,
 * souris comprise, et reste tant que sa liste est ouverte (le focus est alors dans la liste).
 */
export const focusFieldTrigger =
  "outline-none focus:ring-[3px] focus:ring-ring focus:inset-ring-focus-border data-[state=open]:ring-[3px] data-[state=open]:ring-ring data-[state=open]:inset-ring-focus-border";

export const focusFieldTriggerDestructive =
  "focus:ring-ring-destructive focus:inset-ring-destructive data-[state=open]:ring-ring-destructive data-[state=open]:inset-ring-destructive";

/** Champ qui reçoit lui-même la saisie (Textarea) : halo et bordure dès qu'il a le focus, souris comprise. */
export const focusField = "outline-none focus:ring-[3px] focus:ring-ring focus:inset-ring-focus-border";

export const focusFieldDestructive = "focus:ring-ring-destructive focus:inset-ring-destructive";

/** Cadre du Multi Combobox : même règle, sur le cadre, via son déclencheur (bouton invisible). */
export const focusWithinTrigger =
  "has-[[aria-haspopup]:focus]:ring-[3px] has-[[aria-haspopup]:focus]:ring-ring has-[[aria-haspopup]:focus]:inset-ring-focus-border has-[[aria-expanded=true]]:ring-[3px] has-[[aria-expanded=true]]:ring-ring has-[[aria-expanded=true]]:inset-ring-focus-border";

export const focusWithinTriggerDestructive =
  "has-[[aria-haspopup]:focus]:ring-ring-destructive has-[[aria-haspopup]:focus]:inset-ring-destructive has-[[aria-expanded=true]]:ring-ring-destructive has-[[aria-expanded=true]]:inset-ring-destructive";

/** Case ou rond dessiné (Checkbox, Radio), piloté par un input natif invisible placé avant (peer) : halo seul, la bordure garde sa couleur de repos (décision de l'utilisateur, 16/10). */
export const focusPeer = "peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring";

export const focusPeerDestructive = "peer-focus-visible:ring-ring-destructive";

/**
 * Ligne de choix (Item asChild sur un <label>) : le halo entoure toute la ligne quand son contrôle (Radio,
 * Checkbox) a le focus clavier ; bordure focus-border tant que la ligne n'est pas cochée (cochée, elle garde sa
 * bordure primary). Le halo du contrôle s'efface : un seul halo à la fois.
 */
export const focusWithinChoice =
  "has-[input:focus-visible]:ring-[3px] has-[input:focus-visible]:ring-ring has-[input:focus-visible]:not-has-[input:checked]:inset-ring-focus-border [&_input:focus-visible+span]:ring-0!";

/** Même règle pour une carte de choix (ItemChoice) : seul le contrôle de sa ligne (>label input) compte. */
export const focusWithinChoiceCard =
  "has-[>label_input:focus-visible]:ring-[3px] has-[>label_input:focus-visible]:ring-ring has-[>label_input:focus-visible]:not-has-[>label_input:checked]:inset-ring-focus-border [&>label_input:focus-visible+span]:ring-0!";

/**
 * Élément dessiné qui porte un focus « actif » sans le recevoir lui-même (case active d'Input OTP, dont le vrai
 * champ est invisible) : halo et bordure, posés par le composant quand l'élément est actif.
 */
export const focusActive = "ring-[3px] ring-ring inset-ring-focus-border";
