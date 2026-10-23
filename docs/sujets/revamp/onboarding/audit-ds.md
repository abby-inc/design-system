# Audit design system · Onboarding

Comparaison du livré avec le DS (`src/components/ui/` et `tokens.css`). Relevé depuis J1, complété par la review du 2026-10-20, rangé en trois groupes et renuméroté dans l'ordre le 2026-10-20. **Le DS n'a pas été modifié.** Décisions de Romain le 2026-10-20 (page visuelle) : 10 chantiers DS à ouvrir (points 1 à 10), 2 reportés (11 Table, 12 Carousel), 5 fermés (13 à 17), 1 ignoré (19 Rating), 8 pour plus tard (20 à 27).

Version visuelle, avec l'impact de chaque choix et l'enregistrement des décisions : https://claude.ai/artifact/Ca79ZzPKzSGkzhcK1NBrF4

## 1. À faire dans le DS (points 1 à 12)
Besoins qui reviendront dans d'autres sujets, du plus simple au plus gros.

### Simples : une prop, un token, une règle
| # | Type | Élément | Constat | Proposition | Décision Romain |
|---|---|---|---|---|---|
| 1 | Composant modifié | `frTypo` et « e-mail » | Dans un titre étroit, « adresse e-mail » se coupe au tiret (« e- / mail »). | Tiret insécable dans « e-mail » | ✅ oui (2026-10-20) |
| 2 | Composant modifié | `EmptyTitle` | N'accepte que h2 à h4 : un écran dont l'état vide est le contenu principal n'a pas de h1. | Ajouter h1 à `as` | ✅ oui (2026-10-20) |
| 3 | Incohérence | `Logo` en thème sombre | Le mot « abby » marine est presque invisible en sombre (accueil, paiement). Contourné par `_components/logo-abby.tsx`. | Déclinaison claire du logo (mot et mascotte) pour le sombre | ✅ oui (2026-10-20) |
| 4 | Composant modifié | `Input` mot de passe | Œil composé à la main, réuni dans `_components/champ-mot-de-passe.tsx` (six champs). | Prop `revealable` sur Input, ou `InputPassword` | ✅ oui (2026-10-20) |
| 5 | Nouveau rôle | Fond canvas fixe | Le panneau d'illustration garde son beige clair en sombre : primitive `--beige-100` utilisée faute de rôle. | Rôle `canvas-fixed` identique dans les deux thèmes | ✅ oui (2026-10-20) |
| 6 | Incohérence | Mouvement réduit | `tokens.css` coupe toutes les animations (0 s) ; le proto garde un fondu de 150 ms sans déplacement. | Fondu court dans la règle globale | ✅ oui (2026-10-20) |
| 7 | Composant modifié | `Dialog` large | Comparatif et paiement en Dialog élargie à la main (`max-w-300`, `max-w-238`). | Tailles `lg` et `full` | ✅ oui (2026-10-20) |

