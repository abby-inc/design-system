# Audit design system · Accueil et navigation

Comparaison du proto (`src/app/(protos)/revamp/accueil/`) avec `src/components/ui/` et `tokens.css`. Chaque point a été signalé dans le message du moment, puis rangé ici. Rien n'est encore modifié dans le DS.

## 1. À fermer ou fusionner
| # | Élément | Pourquoi le fermer | Décision Romain |
|---|---|---|---|
| 1 | Dock du proto (`_proto/dock.tsx`, `picker.css`), coque d'iPhone (`appareil.css`) | Outils de proto, recopiés de l'onboarding (pas d'import entre protos). Hors DS | ⬜ fermer · ⬜ garder |

## 2. À faire dans le DS
| # | Type | Élément | Constat | Proposition | Taille | Décision Romain |
|---|---|---|---|---|---|---|
| 2 | Nouveau composant | Menu latéral web (`coquille-web.tsx`, `MenuLateral`) | Aucun composant de navigation d'app ; les tokens `sidebar-*` existent déjà | Composant `Sidebar` : entrées avec icône, pastille, entrée active, pied (carte, profil) | gros | ⬜ créer · ⬜ modifier · ⬜ reporter |
| 3 | Nouveau composant | Barre d'onglets de l'app (`coquille-app.tsx`, `BarreOnglets`) | Aucun ; reviendra sur chaque écran d'onglet | Composant `TabBar` : 5 onglets au plus, pastille, réappui = retour en haut | gros | ⬜ créer · ⬜ modifier · ⬜ reporter |
| 4 | Nouveau composant | Barre de progression (`progression.tsx`) | Aucune ; `Slider` détourné interdit. Sert aux premiers pas, à l'essai, au plafond | Composant `Progress` (rôle progressbar, tokens primary et background) | simple | ⬜ créer · ⬜ modifier · ⬜ reporter |
| 5 | Nouveau composant | Recherche globale (`BarreHaut`) | Faux champ qui ouvrira une palette ⌘K | Composant `CommandSearch` (déclencheur et palette), J2 | gros | ⬜ créer · ⬜ modifier · ⬜ reporter |
| 6 | Nouveau composant | Graphique de chiffre d'affaires (`Courbe` dans `tuiles.tsx`) | SVG local avec les tokens `chart-*` | Composant `AreaChart` minimal, ou choix d'une librairie | gros | ⬜ créer · ⬜ modifier · ⬜ reporter |
| 7 | Composant modifié | Tuile de bento (`Tuile` dans `tuiles.tsx`) | `Card` soft + `CardAction` avec un `Button` link : assemblage répété 8 fois | Exemple « tuile de tableau de bord » dans la doc Card, ou variante | simple | ⬜ créer · ⬜ modifier · ⬜ reporter |
| 8 | Composant modifié | Ligne de tâche (`LigneTache`) | `Item` statique + `Checkbox` + `Badge` + `IconButton`. `Item` en label coche la ligne en bordure primary, ce qui ne convient pas à une tâche faite | État « fait » d'Item (titre barré, sans bordure), ou exemple Checklist | simple | ⬜ créer · ⬜ modifier · ⬜ reporter |
| 12 | Composant modifié | ChoiceChip cochée au survol (repéré par la coordination, 2026-10-23, dans le panneau Scénario) | Au survol, `bg-card-hover` passe devant `bg-primary` : la chip cochée perd son fond, et son texte devient illisible en sombre | Survol propre à l'état coché (fond `primary-hover`), vérifié dans les deux thèmes ; pas de correction dans le proto | simple | ⬜ créer · ⬜ modifier · ⬜ reporter |

## 3. Plus tard ou à ignorer
| # | Élément | Constat | Ce qui le débloquerait | Décision Romain |
|---|---|---|---|---|
| 9 | Pastille de l'onglet Activité (app) | Pastille locale sur l'icône (rond `highlight`) ; le `Badge` du DS est trop large sur une icône | Décision sur `TabBar` (point 3) | ⬜ plus tard · ⬜ ignorer |
| 10 | Pastilles d'étape du dossier de création (`TuileDossier`) | Ronds numérotés locaux ; `ProcessStep` du DS est pensé pour l'onboarding (grand format) | Variante compacte de `ProcessStep` | ⬜ plus tard · ⬜ ignorer |
| 11 | Barre d'état de l'iPhone | Locale, comme dans l'onboarding | Outil de proto | ⬜ plus tard · ⬜ ignorer |

## Exécution
Une fois les décisions prises, pour chaque « créer » ou « modifier » : composant dans `src/components/ui/`, page de doc `ComponentDoc`, ligne dans `nav.ts`, deux thèmes vérifiés. Rien n'est fait par cette session (garde-fou : `src/components/ui/` hors de son périmètre).

Fait :
- [ ]
