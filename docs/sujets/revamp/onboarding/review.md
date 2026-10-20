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
