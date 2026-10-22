# Review · Onboarding Abby (proto code)

Date : 2026-10-20 · Reviewer : design-reviewer · Cible : B code, route `/revamp/onboarding` (vues Web, Web mobile `?vue=mobile`, App `?vue=app`), fichiers `src/app/(protos)/revamp/onboarding/`
Contrat de référence : `contrat.md` (validé le 2026-10-19, jalons J2, J3 et app native ajoutés le 2026-10-20) · specs : `specs.md`

Méthode : lecture de tout le code du proto (56 fichiers), parcours joué dans Chrome (localhost:3000) en web, web mobile et app, clair et sombre, avec les cas du panneau Démo. Impeccable `audit` et `critique` appliqués selon leurs références ; détecteur `impeccable detect` lancé sur le dossier du proto. `break-ui` et `review-animations` appliqués en lisant leur SKILL.md. Aucun fichier du proto ni du DS modifié.

## Verdict
**Conforme avec réserves** · Impeccable audit **13/20** (Acceptable) · critique **27/40**

0 P0 · 7 P1 · 15 P2 · 8 P3. Les quatre parcours (A, B, C, D) se jouent de bout en bout sur les trois vues, les textes des specs sont respectés à de rares écarts près, les erreurs sont toutes atteignables. Les réserves portent sur l'app native (retour, découverte, « Tout est prêt »), l'accessibilité du comparatif, le logo en sombre dans le paiement, et un contrat qui ne contient plus toutes ses décisions.

## 1. Conformité au contrat

### 1.1 Le contrat lui-même
| Constat | Où | Statut |
|---|---|---|
| Le tableau des décisions ne contient que D1 à D5, puis D13 en clôture. D6 est cité en section 6 (« · » à la place des tirets) mais absent du tableau ; D7 à D12 n'existent nulle part. Les décisions de Romain du 2026-10-20 (Google et Apple sautent e-mail, mot de passe et code ; boutons de 52 px ; « Passer » ; indicatif en Modal Stack ; etc.) sont noyées dans le paragraphe « App native » de la section 8. | `contrat.md` § 7, § 8 | ❌ |
| D3 (« Pas de maquette Figma comme source ») contredit la section 6 (« reproduire la maquette Figma Redesign ») et tout le code, qui cite les nœuds Figma. | `contrat.md` § 6, § 7 | ❌ |
| M1 décrit « mène à l'OTP comme l'e-mail » ; le proto saute l'OTP (décision du 2026-10-20 en § 8). M9 dit « un rechargement repart du début » ; le proto garde la saisie en sessionStorage. M12 (notes des stores) existe dans le proto, pas dans le contrat. | `contrat.md` § 3 vs `_lib/mocks.ts:37-47` | ⚠️ |
| Les cases des critères d'acceptation sont toutes vides. | `contrat.md` § 9 | ⚠️ |

### 1.2 Périmètre et décisions
| Élément | Attendu (contrat) | Livré | Statut |
|---|---|---|---|
| J1 · barre de proto | Bascule Web / Mobile, saut d'écran, réinitialisation, panneau Démo | Dock flottant : écran, Web / Web mobile / App, Démo, réinitialiser, thème, replier (touches M, H, D) | ✅ |
| J1 · tronc commun 3.1 à 3.4 | Textes, erreurs, OTP sans bouton | Conforme, vérifié en navigateur | ✅ |
| J1 · parcours A, B, C, Offre 5 | Recherche, confirmations, Offre | Conforme ; D13 appliquée (bouton à côté de Précédent) | ✅ |
| J2 · parcours D 6.1 à 6.4 | Formules, comparatif, paiement, confirmé | Conforme ; écart assumé sur le comparatif mobile | ⚠️ (voir CA6) |
| J3 · connexion 2.1 à 2.4 | Gabarit Auth sans illustration, œil sur les mots de passe | Web conforme ; app : pas d'œil sur « Nouveau mot de passe » | ⚠️ |
| App native | Parcours de la maquette 143:2964 + retours du 2026-10-20 | Tous les écrans listés existent. Retour en haut cassé hors historique, « Tout est prêt » faux pour B et C | ⚠️ |
| D1, D2 | Code, route `/revamp/onboarding` | Oui | ✅ |
| D3 | Pas de Figma comme source | Contredit par la section 6 et le code | ❌ (contrat) |
| D4 | Specs font foi pour les textes | Oui, sauf ajouts listés plus bas | ⚠️ |
| D5 | Bascule Web / Mobile | Oui, plus la vue App | ✅ |
| D6 | « · » à la place des tirets cadratins | « Sans carte de crédit · sans engagement » ; aucun U+2013 ni U+2014 dans le proto | ✅ |
| D13 | Phrase retirée, bouton à côté de Précédent | `recherche/page.tsx:86-98` | ✅ |
| § 4 · surcouches | Confirmations : Dialog web, Sheet mobile ; comparatif et paiement : Modal Stack sur mobile | Confirmations ✅ ; comparatif mobile en Modal Stack ✅ ; **paiement en web mobile reste une Dialog** (`paiement.tsx:91`), Modal Stack seulement en vue App | ⚠️ |

### 1.3 Critères d'acceptation
| CA | Attendu | Livré | Statut |
|---|---|---|---|
| CA1 | Textes des specs au caractère près | Respectés écran par écran (vérifié dans le code et à l'écran). Ajouts non prévus par les specs : « Nouveau lien envoyé » (2.3, `email-envoye/page.tsx:34`), erreur « Cette adresse e-mail n’est pas valide » réutilisée en 2.2 (`mot-de-passe-oublie/page.tsx:45`), « −20 % appliqués » (mock). Textes app : de la maquette, couverts par § 8 | ⚠️ |
| CA2 | A, B, C, D de bout en bout sans URL tapée | Joués en web et en app | ✅ |
| CA3 | Précédent et « Changer d’adresse e-mail » ne perdent rien | Saisie gardée (sessionStorage), y compris la recherche. Mais : Précédent de 3.3 renvoie à l'OTP après une inscription Google ; retour app par l'historique ; aucune voie de retour sur Formules web | ⚠️ |
| CA4 | Chaque erreur atteignable, sous le champ | Toutes atteignables via le panneau Démo, sous le champ, annoncées (Hint en `aria-live`) | ✅ |
| CA5 | OTP à la 6e saisie, « Renvoyer dans {n} s » 30 s | Vérifié en navigateur | ✅ |
| CA6 | La bascule garde écran et saisie ; différences web / mobile respectées | Écran et saisie gardés. Réassurance absente sur mobile ✅, formules empilées ✅. Comparatif mobile : écart assumé, mais il perd aussi « Choisir » et « puis … €/mois » demandés en 6.2 (`comparatif.tsx:68-88`) | ⚠️ |
| CA7 | `ui/` et tokens seulement, écarts dans `audit-ds.md` | Respecté pour l'essentiel ; écarts non relevés : tailles en px dans `logo-abby.tsx:7`, positions en px dans `paiement.tsx:107-110`, `Logo` du DS non adapté au sombre dans `paiement.tsx:101` | ⚠️ |
| CA8 | Clair et sombre, clavier, lecteur d'écran | Sombre cassé sur le logo du paiement ; comparatif illisible au lecteur d'écran ; découverte en défilement automatique sans pause ; pas de `main` | ⚠️ |
| CA9 | Chaque point non défini visible comme mock | M2 et M3 n'apparaissent que dans les cas d'écran, M11 (chargement) nulle part, la règle des 30 s pour renvoyer le lien (2.3) et la synchro de 3 s (« Tout est prêt ») ne sont pas signalées | ⚠️ |

Hors contrat ajouté sans décision écrite :
- Écran « Fin du proto » récapitulatif (`app/page.tsx`) : prévu par M7, à garder.
- Billy en chargement de recherche et dans les états vides (`recherche/page.tsx:129-137, 188, 205`).
- Délai de renvoi du lien de 30 s et alerte « Nouveau lien envoyé » (2.3).
- Notes des stores (M12) et leurs valeurs, différentes entre web et app (voir P2).
- Compte singulier « 1 résultat » (specs : « {n} résultats ») : amélioration, à valider.

## 2. Impeccable

### 2.1 Audit technique : 13/20 (Acceptable)
| # | Dimension | Note | Constat principal |
|---|---|---|---|
| 1 | Accessibilité | 2 | Découverte app en défilement automatique toutes les 5 s, sans pause, annoncée en `aria-live` à chaque fois ; comparatif sans sémantique de tableau (« Inclus, Inclus, Inclus » sans nom de formule) ; pas de repère `main` ; focus perdu après « Renvoyer le code » |
| 2 | Performance | 3 | Illustrations WebP de 280 à 450 Ko chargées même quand le panneau est masqué (`hidden lg:flex`) ; résultats démontés puis remontés à chaque frappe |
| 3 | Theming | 3 | Tokens partout ; logo marine du `Logo` DS quasi invisible en sombre dans le paiement ; primitive `--beige-100` assumée (audit DS 13) |
| 4 | Responsive | 3 | 390 px tenu partout, boutons de 52 px en app ; le dock du proto recouvre « Je ne trouve pas mon entreprise » et « Précédent » en web (bas de page à 901 px, dock à 902 px sur une fenêtre de 962 px) ; balayage de la découverte sans suivi du doigt |
| 5 | Intégrité | 2 | Code mort (variantes, `ETAPES`, `ob-glisse`), œil de mot de passe recopié 3 fois au lieu de `ChampMotDePasse`, audit DS qui cite des fichiers supprimés (`vitrine.tsx`, `notes.tsx`, Progress), textes vrais pour A mais faux pour B et C |

Verdict d'intégrité : **réussi avec réserves**. Le proto exprime un système cohérent et propre à Abby (Billy, pictos, typo de marque sur les titres d'offre, gabarits Figma). Le détecteur `impeccable detect` ne relève **aucun anti-pattern** (code de sortie 0, 0 constat) ; les écarts d'intégrité ci-dessus viennent de la lecture du code.