### Gros : nouveau composant ou échelle
| # | Type | Élément | Constat | Proposition | Décision Romain |
|---|---|---|---|---|---|
| 8 | Nouveau composant | Confirmation adaptative (`_components/confirmation.tsx`) | Même décision en Dialog sur ordinateur et en Sheet sur mobile, refaite à chaque écran. | « Responsive Dialog » qui choisit seul | ✅ oui (2026-10-20) |
| 9 | Composant modifié | Tailles de `Mascotte` et `Picto` | Tailles libres en px (Billy : 64 à 405 ; pictos : 84 à 205). | Échelle nommée (sm, md, lg, xl, hero) | ✅ oui (2026-10-20) |
| 10 | Nouveau composant | Templates Auth, Step, Offer (`_components/ecran.tsx`) | Gabarit local : logo, colonne de 400 ou 560 px, Action Bar web ou app, panneau d'illustration, retour selon le parcours (15). Le groupe Templates de `nav.ts` est vide. | Créer les templates Auth, Step et Offer | ✅ oui (2026-10-20) |
| 11 | Nouveau composant | Table de comparaison (6.2) | Comparatif composé avec Item, coches annoncées à la main pour le lecteur d'écran. | « Comparison Table » (web) et lecture compacte (mobile) | ⏸ reporté (2026-10-20) |
| 12 | Nouveau composant | Carousel (découverte, formules) | `CarouselDots` est décoratif ; balayage, flèches, clavier et annonce composés à la main, deux fois (découverte et formules, point 13). | « Carousel » : balayage, précédent et suivant, annonce, sans avance automatique | ⏸ reporté (2026-10-20) |
| 28 | Nouveau composant | Stepper de stories (découverte app) | Trois barres de progression remplies en `bg-highlight` sur une piste `bg-border`, composées à la main dans `natif/decouverte` (choix de Romain, 22/10). Signalé le 2026-10-22. | Composant « Story Progress » (ou variante du futur Carousel, point 12) | ✅ créé : Story Progress du DS, repris le 2026-10-22 |
| 29 | Composant modifié | Retour de l'en-tête app des templates (`template-layout.tsx:67, 77`), « Passer » en `Button` ghost `sm` | 32 × 32 px dans l'app, sous les 44 pt, alors que les actions font 52 px (D12). Signalé le 2026-10-22 (review § 8, P2-3). | Taille `md` ou cible de 44 pt quand `platform="app"` | |
| 30 | Incohérence | Surcouche ouverte par-dessus une autre (Dialog de confirmation dans la Modal Stack du paiement) | À la fermeture de la confirmation (Annuler, Échap), le focus tombe sur `body`, la Modal Stack reste ouverte. Signalé le 2026-10-22 (P2-2). | Rendre le focus à l'élément qui a ouvert la seconde surcouche, ou au contenu de la première | |
| 31 | Incohérence | Logo PayPal du `PaymentForm` en sombre | Marque marine presque invisible sur fond sombre (même cas que Google Play, réglé dans be8b119). Signalé le 2026-10-22. | Version claire du logo en sombre | |
| 32 | Composant modifié | `StoryProgress` | La pause (WCAG 2.2.2) est laissée à chaque écran ; dans la découverte, le focus des boutons ne met pas en pause (P2-5). Signalé le 2026-10-22. | Règle de pause documentée dans la page du composant, ou contrôle de pause optionnel | |
| 33 | Token détourné | Rôle `illustration` et collages de l'onboarding (`_components/ecran.tsx:91`) | Le rôle suit le thème depuis le 21/10, les collages WebP restent clairs : le proto pose `bg-[var(--beige-100)]` en valeur arbitraire. Signalé le 2026-10-22 (review § 9, P3-1). | Rôle fixe (`illustration-fixed`) ou collages déclinés en sombre | ✅ réglé : collages en composants du DS (Collage, 87f12ee), beige en dur et WebP retirés du proto (2026-10-22) |
| 34 | Composant modifié | `PaymentForm` dans l'app | Moyens de paiement à 42 px et « Appliquer » à 24 px de haut, contre 52 px pour toutes les actions de l'app (D12). Signalé le 2026-10-22 (review § 9, P2-2). | Prop de taille ou de plateforme : boutons `lg`, cible de 44 pt | ✅ en cours dans le DS (2026-10-22) |
| 35 | Composant modifié | `Input` `clearable` | Bouton « Effacer » de 26 × 26 px sans zone élargie, sous les 44 pt dans l'app (recherche). Signalé le 2026-10-22 (review § 9, P2-3). | Zone de toucher de 44 pt, comme le retour des templates (point 29) | ✅ en cours dans le DS (2026-10-22) |
| 36 | Incohérence | `StoryProgress` en clair | Remplissage `highlight` (#ff98f7) sur piste `border` (#dcdde2) : 1,35:1, sous les 3:1 d'un élément graphique porteur d'état (WCAG 1.4.11). Signalé le 2026-10-22 (review § 9, P3-10). | Piste ou remplissage plus contrastés en clair | ✖ gardé (A) : contraste assumé, noté dans la doc (612f724, 2026-10-22) |

## 2. À fermer ou fusionner (points 13 à 18)
| # | Élément | Pourquoi le fermer | Décision Romain |
|---|---|---|---|
| 13 | Carrousel de formules (app) | Même besoin que le Carousel (12) : fusionné dedans. | ✅ fermé (2026-10-20) |
| 14 | `Logo` en sombre, deuxième cas | Doublon du point 3 (logo sombre). | ✅ fermé (2026-10-20) |
| 15 | Gabarit : destination de retour | Fait partie des templates (point 10). | ✅ fermé (2026-10-20) |
| 16 | Œil du mot de passe, composant local unique | Doublon du point 4 (Input reveal). | ✅ fermé (2026-10-20) |
| 17 | Barre de proto (`_proto/shell.tsx`) | Outil de proto, pas un composant produit. À sortir en kit `src/app/(protos)/_kit/` pour l'intérieur de l'app, hors DS. | ✅ fermé (2026-10-20) |
| 18 | Progress | Barre retirée avec les variantes, le Figma n'a pas de progression. Plus de besoin. | ✅ clos |

## 3. Plus tard ou à ignorer (points 19 à 27)
| # | Élément | Constat | Ce qui le débloquerait | Décision Romain |
|---|---|---|---|---|
| 19 | Notes des stores (« Rating ») | Web : notes dans l'image ; app : `Badge` avec libellé caché. | Notes confirmées (M12) et un deuxième écran qui les affiche | ✖ ignoré (2026-10-20) |
| 20 | Résultat d'entreprise | `Item` : raison sociale, forme, adresse, activité, SIRET. | Le même besoin dans clients ou fournisseurs | ⏸ plus tard (2026-10-20) |
| 21 | Suggestion de recherche (4.1) | Specs : « dans le champ » ; rendue en bouton sous le champ. | Décision PM sur l'emplacement | ⏸ plus tard (2026-10-20) |
| 22 | Illustrations | Exports WebP du Figma, chargés en différé. | Une bibliothèque d'illustrations dans le DS | ✅ fait : Collage du DS (87f12ee, 2026-10-22) |
| 23 | `Testimonial` vs Figma Offre | Composant en typo de marque italique, maquette en Averta Bold. | Aligner le Figma ou ajouter une variante | ⏸ plus tard (2026-10-20) |
| 24 | `PageHeader` grande taille | Titre de l'Offre et des Formules agrandi par des spans. | Un deuxième écran avec un grand titre | ⏸ plus tard (2026-10-20) |
| 25 | `Mascotte` animée | Entrée et flottement par classes locales. | Le sujet « Animations de la mascotte » | ⏸ plus tard (2026-10-20) |
| 26 | `PlanCard` : ligne de renvoi | « Tout de Start › » glissé dans `features`, coche imposée. | Revue du Figma de PlanCard | ⏸ plus tard (2026-10-20) |
| 27 | `InputPhone` en Modal Stack (app) | Composé en local (`_components/telephone-app.tsx`). Complément du 2026-10-22 : un numéro collé au format +33 est faussé puis accepté (review § 8, P2-1), règle à prévoir aussi dans `InputPhone`. Complément du 2026-10-22 (review § 9, P3-9) : collage réglé par `InputPhone` du DS, mais groupage par deux quel que soit le pays (« 04 70 12 34 56 » en Belgique) et collage trop long tronqué sans rien dire. | Le DS de l'app native (Expo), séparé du DS web | ⏸ plus tard (2026-10-20) |

Types : nouveau composant · composant modifié (variante, prop, état) · token détourné (valeur en dur, rôle utilisé hors usage) · incohérence (même besoin traité différemment ailleurs).

Hors ces points, aucun token détourné : couleurs, textes, rayons et ombres passent par les rôles sémantiques. Exception assumée : le chrome du proto (`_proto/picker.css`).

Ancienne numérotation (rapport `review.md`) : 1→10, 2→8, 3→19, 4→2, 5→20, 6→21, 7→17, 8→3, 9→1, 10→18, 11→22, 12→23, 13→5, 14→4, 15→24, 16→25, 17→11, 18→7, 19→26, 20→27, 21→13, 22→12, 23→9, 24→14, 25→15, 26→16, 27→6.

## Exécution
Une fois les décisions prises, pour chaque « créer » ou « modifier » :
- **B code** : composant dans `src/components/ui/`, page de doc `ComponentDoc`, ligne dans `nav.ts`, deux thèmes vérifiés.

## Plan d'exécution (proposé, à lancer)
| Lot | Points | Fichiers du DS touchés | Puis dans le proto |
|---|---|---|---|
| A · règles et tokens | 1 « e-mail » insécable, 5 rôle canvas fixe, 6 fondu court | `lib/utils.ts` (frTypo), `styles/tokens.css` | retirer `bg-[var(--beige-100)]` et la règle de `mouvement.css` |
| B · props simples | 2 EmptyTitle h1, 3 Logo sombre, 4 Input avec l'œil, 7 Dialog lg et full | `empty.tsx`, `logo.tsx` (+ asset clair), `input.tsx`, `dialog.tsx` | supprimer `logo-abby.tsx` et `champ-mot-de-passe.tsx`, retirer les largeurs en dur |
| C · nouveaux composants | 8 Responsive Dialog, 9 échelle Mascotte et Picto | `responsive-dialog.tsx` (nouveau), `mascotte.tsx`, `picto.tsx` | remplacer `confirmation.tsx` et les tailles en px |
| D · templates | 10 Auth, Step, Offer | `templates/*` (nouveau groupe dans `nav.ts`) | le gabarit `ecran.tsx` devient une utilisation des templates |

Chaque composant : page de doc `ComponentDoc`, deux thèmes vérifiés, ligne dans `TRAVAUX.md` (par la coordination).

Fait :
- [x] Points 1 à 9 fusionnés dans main par la coordination (04eb2fa, a90cef2), repris dans le proto le 2026-10-20 :
  - 1 « e-mail » : rien à faire dans le proto, frTypo s'en charge.
  - 2 `EmptyTitle as="h1"` : plus aucun écran du proto ne l'utilisait (la page d'attente a été supprimée en J3) ; disponible pour la suite.
  - 3 `Logo` lisible en sombre : `logo-abby.tsx` supprimé.
  - 4 `Input revealable` : `champ-mot-de-passe.tsx` supprimé, six champs passés.
  - 5 rôle `illustration` (et non `canvas-fixed`) : panneau en `bg-illustration text-illustration-foreground`.
  - 6 fondu de 150 ms global : la durée forcée retirée de `mouvement.css`, le passage en fondu des animations du proto reste.
  - 7 `DialogContent size="lg"` (paiement) et `size="full"` (comparatif).
  - 8 `ResponsiveDialog` : `confirmation.tsx` n'est plus qu'une composition du DS (pastille, titre, texte, pied).
  - 9 échelle Mascotte et Picto : toutes les tailles en px du proto remplacées.
- [x] Point 10 · Templates Auth, Step, Offer fusionnés (93dff99, choix du 21/10 dans 50861d9), repris le 2026-10-21 : `ecran.tsx` n'est plus qu'un adaptateur (plateforme, retour du parcours, entrée ob-monte, pied propre à l'app) vers AuthTemplate, StepTemplate et OfferTemplate ; « Précédent » sort des actions (retour) ; l'Accueil de l'app est un AuthTemplate app en `illustrationSize="half"`. Template Success ajouté au DS ensuite (aa014c4, D24) : `NatifFin` et le gabarit « libre » sont supprimés, paiement confirmé (web et app), Tout est prêt et fin du proto passent sur SuccessTemplate (2026-10-22).
- [x] Points 27, 34 et 35 fusionnés dans main (1be2a27, 22/10). Repris dans le proto le 23/10 : PaymentForm reçoit platform="app" dans l'app (boutons de 52 px, « Appliquer » avec une zone de 44 px) ; la zone « Effacer » et les formats par pays de l'InputPhone s'appliquent sans changement du proto.
