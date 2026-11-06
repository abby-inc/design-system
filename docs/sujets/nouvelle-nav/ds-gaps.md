# Manques du design system pour le proto « nouvelle navigation »

Ce qui manque au DS pour les écrans de la spec (§8). Chaque manque a un composant **provisoire** dans
`src/app/(protos)/nouvelle-nav/_ui/`, construit uniquement avec les tokens du DS et préfixé `Proto`.
À remplacer quand le DS aura l'équivalent. Aucun composant de `src/components/ui/` n'est modifié par ce proto.

| Manque | Besoin dans le proto | Provisoire | Remarque pour Romain |
|---|---|---|---|
| Menu latéral d'application (sidebar) | Navigation principale, badge non lus, menu utilisateur en bas | `ProtoSidebar`, `ProtoSidebarItem` | Le proto `revamp/accueil` en a déjà une version locale (`coquille-web.tsx`) : même rendu repris ici |
| Barre du haut d'application | Titre de section, recherche, actions de page | `ProtoTopBar` | `NavigationHeader` est pensé mobile / parcours |
| Onglets (Tabs) | Onglets d'un compte, Factures / Devis / Avoirs | `ProtoTabs` | |
| Tableau de données (Table) | Transactions, factures, digest à cocher, lignes de livre | `ProtoTable` (+ Head, Row, Cell) | Gros manque pour un produit de compta |
| Sous-navigation de section | Sous-sections Facturation (plus utilisée par Comptes depuis le 6/11) | `ProtoSubNav` | |
| Sélecteur de compte dans un titre | Nom du compte qui ouvre la liste des comptes | `DropdownMenu` du DS sur un bouton titre | Composition du DS ; un « TitleSwitcher » serait utile |
| Sélecteur de catégorie (familles, groupes, sous-catégories) | Catégoriser une transaction | `CategoryPicker` (Dialog, Input, IconButton, DecorativeIcon du DS) | Le produit actuel donne une couleur par groupe : le DS n'a pas de palette de catégories (seules les teintes `chart-*` roses existent) |
| Combobox avec création | Fournisseur deviné par Abby ou nouveau | `Combobox` du DS + option « (nouveau) » | Le `Combobox` ne permet pas de saisir une valeur absente de la liste |
| Zone de dépôt de fichier | « Déposer un justificatif » dans le détail d'une transaction | Bouton en bordure pointillée + `DecorativeIcon` | Pas de dropzone dans le DS (glisser-déposer, état de lecture) |
| Dialogue plein écran (tunnel) | Nouveau virement, créer un bénéficiaire, commander une carte : « ← Retour » et croix, sans menu latéral | `ProtoTunnel` (`_ui/tunnel.tsx`, Radix Dialog) | Les templates Step du DS sont des pages, pas des dialogues |
| Interrupteur (switch) | « Enregistrer ce bénéficiaire », paramètres de carte | `ProtoSwitch` (`_ui/switch.tsx`) | Gros manque pour des réglages |
| Bandeau sombre d'incitation | « Ajoutez votre RIB… » (Figma : fond noir, bouton blanc) | `Alert` tone highlight du DS | Pas de bandeau inversé dans le DS |
| Visuel de carte bancaire | Cartes Standard et Premium | Rectangle en tokens + `Logo` | À dessiner par Romain |
| Montant formaté | `1 234,56 €`, couleur entrée / sortie | `ProtoAmount` | Pourrait devenir un token de typo chiffrée (chiffres tabulaires) |
| Frise / timeline | Cycle de vie d'une facture | `ProtoTimeline` | |
| Aperçu de document (page A4) | Consultation d'un livre comptable | `ProtoPaper` | |
| Indicateur « verrouillé / Pro » | Catégorisation bloquée en Free | `Badge` + icône `Lock` | Pas de manque : composition du DS |
| Toast / notification éphémère | Retour après une action, erreur du backend simulé | `ProtoToast` | |
| Panneau flottant d'outil | Panneau de démo (⌘ + .) | `_debug/demo-panel.tsx` | Outil du proto, pas un besoin produit |

## Défauts relevés dans le DS

- `SheetContent side="right"` fait 440 px au plus : trop étroit pour une ventilation (catégorie, montant, TVA). Le proto passe `className="max-w-140"` (560 px). Une taille `lg` serait utile.
- `Field` lit `process.env.NODE_ENV` : sans effet ici (Next), mais bloquant hors Next.
- `Badge` n'accepte que du texte court : un compteur numérique doit passer par `String(n)`.