Points forts : `Field` relie libellé, aide et erreur (annoncée) ; le focus suit l'erreur à l'envoi ; état de parcours unique en sessionStorage partagé avec les cadres ; textes des specs recopiés avec apostrophes typographiques ; aucune couleur en dur ; `prefers-reduced-motion` respecté par les animations CSS.

### 2.2 Critique : 27/40

⚠️ DEGRADED: single-context (le reviewer tourne déjà comme agent isolé ; l'évaluation A, design, a été menée et notée avant de lancer le détecteur B, sans sous-agents supplémentaires). Overlay du détecteur dans la page non injecté : signal remplacé par le scan CLI.

| # | Heuristique | Note | Constat |
|---|---|---|---|
| 1 | Visibilité de l'état | 3 | Spinner, compte à rebours, compteur de résultats ; mais « Tout est prêt » repart seul au bout de 3 s et la liste clignote à chaque frappe |
| 2 | Correspondance avec le réel | 3 | Langage simple et rassurant ; « Votre entreprise est configurée » faux pour B et C ; « adresse email » contre « e-mail » partout ailleurs |
| 3 | Contrôle et liberté | 2 | Retour app lié à l'historique (sort du parcours), pas de retour sur Formules web ni sur « Où en êtes-vous ? », Précédent vers l'OTP après Google, code faux laissé dans les cases |
| 4 | Cohérence et standards | 2 | Titres centrés ou alignés à gauche selon l'écran d'un même gabarit Auth ; notes 4,5 et 4,9 pour Trustpilot ; « Tout de Start » cliquable en web, texte inerte en app ; paiement Dialog en web mobile |
| 5 | Prévention des erreurs | 3 | Validation à l'envoi, focus sur l'erreur ; code promo sensible à la casse et refusé en silence |
| 6 | Reconnaissance plutôt que rappel | 3 | Suggestion « Essayez « Prénom Nom » », rappel de la formule au paiement, adresse rappelée dans l'OTP |
| 7 | Flexibilité et efficacité | 3 | Google et Apple sautent trois écrans, recherche par SIRET, clavier numérique sur le téléphone |
| 8 | Esthétique et sobriété | 3 | Identité forte et propre à Abby ; Offre mobile longue avant la décision |
| 9 | Récupération des erreurs | 3 | Messages des specs qui disent quoi faire ; « La recherche est indisponible » invite à réessayer sans bouton Réessayer |
| 10 | Aide et documentation | 2 | FAQ, CGU et « écrivez-nous » en `href="#"` (M10) ; aucune aide sur l'OTP au-delà des spams |
| **Total** | | **27/40** | Bon, à reprendre sur le contrôle et la cohérence |

**Spécificité du design.** Évaluation : le proto est clairement d'Abby, pas interchangeable. Les collages Figma, Billy qui réagit aux états (curieux, surpris, ko, fier), la seconde ligne de titre en typo de marque sur Offre et Formules, les Plan Cards rose mises en avant donnent un caractère net. Le risque inverse existe : le panneau beige fixe en sombre éblouit à côté d'un formulaire noir (choix assumé, audit DS 13). Scan déterministe : 0 constat sur le dossier.

**Impression d'ensemble.** Parcours web solide et fidèle aux specs ; c'est l'app native, ajoutée en dernier, qui concentre les défauts de contrôle et de vérité des textes. La plus grosse opportunité : un retour explicite par écran, partagé web et app, au lieu de l'historique.

**Ce qui marche.**
- L'OTP : vérification à la 6e saisie, erreurs sous le champ, renvoi à 30 s, alerte spams. Exactement la spec, sans bouton parasite.
- La recherche : délai, effacement, suggestion nominative, trois états (résultats, aucun, indisponible) qui gardent toujours une sortie « Je ne trouve pas mon entreprise ».
- La continuité : la saisie survit aux allers-retours et à la bascule de vue, ce qui rend le proto démontrable au PM.

**Problèmes prioritaires** (détaillés en section 4) : retour app (P1), « Tout est prêt » (P1), découverte automatique (P1), comparatif au lecteur d'écran (P1), retour vers l'OTP après Google (P1).

**Personas.**
- Jordan (premier usage, mobile) : après « Continuer avec Google », touche Précédent sur « Faisons connaissance » et tombe sur « Vérifiez votre adresse e-mail » pour un code jamais envoyé. Bloqué s'il ne connaît pas Changer d'adresse.
- Sam (lecteur d'écran) : la découverte lui annonce « Écran 2 sur 3 » toutes les 5 s pendant qu'il lit ; le comparatif lui lit trente « Inclus » sans dire pour quelle formule.
- Camille (en cours d'immatriculation, parcours C, app) : lit « Votre entreprise est configurée » alors qu'elle n'a rien renseigné. Perte de confiance au moment de clore.

**Questions à se poser.**
- Et si le retour était une donnée du parcours (écran précédent connu) plutôt qu'un geste d'historique ?
- Le comparatif doit-il vraiment exister sur mobile, ou les trois Plan Cards suffisent-elles avec un dépliant « Voir le détail » ?
- La découverte a-t-elle besoin de défiler seule, alors que l'utilisateur vient d'ouvrir l'app pour s'inscrire ?

## 3. Compléments

### 3.1 `break-ui` (formulaires et listes)
Le toggle « Demo data / Worst case » n'a pas été câblé : la mission interdit toute modification du proto. Pires cas injectés par la saisie et par le sessionStorage du parcours, vérifiés à 1459 px et dans le cadre de 390 px.

| Écran | Pire cas | Résultat | Classe |
|---|---|---|---|
| Inscription | E-mail de 88 caractères sans espace | Champ défile, OK ; repris en 3.2 sur trois lignes, coupé aux tirets | OK |
| Vérification (app) | Titre « Vérifiez votre adresse e-mail » à 390 px | Coupé « e- / mail » (audit DS 9 confirmé) | Ugly |
| Vérification | Code faux | Les 6 chiffres restent, il faut les effacer un par un ; après « Renvoyer le code », focus perdu (bouton désactivé) | Fragile |
| Profil | Prénom composé « Marie-Charlotte-Eugénie » | OK | OK |
| Recherche | Suggestion « Essayez « Aleksandra-Maria Wiśniewska-Kowalczyk » » à 390 px | Tient sur une ligne à 390 px ; à 320 px la puce risque de déborder (non vérifié) | Fragile |
| Recherche | 4 résultats en web | « Je ne trouve pas mon entreprise » passe sous le dock du proto | Broken (chrome de proto) |
| Recherche | Chaque frappe | La liste disparaît 450 ms au profit du chargement puis revient | Ugly |
| Recherche | Erreur réseau autre que la panne simulée | Reste en chargement pour toujours (`recherche/page.tsx:55-57`) | Fragile |
| Recherche | 1 résultat | « 1 résultat » au singulier | OK |
| Paiement | Code promo « FAUX10 » ou « abby20 » | Rien ne se passe, aucun retour (M8) ; la casse compte | Fragile |
| Paiement | Carte vide | Erreurs du Payment Form sous chaque champ | OK |
| Téléphone app | « 0601 » | Erreur sous le champ, numéro groupé « 06 01 » | OK |
| Indicatif app | 12 pays | Liste plein écran, pas de recherche ; suffisant à ce volume | OK |
| Nouveau mot de passe | Confirmation différente | Acceptée (M3 non défini, signalé) | Fragile (assumé) |

### 3.2 `review-animations`
| Avant | Après | Pourquoi |
|---|---|---|
| `ob-pop` + `ob-flotte` sur Billy à chaque chargement de recherche (`recherche/page.tsx:131-133`) | Supprimer le pop ; garder Billy statique ou ne l'afficher qu'au-delà de 600 ms | Déclenché à chaque frappe (haute fréquence) ; l'animation infinie ne vit que 450 ms |
| Découverte : `key={actif}` rejoue le pop des pictos, le texte change sans transition (`natif/decouverte/page.tsx:57`) | Glisser l'ensemble (pictos et texte) en `translateX` 200 ms `--ease-out`, suivi du doigt pendant le geste | Le saut du texte contre le pop des pictos casse la continuité spatiale ; le balayage ne suit pas le doigt |
| Défilement automatique toutes les 5 s, même en mouvement réduit (`natif/decouverte/page.tsx:35-38`) | Pas d'avance automatique, ou pause au toucher et arrêt sous `prefers-reduced-motion` | La règle de `tokens.css` ne coupe que les animations CSS, pas le minuteur |
| `.ob-monte` sur le gabarit et sur ses enfants (`ecran.tsx:107`, `situation/page.tsx:57`, `offre/page.tsx:69-92`) | Une seule couche animée : enfants seuls, ou parent seul | Montées imbriquées : 16 px cumulés au lieu de 8 |
| `prefers-reduced-motion` : durée à 0 s pour tout (`tokens.css:492-498`) | Garder l'opacité, retirer seulement le déplacement | Recommandation Emil et Impeccable : plus doux, pas nul |
| `@keyframes ob-glisse` (`mouvement.css:9-12, 25-27`) | Supprimer | Jamais utilisé |

Conforme : transform et opacity seulement, `--ease-out` maison, 300 ms, `scale(0.9)` et non `scale(0)`, décalage de 60 ms entre pièces, flottement de 4 px sur 3 s réservé aux attentes.

Décision : **Block** (léger). Une animation sur une action à haute fréquence (Billy à chaque frappe) et un défilement automatique non coupé en mouvement réduit ; les deux se règlent en supprimant du code.

### 3.3 Mobile
- 390 px : tous les écrans tiennent, sans défilement horizontal. Boutons de 52 px en app, 42 px en web mobile.
- Clavier : `inputMode="numeric"` et `autoComplete` justes sur e-mail, mots de passe, nom, téléphone ; `enterKeyHint="search"` sur la recherche.
- Zone sûre : 44 px réservés sous la barre d'état ; la Modal Stack de l'indicatif glisse sous la barre d'état simulée (titre à hauteur de « 9:41 »).
- Le badge « N » de Next en mode dev recouvre le bas des écrans dans les cadres : sans effet en prod, gêne les captures pour le PM.

## 4. Points à corriger
| # | Priorité | Où | Problème | Correction proposée |
|---|---|---|---|---|
| 1 | P1 | `_components/ecran.tsx:68`, `_components/natif.tsx:56` | Le retour de l'app appelle `router.back()`. Sur le premier écran chargé dans le cadre, il fait reculer toute la fenêtre (vérifié : depuis Téléphone, retour vers la page Formules ouverte avant). Hors proto, il peut sortir de l'onboarding. | Donner à chaque écran sa destination de retour (prop `retour` du gabarit), comme les Précédent web |
| 2 | P1 | `natif/pret/page.tsx:31` | « Votre entreprise est configurée. » affiché en fin de parcours B et C, où aucune entreprise n'est renseignée. | Texte selon `parcours.entreprise`, ou phrase neutre ; à faire valider (texte de maquette) |
| 3 | P1 | `natif/decouverte/page.tsx:35-38, 73-75` | Carrousel qui avance seul toutes les 5 s sans fin, sans pause, même en mouvement réduit, annoncé en `aria-live` à chaque avance ; aucun moyen clavier de changer d'écran. WCAG 2.2.2. | Supprimer l'avance automatique (ou pause au toucher et arrêt en mouvement réduit), annoncer seulement les changements voulus, ajouter précédent / suivant accessibles |
| 4 | P1 | `_components/comparatif.tsx:21-27, 51-55` | Le comparatif n'a pas de sémantique de tableau : chaque ligne lit « Inclus Inclus Inclus » sans nom de formule. CA8. | `sr-only` « Start : inclus », etc., ou une vraie table avec en-têtes de colonnes (audit DS 17) |
| 5 | P1 | `_components/paiement.tsx:101` | `Logo` du DS en marine sur fond canvas sombre : presque invisible en thème sombre (capture). | Utiliser `LogoAbby` comme ailleurs (audit DS 8) |
| 6 | P1 | `profil/page.tsx:39` | Après « Continuer avec Google » (qui saute l'OTP, M1), Précédent mène à « Vérifiez votre adresse e-mail » pour un code jamais envoyé. | Précédent vers « Démarrez maintenant » quand l'adresse vient de Google, ou ne pas proposer Précédent |
| 7 | P1 | `contrat.md` § 7 | Décisions D6 à D12 absentes du tableau, D3 contredite par la section 6, M1 et M9 décrivent un autre comportement que le proto. Le contrat ne peut pas servir de référence au PM en l'état. | Reporter chaque décision du 2026-10-19 et du 2026-10-20 en ligne D6 à D12, réécrire D3, mettre M1, M9, M12 à jour |
| 8 | P2 | `_proto/shell.tsx:159-186` | En vue Web, le dock recouvre le bas des écrans : « Je ne trouve pas mon entreprise » et « Précédent » de la recherche se retrouvent dessous. | Réserver la hauteur du dock en bas de page (`pb-24`) en vue Web |
| 9 | P2 | `_components/paiement.tsx:91-117` | En web mobile, le paiement reste une Dialog ; le contrat (§ 4) demande une Modal Stack sur mobile. | Brancher la Modal Stack sur `mobile` et non sur `app` seulement |
| 10 | P2 | `_components/comparatif.tsx:68-88` | Comparatif mobile sans « Choisir » ni « puis … €/mois » dans l'en-tête, demandés en 6.2. L'écart assumé ne couvrait que le tableau. | Ajouter « Choisir » sous chaque prix, ou noter l'écart dans le contrat |
| 11 | P2 | `formules/page.tsx:47-131`, `situation/page.tsx:52` | Aucune voie de retour en web sur Formules et sur « Où en êtes-vous ? » (principe « toujours revenir en arrière »). | Précédent vers 3.4 sur Formules, vers 3.3 sur Situation |
| 12 | P2 | `natif/accueil/page.tsx:18-25` vs `_illustrations/demarrez.tsx:12` | Trustpilot noté 4,9/5 dans l'app, 4,5/5 sur le web ; le badge ne dit pas au lecteur d'écran de quelle plateforme vient la note. Chiffres non confirmés (M12, PRODUCT.md : ne pas inventer d'avis). | Une seule source de notes ; libellé « Google, 4,9 sur 5 » ; confirmer avant partage |
| 13 | P2 | `natif/formules/page.tsx:95` | « Tout de Start » et « Tout de Pro » sont du texte inerte dans l'app, cliquables sur le web (specs 6.1 : ouvrent le comparatif). | Même renvoi cliquable qu'en web |
| 14 | P2 | `recherche/page.tsx:50-58, 128-138` | À chaque frappe, la liste disparaît au profit du chargement puis revient ; Billy rejoue son entrée. | Garder les résultats précédents pendant la recherche, chargement discret à côté du champ |
| 15 | P2 | `recherche/page.tsx:143, 191, 209` | `role="status"` et `role="alert"` montés en même temps que leur contenu : souvent non annoncés. | Région vivante permanente, contenu qui change dedans |
| 16 | P2 | `verification/page.tsx:41-57` | Code faux laissé dans les six cases ; après « Renvoyer le code », le focus est perdu (bouton désactivé sous le focus). | Vider et refocaliser la première case après une erreur et après le renvoi |
| 17 | P2 | `_proto/panneau-demo.tsx:59-79`, `_lib/mocks.ts:37-47` | CA9 : M2, M3 et M11 absents de « Ce que le proto simule » ; la règle de 30 s pour renvoyer le lien et la synchro de 3 s ne sont pas signalées. | Ajouter ces lignes à `MOCKS` |
| 18 | P2 | `email-envoye/page.tsx:34-44`, `natif/email-envoye/page.tsx:39-49` | « Nouveau lien envoyé » est un texte inventé (rien dans 2.3) ; le bouton n'a pas d'état de chargement. | Signaler le texte en mock ou le faire valider ; `loading` comme en 3.2 |
| 19 | P2 | `natif/nouveau-mot-de-passe/page.tsx:42-60` | Pas d'œil sur les deux champs, alors que J3 l'impose et que le web l'a. | `ChampMotDePasse` |
| 20 | P2 | `natif/email/page.tsx:39` | « Entrez votre adresse email » : seul « email » du parcours, partout ailleurs « e-mail ». | « Entrez votre adresse e-mail » (texte de maquette, à aligner) |
| 21 | P2 | `natif/pret/page.tsx:16-19` | L'écran repart seul au bout de 3 s, sans action ni contrôle. | Bouton « Continuer », ou signaler la durée en mock |
| 22 | P2 | Toutes les pages | Pas de repère `main` ; Formules saute de h1 à h3. | `main` dans le gabarit `Ecran` ; titres des Plan Cards en h2 sur cet écran |
| 23 | P3 | `_lib/proto.tsx:8-14, 50-93`, `_lib/ecrans.ts:27-32`, `_components/mouvement.css:9-12` | Code mort : variantes, `useVariante`, `ETAPES`, `ob-glisse`. | Supprimer |
| 24 | P3 | `inscription/page.tsx:95-107`, `natif/connexion/page.tsx:64-78`, `natif/mot-de-passe/page.tsx:44-63` | L'œil est recopié trois fois au lieu d'utiliser `ChampMotDePasse`. | Utiliser le composant local partout |
| 25 | P3 | `_components/logo-abby.tsx:7`, `_components/paiement.tsx:107-110`, `natif/formules/page.tsx:78, 86` | Valeurs en px ou % en dur hors illustrations. | Classes d'échelle (`h-6.25`…) ou tailles du `Logo` DS |
| 26 | P3 | `inscription`, `connexion` (centrés) vs `verification`, `mot-de-passe-oublie` (à gauche) | Alignement du titre qui change d'un écran à l'autre du même gabarit. | Un seul alignement par gabarit, ou décision écrite (Figma) |
| 27 | P3 | `_components/comparatif.tsx:100-113` | Le badge « Le plus choisi » décale le prix de Pro sous ceux de Start et Business. | Réserver la hauteur du badge sur les trois cartes |
| 28 | P3 | `recherche/page.tsx:202-216` | « Réessayez dans un instant » sans bouton Réessayer. | Proposer l'action au PM (hors specs) |
| 29 | P3 | `mot-de-passe-oublie/page.tsx:45` | Message d'erreur repris de 3.1 sans être signalé (2.2 n'en définit pas). | Le noter en mock |
| 30 | P3 | `ecran.tsx:112-118` | Les illustrations WebP (jusqu'à 450 Ko) se chargent sous 1024 px alors que le panneau est masqué. | Ne pas rendre l'illustration sous `lg`, ou `loading="lazy"` |

P0 bloquant · P1 à corriger avant partage · P2 à planifier · P3 détail.

## 5. Audit DS : points nouveaux (à ajouter à `audit-ds.md`, non écrits dans ce fichier)
| # | Type | Élément | Constat | Proposition |
|---|---|---|---|---|
| 22 | Nouveau composant | Carousel (découverte app) | `CarouselDots` est décoratif ; le carrousel (geste, avance, annonce, pause) est refait à la main, sans suivi du doigt ni contrôle clavier. | Créer « Carousel » (balayage suivi, précédent / suivant, pas d'avance auto en mouvement réduit) ; le carrousel de formules (21) en serait une variante |
| 23 | Composant modifié | `Mascotte` et `Picto` : tailles | Tailles libres en px : 64, 72, 96, 110, 130, 140, 405 pour Billy ; 84, 96, 150, 205 pour les pictos. Aucune échelle commune entre écrans. | Échelle de tailles nommées (sm, md, lg, xl, hero) |
| 24 | Incohérence | `Logo` en sombre, deuxième cas | Le paiement utilise encore le `Logo` du DS, invisible en sombre (complète le point 8). | Traiter le point 8 dans le DS, pas écran par écran |
| 25 | Incohérence | Notes des stores | Mêmes notes en image (web) et en `Badge` (app), valeurs différentes, sans nom de plateforme accessible (complète le point 3). | Composant « Rating » avec source et note en données |
| 26 | Composant modifié | Gabarit Ecran : retour | Le retour app est un `router.back()` codé dans le gabarit local (complète le point 1). | Le template « Step » reçoit une destination de retour explicite |
| 27 | Mise à jour | Points 3, 10 et 11 | Le point 3 cite `vitrine.tsx` et `notes.tsx`, le point 10 une Progress dans `ecran.tsx` : ces fichiers ou éléments n'existent plus. Le point 11 parle d'exports PNG 1x, les illustrations sont désormais en WebP haute définition. | Mettre à jour ou clore ces points avant la décision de Romain |

Rien à ajouter côté tokens : `highlight-text`, `canvas`, `highlight` existent dans les deux thèmes ; `PaymentForm` offre déjà `promoError` pour le jour où M8 aura un texte.

## 6. Skills
- `/impeccable audit` et `/impeccable critique` : appliqués (références lues, `impeccable context` et `impeccable detect` lancés). Critique en mode dégradé, voir 2.2.
- `break-ui` : appliqué sans le toggle (interdiction de modifier le proto).
- `review-animations` : appliqué en lisant le SKILL.md.
- À proposer ensuite : `/impeccable harden` (états de recherche, OTP, promo), `/impeccable clarify` (« Tout est prêt », « email »).

## 7. Re-review du 2026-10-20

Reviewer : design-reviewer (phase 4, re-review ciblée). Méthode : relecture du code de chaque point, parcours joués dans Chrome (onglet dédié, localhost:3000) : A en web (e-mail, code faux puis 123456, profil, recherche « Martin », offre, fin), inscription Google puis Précédent, D en web (comparatif, paiement en sombre, code « abby20 ») et en web mobile (comparatif, paiement), B dans l'app (situation, « Vous compléterez plus tard », offre, « Tout est prêt » en sombre), retour app depuis un premier écran ouvert (Téléphone), découverte (6 s d'attente, flèches, clavier), connexion (nouveau mot de passe app, « Renvoyer le lien » web), recherche en panne puis Réessayer, accueil app en sombre. Aucun fichier du proto ni du DS modifié.

### 7.1 Notes
**Verdict : conforme avec réserves légères** · Impeccable audit **17/20** (Bon, 13 avant) · critique **30/40** (27 avant) · 0 P0 · 0 P1 · 1 P2 · 7 P3 nouveaux.

| # | Dimension (audit) | Note | Constat |
|---|---|---|---|
| 1 | Accessibilité | 3 | Carrousel sans avance automatique, comparatif annoncé, `main`, focus rendu sur l'OTP. Restent : flèches de la découverte à 32 px, focus perdu après Réessayer et après « Renvoyer le lien » |
| 2 | Performance | 4 | Illustrations en `loading="lazy"`, résultats gardés pendant la frappe |
| 3 | Theming | 4 | Logo lisible en sombre dans le paiement (vérifié) ; primitive `--beige-100` assumée (audit DS 13) |
| 4 | Responsive | 3 | Modal Stack en web mobile ; le dock couvre encore le bas au premier affichage quand l'écran dépasse la fenêtre ; Modal Stack sous la barre d'état simulée (connu, DS) |
| 5 | Intégrité | 3 | Code mort supprimé, `ChampMotDePasse` partout ; restent `w-[84%]` et `w-[calc(100%+2rem)]` dans `natif/formules`, `ETAPES` recopié entre formules web et app |

| # | Heuristique (critique) | Note | Évolution |
|---|---|---|---|
| 1 | Visibilité de l'état | 3 | « Continuer » après la synchro ; Réessayer sans retour pendant 300 ms |
| 2 | Correspondance avec le réel | 3 | « Tout est prêt » juste pour B et C, mais phrase bancale (voir R1) |
| 3 | Contrôle et liberté | 3 | Retour app selon le parcours, Précédent partout, Google revient à l'inscription (2 avant) |
| 4 | Cohérence et standards | 3 | Notes alignées, « Tout de Start » cliquable dans l'app, alignement des titres décidé (D16) (2 avant) |
| 5 | Prévention des erreurs | 3 | Code promo insensible à la casse ; code refusé toujours muet (M8) |
| 6 | Reconnaissance plutôt que rappel | 3 | Inchangé |
| 7 | Flexibilité et efficacité | 3 | Inchangé |
| 8 | Esthétique et sobriété | 3 | Inchangé |
| 9 | Récupération des erreurs | 4 | Bouton Réessayer, code sélectionné après une erreur |
| 10 | Aide et documentation | 2 | Liens FAQ, CGU, support toujours en `href="#"` (M10) |
| **Total** | | **30/40** | |

Détecteur `impeccable detect` : non relancé, le paquet n'est plus disponible en local (`npx` demande un téléchargement, non fait sans accord). Critique toujours en mode dégradé (single-context).

### 7.2 Statut des points 1 à 30
| # | Statut | Vérification |
|---|---|---|
| 1 | Corrigé | `retourApp` (`_lib/natif.ts:76-95`) utilisé par `ecran.tsx:68` ; depuis Téléphone ouvert en premier, retour vers Nom et prénom puis Code, le cadre ne sort plus ; Accueil revient à la découverte |
| 2 | Corrigé | Texte selon `parcours.entreprise` (`natif/pret/page.tsx:28-30`), `entreprise` remis à zéro au choix de situation ; « Continuer » apparaît après 3 s, plus de départ seul. Formulation à reprendre (R1) |
| 3 | Corrigé | Aucune avance après 6 s ; flèches et touches fléchées changent d'écran ; région vivante permanente ; pictos et texte glissent selon `--ob-sens`. Cibles trop petites (R3) |
| 4 | Corrigé | Chaque coche lit « Start : inclus » (vérifié dans le DOM, web et mobile) ; boutons « Choisir Pro · 89 € puis 22,80 €/mois » sur mobile, sans débordement à 356 px ; plus de badge dans les en-têtes desktop |
| 5 | Corrigé | `LogoAbby mascotte` lisible en sombre (capture) ; Modal Stack en web mobile (vérifié) ; positions en classes d'échelle ; « abby20 » appliqué |
| 6 | Corrigé | Google puis Précédent sur « Faisons connaissance » : retour à « Démarrez maintenant » |
| 7 | Corrigé | D3 barrée et remplacée par D7, D6 à D16 au tableau, M1, M9, M12 à M16 à jour, CA2, CA4, CA5 cochés. CA3 pourrait désormais être coché (Précédent corrigé partout) |
| 8 | Partiel | `pb-20` seulement dock déplié (`_proto/shell.tsx:124`) : il faut défiler. Au premier affichage de la recherche à 4 résultats, « Je ne trouve pas mon entreprise » et « Précédent » (901 à 943 px) restent sous le dock (902 à 938 px), déplié ou replié |
| 9 | Corrigé | Modal Stack « Paiement » en web mobile |
| 10 | Corrigé | Voir point 4 |
| 11 | Corrigé | Précédent sur Situation (vers Profil) et sur Formules (vers Situation) en web ; retour en haut dans l'app |
| 12 | Corrigé | Trustpilot 4,5 partout ; lecteur d'écran : « Google, 4,9 sur 5 ». Valeurs toujours à confirmer (M12) |
| 13 | Corrigé | « Tout de Start » ouvre le comparatif dans l'app (vérifié) |
| 14 | Corrigé | Liste gardée pendant la nouvelle recherche, spinner discret, Billy immobile. Reste mineur : R7 |
| 15 | Corrigé | Une seule `role="status"` toujours montée (`recherche/page.tsx:148`) |
| 16 | Corrigé | Après code faux : focus sur le champ, 6 chiffres sélectionnés, la frappe remplace ; après renvoi : champ vidé et focalisé (vérifié). La sélection ne se voit pas dans les cases (P3, pas de correction exigée) |
| 17 | Corrigé | M2, M3, M11, M13 à M16 dans `MOCKS` (`_lib/mocks.ts:37-53`) ; M10 placé après M16 (ordre) |
| 18 | Corrigé | M13 signale le texte ; `loading` sur « Renvoyer le lien » (vérifié). Focus perdu ensuite (R5) |
| 19 | Corrigé | Deux champs avec « Afficher le mot de passe » dans l'app |
| 20 | Corrigé | « Entrez votre adresse e-mail » |
| 21 | Corrigé | Voir point 2 |
| 22 | Corrigé | `main` dans le shell web et dans le cadre ; Plan Cards en h2 (`nameAs`) web et app |
| 23 | Corrigé | Plus de variantes, `useVariante` ni `ETAPES` dans `_lib` ; `ob-glisse` utilisé par la découverte |
| 24 | Corrigé | `ChampMotDePasse` dans les 6 écrans à mot de passe, plus aucun œil recopié |
| 25 | Partiel | `logo-abby.tsx` et `paiement.tsx` en classes d'échelle ; `natif/formules/page.tsx:78` (`w-[calc(100%+2rem)]`) et `:86` (`w-[84%]`) inchangés |
| 26 | Corrigé (décision) | D16 : alignement du Figma, centré sur inscription et connexion, à gauche ailleurs |
| 27 | Corrigé | Badge retiré des Plan Cards du comparatif desktop, prix alignés (capture) |
| 28 | Corrigé | Bouton Réessayer (M16). Focus perdu au clic (R4) |
| 29 | Corrigé | M14 |
| 30 | Corrigé | `loading="lazy"` sur les 4 illustrations |

Non traités volontairement, confirmés : césure « e-mail » (audit DS 9) ; Modal Stack sous la barre d'état simulée, qui touche aussi le comparatif et le paiement dans l'app (titre « Comparer les formules » à hauteur de « 9:41 »).

### 7.3 Régressions et nouveaux constats
Aucune régression bloquante. Parcours A, B, D et connexion rejoués sans casse sur les trois vues, clair et sombre ; C partage la fin de B (« Je ne trouve pas mon entreprise » puis « Vous compléterez plus tard »).

| # | Priorité | Où | Problème | Correction proposée |
|---|---|---|---|---|
| R1 | P3 | `natif/pret/page.tsx:30` | Nouveau texte qui mélange futur et impératif : « Vous compléterez votre entreprise depuis l'app, et créez votre première facture quand vous voulez. » | « Votre compte est créé. Complétez votre entreprise depuis l'app quand vous voulez. », à valider avec le PM (M15) |
| R2 | P3 | `natif/pret/page.tsx:44-59` | `role="status"` enveloppe le bouton « Continuer » : le bouton est lu comme une annonce, et le focus reste ailleurs | Région vivante sur le seul message (« Synchronisation terminée »), bouton hors de la région |
| R3 | P2 | `natif/decouverte/page.tsx:90, 92` | Flèches précédent et suivant en `IconButton` `sm` : 32 × 32 px dans l'app, sous les 44 pt (WCAG 2.5.8 et HIG) alors que les autres actions font 52 px | Taille `md` ou plus, ou zone de toucher élargie |
| R4 | P3 | `recherche/page.tsx:238`, `:53` | Réessayer : le bouton disparaît au chargement, le focus tombe sur `body` ; rien ne bouge pendant les 300 ms du délai de frappe | Relancer sans délai quand `essai` change ; rendre le focus au champ de recherche |
| R5 | P3 | `email-envoye/page.tsx:37-48`, `natif/email-envoye/page.tsx` (même bloc) | Après « Renvoyer le lien », le bouton se désactive sous le focus : focus sur `body` (même défaut que le point 16, corrigé pour l'OTP seulement) | Focus sur l'alerte « Nouveau lien envoyé » ou sur « Changer d'adresse e-mail » |
| R6 | P3 | `natif/decouverte/page.tsx:44-47, 56` | `onKeyDown` sur toute la région : les flèches gauche et droite changent d'écran même quand le focus est sur Google, Apple ou l'e-mail | Écouter le clavier sur le groupe flèches et points seulement |
| R7 | P3 | `recherche/page.tsx:41-43` | Champ effacé puis nouvelle saisie : les anciens résultats réapparaissent 300 ms avant la nouvelle recherche | Remettre `resultat` à « vide » dans `onClear` |
| R8 | P3 | `formules/page.tsx:19-23`, `natif/formules/page.tsx:18-22` | `ETAPES` recopié à l'identique dans les deux écrans | Le déplacer dans `_lib/formules.ts` |

### 7.4 Audit DS
Rien de nouveau à décider : R3 complète le point 22 (Carousel : cibles de 44 pt minimum) ; la Modal Stack sous la barre d'état reste au DS.

## 8. Re-review de l'app du 2026-10-22

Reviewer : design-reviewer (phase 4, re-review ciblée, n'a pas implémenté). Base : main à 7c6f9cd (d884e88, f91b375, 86d9326, 3ae6110 compris), arbre du proto sans modification locale. Méthode : lecture du code des écrans `natif/`, de `_components/ecran.tsx`, `paiement.tsx`, `confirmation.tsx`, `comparatif.tsx`, `telephone-app.tsx`, `_proto/barres-appareil.tsx`, `_lib/natif.ts`, de `story-progress.tsx` et des templates du DS ; parcours joué dans Chrome (onglet dédié, fermé à la fin, thème remis en sombre) : Découverte (avance mesurée à 5 s, arrêt au 3e écran) > Créer un compte (vide, « deja@abby.fr », e-mail long) > mot de passe (court puis valide) > code 123456 > Faisons connaissance (vide puis rempli) > téléphone (incomplet, collage, changement de pays) > situation > A (« Martin », Camille Martin, offre, Tout est prêt), C (« Vous compléterez plus tard », version gratuite, Tout est prêt neutre), D (comparatif compact, paiement Modal Stack, croix, Échap, Annuler, Google Pay, paiement confirmé) ; connexion depuis la Découverte, retour, mot de passe oublié, e-mail envoyé, nouveau mot de passe (break-ui). Sombre puis clair. Web : centrage mesuré sur `connexion` et `inscription`, dock déplié et replié ; tablette simulée par une iframe de 900 px (comparatif et paiement). Aucun fichier du proto ni du DS modifié.

Limites : `impeccable detect` lancé en regex sur `natif/`, `_components/` et les barres (21 fichiers, aucune alerte, règles de contraste non exécutées) ; le scan de l'URL n'a rien rendu en 80 s (page derrière la connexion Google), non conclu. Critique en mode dégradé (un seul contexte). « Réduire les animations » vérifié dans le code seulement (pas d'émulation dans Chrome). Gestes tactiles non synthétisés : balayage et appui long jugés sur le code.

### 8.1 Notes
**Verdict : conforme avec réserves** · Impeccable audit **17/20** (Bon, inchangé) · critique **30/40** (inchangé) · 0 P0 · 1 P1 · 7 P2 · 11 P3.

| # | Dimension (audit) | Note | Constat |
|---|---|---|---|
| 1 | Accessibilité | 3 | Stories mises en pause (focus de la zone, appui long, arrière-plan), sans avance avec « réduire les animations », annonce seulement au geste. Restent : focus perdu sur `body` après la confirmation du paiement, retour de l'app à 32 × 32 px, pas de pause durable pour le lecteur d'écran |
| 2 | Performance | 3 | Barres de l'appareil mesurées à chaque image tant qu'une animation tourne : sur la Découverte, le picto qui flotte en boucle les fait mesurer en continu (environ 0,8 ms par image, style injecté puis retiré) |
| 3 | Theming | 4 | Teinte des barres juste dans les deux thèmes, voiles composés (sombre sous feuille : rgb(6 6 8) pour un fond rgb(16 17 21) sous un voile à 60 %, attendu) ; Tout est prêt rose en haut ; Pro du comparatif en `highlight-text`. Détail : logo PayPal marine presque invisible en sombre (DS) |
| 4 | Responsive | 3 | Modal Stack sous la barre d'état réglé (surcouche à 12 px du haut de l'écran, la barre est hors de l'iframe). Restent les cibles de 32 px (retour, « Passer ») et un cadre de 388 px au lieu de 390 |
| 5 | Intégrité | 4 | Écrans sur StepTemplate, AuthTemplate et OfferTemplate via un adaptateur court ; StoryProgress du DS ; plus d'écran e-mail ni de référence morte vers lui ; seul `NatifFin` reste local (pas de template Success) |

| # | Heuristique (critique) | Note | Évolution |
|---|---|---|---|
| 1 | Visibilité de l'état | 3 | Barres de stories lisibles ; la célébration dit clairement la fin |
| 2 | Correspondance avec le réel | 3 | « Créer un compte » façon Revolut, attendu sur mobile ; « Tout est prêt » neutre pour B et C (R1 réglé) |
| 3 | Contrôle et liberté | 3 | Retour selon le parcours, mais faux depuis la connexion ouverte par la Découverte (P1-1) ; quitter le paiement confirmé |
| 4 | Cohérence et standards | 3 | Templates partout ; « Annuler » de la confirmation ambigu face au paiement (P2-6) |
| 5 | Prévention des erreurs | 3 | « Numéro incomplet » au blur ; mais un numéro collé au format +33 est faussé et accepté (P2-1) |
| 6 | Reconnaissance plutôt que rappel | 3 | Inchangé |
| 7 | Flexibilité et efficacité | 3 | Google et Apple en un geste dès « Créer un compte » |
| 8 | Esthétique et sobriété | 4 | Découverte en stories avec titre de marque, Tout est prêt en célébration : nettement plus abouti (3 avant) |
| 9 | Récupération des erreurs | 3 | Erreur du téléphone qui reste après un changement de pays, erreur de confirmation du mot de passe qui reste une fois corrigée (4 avant) |
| 10 | Aide et documentation | 2 | Liens CGU, FAQ, support en `href="#"` (M10) ; mention CGU absente de l'app (P2-4) |
| **Total** | | **30/40** | |

### 8.2 Conformité aux changements du brief
| # | Changement | Vérification | Statut |
|---|---|---|---|
| 1 | Barres hors de l'iframe, teinte composée, mesurée image par image | `barres-appareil.tsx:23-56, 93-110` ; mesures relevées pendant l'arrivée sur Tout est prêt (sombre puis rose en moins de 450 ms), feuille « Vous compléterez plus tard », Modal Stack du comparatif en clair (gris du voile) et du paiement en sombre | ✅ (coût : P3-7) |
| 2 | Templates du DS via `ecran.tsx`, `retourApp`, titres en props | `ecran.tsx:83-153`, `natif.ts:75-92` ; retours joués de Créer un compte à Situation | ⚠️ P1-1 (connexion) |
| 3 | Découverte en stories | 5 s par écran mesuré, arrêt au 3e ; pause focus, appui long, arrière-plan dans le code (`decouverte/page.tsx:50-60, 114-131`) ; `StoryProgress` sans `onComplete` ni animation avec « réduire les animations » (`story-progress.tsx:45-46`, `tokens.css:554`) ; Playfair Black italique ; deux boutons empilés de 52 px | ⚠️ P2-5 (pause) |
| 4 | Créer un compte façon Revolut, écran e-mail supprimé | Parcours accueil > mot de passe > code > profil joué ; erreurs 3.1 sous le champ, `aria-invalid` et `aria-describedby` posés ; « Changer d'adresse e-mail » du code revient à l'accueil avec l'adresse | ✅ (P2-4 : mention CGU) |
| 5 | Tout est prêt en célébration | Billy en pop 500 ms, pictos 700 ms décalés de 60 ms, texte et Continuer à 700 ms ; plus de `role="status"` autour du bouton (R2 réglé) ; texte A et B/C justes | ✅ |
| 6 | Paiement : Modal Stack mobile, Dialog md sous 1024 px, confirmation adaptative | App : Modal Stack sans bandeau ; 900 px : Dialog de 440 px, confirmation centrée ; 388 px : feuille du bas ; Échap ouvre la confirmation puis la referme seule | ⚠️ P2-2, P2-6 |
| 7 | Comparatif compact sous 1024 px, prix de Pro en couleur | App et 900 px : en-tête nom et prix, Pro en `highlight-text` (nom et prix), trois « Choisir … puis … », pas de débordement | ✅ |
| 8 | « Numéro incomplet » au blur ou à l'envoi ; « Les mots de passe ne correspondent pas » | Les deux messages s'affichent au bon moment | ⚠️ P2-1, P3-1, P3-2, P3-3 |
| 9 | Web : racine à la hauteur de la zone du shell | `connexion` : 136 px au-dessus et au-dessous du bloc dock déplié (zone de 822 px), 176 et 176 dock replié ; `inscription` : 130 et 131 ; aucun défilement | ✅ (point 8 de la review réglé sur le web) |

Contrat : les décisions des 21 et 22/10 ne sont pas au tableau. D16 dit encore « découverte sans avance automatique » alors que l'avance de 5 s est le choix de Romain du 22/10 ; M3 (« seule l'aide 8 caractères minimum ») et M15 (« synchronisation de 3 s ») contredisent `_lib/mocks.ts:39, 51` ; M17 (quitter le paiement) n'existe que dans le code ; le paragraphe « App native » de la section 8 cite encore l'écran e-mail et l'Accueil illustré. Voir P2-7.

### 8.3 Statut des points de la section 7
| Point | Statut |
|---|---|
| R1 (texte de Tout est prêt) | Réglé : « Votre compte est créé. Créez votre première facture quand vous voulez. » (`natif/pret/page.tsx:30`) |
| R2 (`role="status"` autour de Continuer) | Réglé : `NatifFin` sans région vivante |
| R3 (flèches de 32 px) | Sans objet : flèches retirées, zones de tap sur toute la largeur (388 × 559 px) |
| R6 (clavier sur toute la région) | Réglé : la région ne contient plus de bouton |
| Modal Stack sous la barre d'état simulée | Réglé par les barres hors de l'iframe |
| Point 8 (dock sur le bas des écrans web) | Réglé sur le web (bande de 80 px réservée) ; reste un cas en vue App, P3-6 |
| R4, R5, R7, R8, point 25 | Non revérifiés (hors du périmètre de ce brief) |

### 8.4 Points à corriger
| # | Priorité | Où | Problème | Correction proposée |
|---|---|---|---|---|
| P1-1 | P1 | `_lib/natif.ts:86` | La Découverte mène directement à « Se connecter » (`natif/decouverte/page.tsx:164`) mais le retour de la connexion va toujours vers « Créer un compte » (joué : Découverte > Se connecter > retour = `natif/accueil`). Le premier retour du parcours de connexion tombe sur un formulaire d'inscription que l'utilisateur n'a jamais vu, contre D16 (retour selon le parcours) | Retenir l'origine (par exemple `parcours.origineConnexion` posé par les deux boutons) et revenir à la Découverte quand on en vient |
| P2-1 | P2 | `_components/telephone-app.tsx:55`, `natif/telephone/page.tsx:20` | Collage de « +33 6 12 34 56 78 » : les chiffres sont gardés tels quels puis tronqués, le champ affiche « 33 61 23 45 67 », 10 chiffres, accepté sans erreur : un faux numéro part en silence. « 6 12 34 56 78 » (format sans le 0) est refusé comme incomplet | Retirer l'indicatif collé (+33, 0033) et accepter 9 chiffres sans le 0 initial en France |
| P2-2 | P2 | `_components/paiement.tsx:49-71, 114` (et DS, audit 30) | Après « Annuler » ou Échap sur « Quitter le paiement ? », le focus tombe sur `body` alors que la Modal Stack reste ouverte (vérifié au clic réel et au clavier) : un utilisateur clavier ou lecteur d'écran est perdu au milieu du paiement | Rendre le focus au bouton qui a ouvert la confirmation (croix) ou au titre « Paiement » ; à régler dans le DS pour toute surcouche ouverte par-dessus une autre |
| P2-3 | P2 | `src/components/ui/templates/template-layout.tsx:67, 77` (DS), visible sur tous les écrans de l'app | Bouton retour de l'en-tête en `IconButton size="sm"` : 32 × 32 px dans l'app, sous les 44 pt (HIG, WCAG 2.5.8) ; « Passer » aussi en `sm` (`natif/telephone/page.tsx:33`, `natif/decouverte/page.tsx:108`). Les autres actions font 52 px (D12) | Taille `md` dans la plateforme app, ou zone de toucher élargie à 44 pt ; voir audit 29 |
| P2-4 | P2 | `natif/accueil/page.tsx:43-76` | « Créer un compte » crée le compte (e-mail, Google, Apple) sans la mention des specs 3.1 « En vous inscrivant vous acceptez les conditions générales d’utilisation. » présente sur le web (`inscription/page.tsx:73`). Absente aussi de l'ancien écran : pas une régression, mais un écart légal que le nouvel écran rend plus visible | Ajouter la mention sous les boutons sociaux, lien en `href="#"` (M10) ; à confirmer avec le PM si la maquette app l'omet |
| P2-5 | P2 | `natif/decouverte/page.tsx:50-54, 114-121` | Avance automatique : la pause ne tient qu'au focus de la zone et pendant l'appui. Le focus sur « Passer », « Créer un compte » ou « Se connecter » ne met pas en pause ; aucun contrôle de pause durable (WCAG 2.2.2, le défilement dure 10 s) ; un lecteur d'écran voit le titre `h1` changer sous lui sans annonce | Mettre en pause dès que le focus entre dans l'écran (conteneur racine) ou dès qu'un lecteur d'écran lit la zone, et arrêter l'avance au premier geste ; au minimum, pause sur le focus de tout l'écran |
| P2-6 | P2 | `_components/paiement.tsx:53-69` | Confirmation « Quitter le paiement ? » : l'action principale (pleine, en premier sur mobile) est « Quitter le paiement », et l'autre s'appelle « Annuler », qui peut se lire « annuler le paiement ». La sortie, action à éviter ici, prend le poids visuel | « Continuer le paiement » en principal, « Quitter » en secondaire ; textes à valider (M17) |
| P2-7 | P2 | `contrat.md` § 3, § 7, § 8 | Décisions du 21 et 22/10 absentes du tableau (stories de 5 s, Créer un compte façon Revolut, écran e-mail supprimé, célébration, paiement et comparatif sous 1024 px, barres hors de l'iframe, centrage web) ; D16 contredite par l'avance automatique ; M3 et M15 périmés, M17 absent | Ajouter D17 et suivantes, mettre à jour M3, M15, M17 et le paragraphe « App native » |
| P3-1 | P3 | `natif/telephone/page.tsx:20, 56` | Erreur « Numéro incomplet » affichée en France puis changement de pays (Belgique) : l'erreur reste, alors que la règle ne s'applique qu'à la France et que « Continuer » passe | Recalculer `setErreur(incomplet())` au changement de pays, ou effacer l'erreur |
| P3-2 | P3 | `natif/telephone/page.tsx:61` | Le blur se déclenche aussi en touchant l'indicatif ou « Passer » : « Numéro incomplet » clignote avant l'ouverture de la liste ou le départ | Ignorer le blur quand le focus part vers l'indicatif ou vers « Passer » (`relatedTarget`) |
| P3-3 | P3 | `natif/nouveau-mot-de-passe/page.tsx:51-54`, `nouveau-mot-de-passe/page.tsx:40-43` | Mots de passe différents, puis correction du premier champ pour qu'il égale la confirmation : « Les mots de passe ne correspondent pas » reste affiché (vérifié) | Effacer aussi `differents` quand le premier champ change |
| P3-4 | P3 | `_components/telephone-app.tsx:50` | Placeholder « 06 01 02 03 04 » et groupage par deux quel que soit le pays (Belgique : « 06 12 3 ») | Placeholder et groupage par pays, ou sans placeholder hors France (M5) |
| P3-5 | P3 | `_proto/shell.tsx:134` | Cadre `w-97.5` bordure comprise : l'écran fait 388 px, pas 390 (contrat § 4) | `w-[calc(390px+2px)]` ou bordure en `outline` |
| P3-6 | P3 | `_proto/shell.tsx:133` | Vue App sur une fenêtre de moins de 980 px de haut : au premier affichage, le dock couvre la barre d'accueil et le bas de « Se connecter » ; il faut défiler | Réduire l'appareil à la hauteur disponible, ou bande réservée comme sur le web |
| P3-7 | P3 | `_proto/barres-appareil.tsx:39-43, 103` | `getAnimations()` compte l'animation infinie `ob-flotte` (`natif/decouverte/page.tsx:141`) : mesure à chaque image tant que la Découverte est affichée, avec une feuille de style ajoutée puis retirée deux fois par image (recalcul de style complet) | Ignorer les animations `infinite` dans le test, ou ne mesurer en continu que les animations des surcouches |
| P3-8 | P3 | `_proto/barres-appareil.tsx:29, 55` | Couleurs en dur (`#ffffff`, `#1c2943`) pour le texte des barres. Chrome du proto, mais le marine est une copie de `foreground` | Lire `--color-foreground` et `--color-background` du document du cadre |
| P3-9 | P3 | `natif/decouverte/page.tsx:135` | Taps rapides : chaque changement remonte le bloc et relance `ob-glisse` depuis l'opacité 0, le texte clignote à chaque tap. Acceptable pour des stories, mais une coupe franche au tap et le glissement réservé au balayage seraient plus justes | Glissement au balayage seulement, changement direct au tap |
| P3-10 | P3 | `natif/paye`, retour du navigateur | Après Google Pay, le retour du navigateur ramène aux formules avec le paiement encore ouvert (écran gardé en mémoire par le routeur) : on peut payer deux fois | Sans conséquence dans l'app (pas de retour sur Paiement confirmé) ; remplacer l'entrée d'historique (`router.replace`) pour la démo web |
| P3-11 | P3 | `_lib/mocks.ts:36` | Commentaire « M1 à M12 » alors que la liste va jusqu'à M17 | Mettre à jour |

### 8.5 `break-ui`
- **Créer un compte** : vide > « Cette adresse e-mail n’est pas valide » ; « deja@abby.fr » > message 3.1, focus rendu au champ ; e-mail de 82 caractères : le champ défile, pas de débordement (388 px). Broken : rien. Fragile : P2-4.
- **Téléphone** : Broken : P2-1 (collage +33). Ugly : P3-2, P3-4. Fragile : P3-1.
- **Nouveau mot de passe** : vide, court, différents, court et identiques : bons messages, `aria-invalid` posé ; Fragile : P3-3. Rien de cassé.

### 8.6 `review-animations`
| Avant | Après | Pourquoi |
|---|---|---|
| `ob-glisse` relancé à chaque tap (`decouverte/page.tsx:135`) | Coupe au tap, glissement au balayage | Un tap répété est un geste fréquent : la remontée depuis 0 fait clignoter le texte (P3-9) |
| Mesure des barres à chaque image tant qu'une animation tourne, boucle infinie comprise (`barres-appareil.tsx:103`) | Exclure les animations `infinite` | Recalcul de style complet par image pour une teinte qui ne change pas (P3-7) |

Approuvé : StoryProgress en `scale` (GPU) et `linear`, juste pour une durée qui s'écoule ; aucune avance ni remplissage avec « réduire les animations » ; Tout est prêt (700 ms, décalage de 60 ms, départ à 0,4 et non 0, `--ease-out` du DS) au-delà des 300 ms mais justifié par un écran vu une fois ; fondu seul avec « réduire les animations », pictos déjà à leur place (`mouvement.css:62-64, 80-90`) ; surcouches : voile au niveau `z-modal`, l'ordre du DOM empile, la confirmation recouvre le paiement ; barres qui suivent le voile et la feuille sans saut (mesures image par image).
**Verdict : Approve**, avec les deux réserves P3 ci-dessus. Rien de bloquant : pas d'`ease-in`, pas de `scale(0)`, pas de propriété de mise en page animée.

### 8.7 Régressions
- **P1-1** est une régression de parcours introduite par le bouton « Se connecter » de la Découverte (7c6f9cd) : la table de `retourApp` n'a pas suivi.
- Aucune autre régression sur les parcours A, C, D et la connexion, rejoués en sombre et en clair. B partage la fin de C.

### 8.8 Audit DS : nouveaux points (ajoutés à `audit-ds.md`, décision à prendre)
| # | Type | Élément | Constat | Proposition |
|---|---|---|---|---|
| 29 | Composant modifié | Retour de l'en-tête app des templates (`template-layout.tsx:67, 77`) et `Button` ghost `sm` en en-tête | 32 × 32 px dans l'app, sous les 44 pt | Taille `md` (ou cible de 44 pt) quand `platform="app"` |
| 30 | Incohérence | Surcouche ouverte par-dessus une autre (Dialog dans Modal Stack) | À la fermeture de la seconde, le focus tombe sur `body` au lieu de revenir dans la première | Rendre le focus à l'élément qui l'a ouverte, ou au contenu de la surcouche du dessous (`onCloseAutoFocus`) |
| 31 | Incohérence | Logo PayPal du `PaymentForm` en sombre | Marque marine presque invisible sur le fond sombre (même cas que Google Play, réglé dans be8b119) | Version claire du logo en sombre |
| 32 | Composant modifié | `StoryProgress` | Pause gérée par l'écran, aucun contrôle de pause proposé ; chaque usage refera la règle WCAG 2.2.2 | Documenter la règle de pause dans la page du composant, ou un contrôle de pause optionnel |
| 27 (complément) | | `InputPhone` en Modal Stack (app) | Le collage au format international est faussé (P2-1) : même règle à prévoir dans `InputPhone` du DS | À reprendre avec le point 27 |
