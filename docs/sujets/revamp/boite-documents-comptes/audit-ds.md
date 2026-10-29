# Audit design system · Boîte de réception, documents et comptes

Comparaison du proto (pages `boite`, `comptes`, `documents` de l'espace App, `src/app/(protos)/revamp/accueil/`) avec `src/components/ui/` et `tokens.css`. La coquille (menu latéral, barre d'onglets, barre de progression) est déjà dans l'audit de l'accueil : elle n'est pas répétée ici. Rien n'est modifié dans le DS.

## 1. À fermer ou fusionner
| # | Élément | Pourquoi le fermer | Décision Romain |
|---|---|---|---|
| 1 | Aperçu fictif d'un document (barres grises, `Apercu` dans `documents.tsx`) | Faux contenu de proto, pas un composant | ⬜ fermer · ⬜ garder |

## 2. À faire dans le DS
| # | Type | Élément | Constat | Proposition | Taille | Décision Romain |
|---|---|---|---|---|---|---|
| 2 | Nouveau composant | Onglets (`Onglets` dans `comptes.tsx`) | Le DS n'a pas de Tabs ; reviendra partout (Facturation : Factures, Devis, Avoirs) | Composant `Tabs` (rôle tablist, flèches, soulignement), web et app | gros | ⬜ créer · ⬜ modifier · ⬜ reporter |
| 3 | Nouveau composant | Liste et détail (boîte, comptes, documents) | Même mise en page refaite trois fois : liste à gauche, détail à droite sur le web, en pile dans l'app | Gabarit `MasterDetail` dans `templates/` | gros | ⬜ créer · ⬜ modifier · ⬜ reporter |
| 4 | Nouveau composant | Ligne de transaction (`LigneTransaction`) | `Item` + `DecorativeIcon` + `Badge` + montant : reviendra dans Comptes, la boîte, l'accueil | Composant `TransactionRow` (montant signé, catégorie, justificatif) | simple | ⬜ créer · ⬜ modifier · ⬜ reporter |
| 5 | Nouveau composant | Zone de dépôt de fichiers (justificatifs, Mes fichiers) | Bouton et `input type=file` caché ; pas de glisser-déposer | Composant `Dropzone` (glisser, choisir, état de chargement) | gros | ⬜ créer · ⬜ modifier · ⬜ reporter |
| 6 | Composant modifié | `Item` en label avec une Checkbox cochée | Bordure primary sur chaque ligne cochée : trop lourd pour une liste cochée par défaut (6 transactions à confirmer). Contourné par un Item statique et une Checkbox nommée | Variante « liste à cocher » sans bordure de sélection | simple | ⬜ créer · ⬜ modifier · ⬜ reporter |
| 7 | Composant modifié | `NavigationHeader` app, sélecteur de compte | Le sélecteur de compte (bouton et feuille) est posé sous l'en-tête, faute d'emplacement prévu | Emplacement « titre déroulant » dans l'en-tête app | simple | ⬜ créer · ⬜ modifier · ⬜ reporter |
| 8 | Incohérence | Montant signé (`montantTexte`) | Signe moins U+2212 et couleur success des crédits recodés à la main, comme dans l'accueil | Utilitaire de format des montants dans `lib/` | simple | ⬜ créer · ⬜ modifier · ⬜ reporter |
| 12 | Composant modifié | ChoiceChip cochée au survol (repéré par la coordination, 2026-10-23) | Au survol, `bg-card-hover` passe devant `bg-primary` : la chip cochée perd son fond, illisible en sombre. Visible ici sur les filtres de transactions | Survol propre à l'état coché | simple | ⬜ créer · ⬜ modifier · ⬜ reporter |
| 13 | Token détourné | Sidebar froide (`sidebar` sur grey-50, qui tire vers le bleu) | Romain trouve la coquille froide (27/10). Remapper tous les neutres (muted, border…) changeait les survols et cartes de l'onboarding : refusé. Seule la coquille se réchauffe dans le proto (`fond.css`) | Une teinte chaude pour `sidebar` dans `tokens.css` : #f6f2ee, `sidebar-accent` #ece5df, `sidebar-border` #ddd3cb (D23) ; les autres neutres ne bougent pas ; thème sombre inchangé | simple | ⬜ créer · ⬜ modifier · ⬜ reporter |
| 14 | Composant modifié | États d'`Item` cliquable (D22) | Choisie qui fonce trop au survol (grey-200), focus en halo 3 px plus bordure, cumulés au survol : jugés trop présents. Surchargé dans le proto (`_lib/etats-ligne.ts`) | Dans `item.tsx` : choisie au survol = muted mêlé à 40 % de muted-hover ; focus = bordure 2 px focus-border, sans halo ; vérifier l'onboarding et le reste du DS (le focus est commun, `focus.ts`) | simple | ⬜ créer · ⬜ modifier · ⬜ reporter |
| 15 | Nouveau token et icône | Couleur et icône de l'assistant (`EtoileIA` dans `ia.tsx`, couleurs `--proto-ia-*` dans `fond.css`) | Le DS n'a ni couleur ni icône IA ; le rose plat du DS n'est pas la couleur de l'IA (Romain, 28/10). Étoile pleine à quatre branches, dégradé #fb9fcb, #fb7ffa, #d6a1fe relevé sur le brouillon « POC Abby v6 chaud » | Rôle IA dans tokens.css (trois arrêts, deux thèmes) et icône étoile dans le DS ; s'applique au bouton assistant et aux actions liées (« Expliquer », « Catégoriser ») ; bouton IA (`BoutonIA`, survol : contour 1 px en dégradé conique qui tourne, ambre, saumon, rose, magenta, lavande, pervenche, ciel, relevé sur le brouillon ; fond blanc, étoile fixe) | M | |
| 16 | Token à revoir | Soft warning (`warning-soft` orange-100, `warning-soft-foreground` orange-800) | Beige et brun ternes, sales sur un fond gris (badge « À faire vite » de la Boîte, retour de Romain le 28/10) ; contourné dans le proto par un badge marine plein | Revoir le couple soft warning (fond plus franc ou texte orange-700) et vérifier les autres usages (badges de justificatif, alertes) | S | |
| 17 | Nouveau composant | Aperçu et visionneuse de document (`ApercuFacture`, `VisionneuseDocument` dans `visionneuse.tsx`) | Le DS n'a pas de visionneuse : vignette de page cliquable qui ouvre le document dans un Dialog md (titre, contexte, page sur fond gris, « Télécharger ») ; reviendra pour les justificatifs et Documents | Composant Aperçu de document (vignette, ouverture en grand, PDF ou image) | M | |
| 18 | Nouveau composant | Message de retour (toast) avec « Annuler » (`MessageProvider`, `message.tsx`) | Le DS n'a pas de toast : pilule marine en bas, 5 s, « Annuler » quand l'action reste interne ; reviendra partout (facturation, comptes) | Composant Toast (texte, action, durée, file d'attente, annonce aux lecteurs d'écran) | M | |
| 19 | Nouveau composant | Tableau (`Tableau` dans `comptes.tsx`) | Le DS n'a pas de tableau : en-têtes gris, lignes à filet, montant à droite, sur carte blanche (virements) ; reviendra pour la facturation et les transactions en vue tableau | Composant Table (en-têtes, alignements, tri, ligne cliquable, état vide) | M | |

## 3. Plus tard ou à ignorer
| # | Élément | Constat | Ce qui le débloquerait | Décision Romain |
|---|---|---|---|---|
| 9 | Cartes bancaires (onglet Cartes) | Rendu en `Card` simple, sans visuel de carte | Assets de carte du compte pro (Swan, marque) | ⬜ plus tard · ⬜ ignorer |
| 10 | Étape d'accord Swan (virement, carte) | Seulement annoncée par une `Alert` | J2 : dessin du parcours de consentement | ⬜ plus tard · ⬜ ignorer |
| 11 | Tableau (Documents, D25 ; peut-être Comptes) | Grille locale à colonnes et filets (`documents-liste.tsx`) ; le DS n'a pas de Table | Composant `Table` du DS (en-têtes, lignes cliquables, actions de ligne, version mobile empilée) | ⬜ plus tard · ⬜ ignorer |

## Exécution
Une fois les décisions prises, pour chaque « créer » ou « modifier » : composant dans `src/components/ui/`, page de doc `ComponentDoc`, ligne dans `nav.ts`, deux thèmes vérifiés. Rien n'est fait par cette session (garde-fou : `src/components/ui/` hors de son périmètre).

Fait :
- [ ]
