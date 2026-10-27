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
| 13 | Token détourné | Neutres froids (`muted`, `sidebar`, `border`, `secondary` sur la rampe grey, qui tire vers le bleu) | Romain trouve l'app froide (27/10). Simulé dans le proto par `fond.css` (option D) : remappage des rôles sur la rampe beige, thème clair seulement | Retenu par Romain (D16). Le beige du DS est jugé trop vert : rampe « sable » retenue (D17 : 50 #faf8f6, 100 #f3eeea, 200 #e4ddd7, 300 #cfc6be), à décliner jusqu'à 900, puis remapper ces rôles dessus dans `tokens.css`, vérifier contrastes et thème sombre ; touche toute la doc et l'onboarding | gros | ⬜ créer · ⬜ modifier · ⬜ reporter |

## 3. Plus tard ou à ignorer
| # | Élément | Constat | Ce qui le débloquerait | Décision Romain |
|---|---|---|---|---|
| 9 | Cartes bancaires (onglet Cartes) | Rendu en `Card` simple, sans visuel de carte | Assets de carte du compte pro (Swan, marque) | ⬜ plus tard · ⬜ ignorer |
| 10 | Étape d'accord Swan (virement, carte) | Seulement annoncée par une `Alert` | J2 : dessin du parcours de consentement | ⬜ plus tard · ⬜ ignorer |
| 11 | Tableau de transactions sur le web | Liste d'`Item` plutôt qu'un tableau à colonnes | Décision tableau ou liste (variantes Comptes) | ⬜ plus tard · ⬜ ignorer |

## Exécution
Une fois les décisions prises, pour chaque « créer » ou « modifier » : composant dans `src/components/ui/`, page de doc `ComponentDoc`, ligne dans `nav.ts`, deux thèmes vérifiés. Rien n'est fait par cette session (garde-fou : `src/components/ui/` hors de son périmètre).

Fait :
- [ ]
