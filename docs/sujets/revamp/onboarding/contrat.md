# Contrat · Onboarding (proto code)

Chantier : revamp
Statut : ✋ validé le 2026-10-19 (Q1 à Q5 acceptées telles que proposées). J1, J2, J3 et app native livrés en proto ; phase 3 (review du 2026-10-20) puis rectification en cours.
Sources lues : `specs.md` (specs écrites de Romain, 2026-10-19, font foi pour les parcours et les textes) ; Linear D-11757, D-11758 ; `PRODUCT.md`, `AGENTS.md`, `TRAVAUX.md`, API des composants `src/components/ui/`.
Référence visuelle : maquette Figma « Redesign » (fileKey HLDhEsSLxFiikdBqubOA5Z), pages Onboarding · Web (24:886) et Onboarding · App (143:2964) (D7, remplace D3).

## 1. Besoin
Construire l'onboarding web d'Abby en proto jouable, dans l'environnement du DS, avec les seuls composants du DS. Il crée le compte, comprend où en est l'utilisateur avec son entreprise, puis l'amène dans l'app par un parcours adapté (A trouvée, B non trouvée, C en immatriculation, D création). Le proto sert aussi de support au cadrage avec le PM (D-11757) : il rend visibles les règles encore non définies.

## 2. Ce que disent les specs
- **4 blocs** : Connexion (2.1 à 2.4), tronc commun d'inscription (3.1 à 3.4), entreprise existante (4.1 à 4.4), Offre Business (5), création d'entreprise (6.1 à 6.4).
- **Principes** : un écran = une question ; retour arrière sans perte de saisie ; jamais bloqué ; erreurs qui disent quoi faire ; ordinateur et mobile.
- **Textes figés**, copiés tels quels (apostrophes `’`).
- **Non défini = service mocké et signalé**, jamais inventé (liste en 3).
- **Différences web / mobile écrites** : espace de réassurance de 3.1 absent sur mobile ; formules empilées sur mobile ; comparatif lu formule par formule sur mobile.

## 3. Contraintes
| Type | Contrainte | Source | Impact design |
|---|---|---|---|
| Interne | Composants `ui/` et tokens uniquement | `AGENTS.md` | Écart = composant local au proto, noté dans `audit-ds.md` |
| Interne | Les protos importent le DS, jamais l'inverse | Harness | Code du proto dans `src/app/(protos)/revamp/onboarding/` |
| Interne | Textes figés vs règle « jamais de tiret cadratin » | Specs vs harness | Arbitrage demandé (Q1) |
| Interne | Plusieurs sessions dans le repo | `TRAVAUX.md` | Signaler `(protos)` et le lien d'en-tête à la coordination |
| Complexité dev | Retour arrière sans perte de saisie sur tout le parcours | Specs, principes | Un état de parcours unique, partagé par les écrans (pas un état par page) |
| Complexité dev | Vérification OTP sans bouton, compte à rebours de 30 s | Specs 3.2 | `InputOtp` fournit `onComplete` et l'état d'erreur |
| Complexité dev | Recherche pendant la saisie | Specs 4.1 | Délai avant recherche non défini : mock avec un délai court, signalé |

**Services mockés, à signaler à la tech et au PM** (specs section 7) :
| # | Point non défini | Comportement du mock dans le proto |
|---|---|---|
| M1 | Inscription Google : saute l'OTP ? pré-remplit Nom et Prénom ? | Google et Apple sautent e-mail, mot de passe et code (D11) et reprennent à « Faisons connaissance » ; rien de pré-rempli. Précédent y ramène à l'inscription |
| M2 | Identifiants incorrects | Aucun message inventé : la connexion réussit toujours |
| M3 | Nouveau mot de passe : règles, erreurs, lien expiré | « 8 caractères minimum » et « Les mots de passe ne correspondent pas » (texte validé par Romain le 21/10) vérifiés à l’envoi ; lien expiré non géré |
| M4 | OTP : validité, nombre d'essais | Codes de démo (Q4) |
| M5 | Téléphone : validation par pays | Aucune validation, champ facultatif |
| M6 | Recherche : source, délai, nombre, « déjà sur Abby » | Jeu de données fictif, mots déclencheurs (Q4) |
| M7 | Activation de l'essai, page d'arrivée | Écran de fin du proto « Fin du proto : l’utilisateur arrive dans l’app » (template Success) : récapitulatif de ce que le parcours a recueilli et « Recommencer le parcours » ; hors specs, marqué comme tel |
| M8 | Paiement : prestataire, erreurs, code promo invalide | Tout paiement réussit ; un code de démo s'applique, les autres ne font rien |
| M9 | Reprise du parcours | Saisie gardée tant que l'onglet reste ouvert (sessionStorage) ; « Réinitialiser » du dock repart de zéro |
| M10 | Liens CGU, FAQ, support | `href="#"`, signalés |
| M11 | Chargement, tracking | Chargement simulé sur recherche, OTP, paiement : spinner seul, sans texte ; pas de tracking |
| M12 | Notes des stores | Notes de la maquette (Google 4,9, Trustpilot 4,5, App Store 4,7, Google Play 4,7), mêmes valeurs web et app, à confirmer |
| M13 | Renvoi du lien de mot de passe (2.3) | Attente de 30 s comme le code, alerte « Nouveau lien envoyé » : délai et texte non définis |
| M14 | Mot de passe oublié, adresse non valide (2.2) | Message de 3.1 repris : « Cette adresse e-mail n’est pas valide » |
| M15 | App, « Tout est prêt » | Plus de synchronisation simulée : célébration (Billy, pictos), puis titre et « Continuer » ; sans entreprise retrouvée (B, C), texte qui ne promet pas une entreprise configurée (texte validé, D23) |
| M16 | Recherche indisponible | « Réessayer » relance la recherche : bouton ajouté, absent des specs (validé, D23) |
| M17 | Quitter le paiement | Confirmation « Quitter le paiement ? » : « Continuer le paiement » en principal, « Quitter le paiement » en secondaire ; textes non définis, à valider (validés, D23) |

## 4. Solution idéale
- **Un état de parcours** (e-mail, mot de passe, nom, prénom, téléphone, situation, entreprise, formule) gardé tout le long : Précédent et « Changer d'adresse e-mail » retrouvent la saisie.
- **Une URL par écran** (`/revamp/onboarding/inscription`, `/verification`...) : on partage un écran précis, le retour du navigateur fonctionne.
- **Un gabarit d'écran** pour tout le parcours : logo, contenu sur une colonne étroite, actions en bas. Sur ordinateur, panneau de droite pour la réassurance (3.1) ; sur mobile, une colonne pleine largeur.
- **Surcouches selon la plateforme** (Q3) : confirmations bloquantes en Dialog sur ordinateur, en Sheet par le bas sur mobile ; comparatif et paiement en Sheet à droite sur ordinateur, en Modal Stack sur mobile.
- **Barre de proto** discrète, hors de l'écran : bascule Web / Mobile (le mobile dans un cadre de 390 px en iframe, pour les vrais points de rupture), saut direct à un écran, réinitialisation du parcours, panneau « scénarios de démo » qui rappelle les codes et mots déclencheurs.

## 5. Mini audit (specs vs DS)
| Besoin | Composant du DS | État | Jalon |
|---|---|---|---|
| Corps des écrans Auth (Google, OU, champs, lien, bascule, mention) | `AuthForm`, `SocialButton`, `Field`, `Input` | Existe | J1 |
| Titre et sous-titre d'étape | `PageHeader` | Existe | J1 |
| Code à 6 chiffres sans bouton, erreur | `InputOtp` (`onComplete`, `invalid`) | Existe | J1 |
| « Nouveau code envoyé » | `Alert` (succès) | Existe | J1 |
| Téléphone avec indicatif | `InputPhone` | Existe | J1 |
| Trois choix qui avancent au clic | `Item` en navigation + `DecorativeIcon` | Existe | J1 |
| Précédent / Continuer | `ActionBar`, `Button` | Existe | J1 |
| Champ de recherche avec effacement et suggestion | `Input` + `IconButton` + `Badge` ou `Button` | Assemblage local | J1 |
| Liste de résultats d'entreprise | `Item` + `Badge` (forme juridique) | Existe | J1 |
| Aucun résultat, service indisponible | `Empty` | Existe | J1 |
| Confirmations bloquantes (4.2, 4.4) | `Dialog`, `Sheet` | Existe | J1 |
| Offre Business (14, blocs, avantages, témoignage) | `Card`, `Testimonial`, `Button` | Gabarit Offer local | J1 ou J2 |
| Réassurance de 3.1 (facturation électronique, notes des stores) | `Card`, `StoreBadge`, `Testimonial` | Composition locale | J2 |
| Étapes du processus de création | `ProcessSteps` | Existe | J2 |
| Trois formules, mise en avant | `PlanCard` | Existe | J2 |
| Comparatif en tableau (web) et formule par formule (mobile) | aucun | **N'existe pas** : local, puis audit DS | J2 |
| Paiement (Google Pay, PayPal, carte, code promo) | `PaymentForm` | Existe | J2 |
| Paiement confirmé | `Mascotte` + `PageHeader` + `Button` | Gabarit Success local | J2 |
| Gabarits Auth, Step, Offer, Paywall, Success | Groupe Templates vide | **N'existe pas** : local, puis audit DS | J1 à J2 |
| Barre de proto, bascule Web / Mobile | `PhoneFrame` (doc) proche, pas réutilisable tel quel | Outil local au proto | J1 |

## 6. Directions envisagées
Après trois séries de variantes, décision de Romain (2026-10-19) : reproduire la maquette Figma « Redesign » (page Onboarding · Web). Plus de sélecteur de variantes : une seule version.
- Gabarit Auth / Web (3.1 à 3.4) : colonne de 400 px à gauche, illustration sur fond canvas à droite (collages reproduits depuis le Figma, mis à l'échelle par `_illustrations/cadre.tsx`).
- Gabarit Étape (recherche) : colonne de 560 px ; résultats avec forme juridique, adresse, activité, SIRET.
- Offre Business : titre sur deux lignes (la seconde en typo de marque), actions à droite, trois colonnes ; empilé sur mobile avec actions collées en bas.
- Textes : ceux des specs (D4) quand ils diffèrent du Figma, et « · » à la place des tirets cadratins (D6).
- Mouvement : entrée du contenu et des pièces des illustrations (montée de 8 px, 300 ms, décalage de 60 ms).

## 7. Décisions
| # | Décision | Raison | Décidé par |
|---|---|---|---|
| D1 | Cible B · code, proto dans le repo DS | Demande explicite | Romain |
| D2 | Chantier `revamp`, route `/revamp/onboarding` (fait) | Projet Linear Rebranding | Romain |
| D3 | ~~Pas de maquette Figma comme source~~ : remplacée par D7 le 2026-10-19 | Demande initiale, puis « reproduis le Figma » | Romain |
| D4 | Les specs écrites font foi pour parcours et textes | Demande explicite | Romain |
| D5 | Bascule Web / Mobile dans le proto | Demande du 2026-10-19 | Romain |
| D6 | « · » à la place des tirets cadratins dans les textes figés (Q1) | Règle du harness | Romain, 2026-10-19 |
| D7 | Reproduire la maquette Figma « Redesign » (web 24:886, app 143:2964) ; illustrations : exports WebP haute définition fournis par Romain | « En fait reproduis le Figma » | Romain, 2026-10-19 |
| D8 | Composants du DS seulement, rien à la main sauf les illustrations ; écran Auth en deux moitiés égales | Demande explicite | Romain, 2026-10-19 |
| D9 | Outils du proto dans un dock flottant repliable (touche H) : écrans groupés par parcours, trois vues Web, Web mobile et App (touche M), panneau Démo par écran, en clair | « Pas l'impression que ça fait partie du produit » | Romain, 2026-10-20 |
| D10 | Parcours de l'app native d'après Figma 143:2964, construit dans l'ordre : découverte et tronc commun, A, B, C, puis D, puis connexion | Demande explicite | Romain, 2026-10-20 |
| D11 | Google et Apple sautent e-mail, mot de passe et code, sur le web et dans l'app (M1) | Retour de Romain | Romain, 2026-10-20 |
| D12 | App : boutons de 52 px, « Passer » sur le téléphone, indicatif en Modal Stack, pictos du DS dans la découverte, formules en carrousel, paiement en Modal Stack plein écran | Retours de Romain | Romain, 2026-10-20 |
| D13 | Phrase « Vous ne trouvez pas votre entreprise ? » retirée, bouton à côté de « Précédent » | Retour de Romain | Romain, 2026-10-19 |
| D14 | Barre d'état de l'app à la couleur du haut de chaque écran | Retour de Romain | Romain, 2026-10-20 |
| D15 | Thème sombre : logo en couleur foreground ; panneau d'illustration clair dans les deux thèmes (audit DS 13) | Retour de Romain | Romain, 2026-10-19 |
| D16 | Corrections de la review du 2026-10-20 (P1 à P3) : retour de l'app selon le parcours, découverte sans avance automatique (remplacé par D17), « Tout est prêt » neutre sans entreprise, « Réessayer », paiement en Modal Stack en web mobile, alignement des titres repris du Figma (centré sur inscription et connexion, à gauche ailleurs) | « On corrige tout » | Romain, 2026-10-20 |
| D17 | Découverte de l'app en stories : avance seule de 5 s par écran (Story Progress du DS), arrêt au dernier, pause sur appui long, focus et arrière-plan ; titre de marque en Playfair Black ; « Créer un compte » puis « Se connecter » empilés | Choix de Romain | Romain, 2026-10-21 et 22 |
| D18 | App : « Créer un compte » façon Revolut (e-mail et Continuer, « ou », Google, Apple, CGU, lien de connexion) remplace l'Accueil illustré et l'écran e-mail séparé ; pas de notes des stores | Choix de Romain | Romain, 2026-10-22 |
| D19 | App, Tout est prêt en célébration : Billy fier en pop, pictos qui jaillissent, puis titre et Continuer | Choix de Romain | Romain, 2026-10-21 |
| D20 | Sous 1024 px : paiement réduit au Payment Form (Dialog md en web, Modal Stack sans bandeau sur mobile), comparatif en lecture compacte ; prix de Pro à la couleur de son libellé | Choix de Romain | Romain, 2026-10-21 |
| D21 | Proto : écrans sur les templates Auth, Step et Offer du DS ; barres d'état et d'accueil hors de l'écran, à la couleur du bord ; formulaire Auth web centré verticalement | Choix de Romain et QA | Romain, 2026-10-21 et 22 |
| D22 | Accents des titres de marque en Playfair Black (900) : Découverte, Offre, Formules | Choix de Romain | Romain, 2026-10-22 |
| D23 | Textes hors specs validés : « Tout est prêt » sans entreprise (« Votre compte est créé. Créez votre première facture quand vous voulez. »), bouton « Réessayer » de la recherche indisponible, sous-titre de « Créer un compte » (« Commencez avec votre adresse e-mail, ou en un clic avec Google ou Apple. »), confirmation de sortie du paiement (« Continuer le paiement » / « Quitter le paiement ») | Validation de Romain | Romain, 2026-10-22 |
| D24 | Template Success dans le DS, pour « c'est payé » (web et app) et « Tout est prêt » (app) ; confié à la coordination | Demande de Romain | Romain, 2026-10-22 |
| D25 | App · Découverte : la story repart du premier écran après le dernier ; plus de « Passer » en haut (« Créer un compte » et « Se connecter » sont sur chaque écran, avancer passe par tap, balayage ou flèches) | Retours de Romain, comparaison A / B | Romain, 2026-10-22 |
| D26 | Offre Business (web, ordinateur) : Billy au pied de la carte « Et après ? », qui s'étirait vide ; témoignage signé « Thomas Girard, graphiste » (citation d'exemple, nom accordé à la photo, specs 5 à mettre à jour) | Retours de Romain, comparaison A / B / C | Romain, 2026-10-23 |
| D27 | « Faisons connaissance » (web et app) : prénom avant nom, contre nom puis prénom dans les specs 3.3 et le Figma | Retour de Romain | Romain, 2026-10-23 |
| D28 | Inscription et connexion restent telles quelles (même formulaire). Question ouverte : les distinguer en mobile, où seuls le titre et le bouton changent. Pistes étudiées le 23/10 sans être retenues : compte reconnu (« Bon retour »), liens croisés sur l'adresse, une seule porte (adresse d'abord, à porter à la tech), inscription qui vend en mobile, inscription en étapes. À reprendre plus tard | Comparaisons de Romain | Romain, 2026-10-23 |

## 8. Périmètre par jalon
Proposé, à confirmer (Q2) :
- **J1** : barre de proto (Web / Mobile), tronc commun 3.1 à 3.4, parcours A et B (4.1 à 4.4), parcours C, Offre Business 5.
- **J2 (fait le 2026-10-20)** : parcours D (6.1 à 6.4) d'après le Figma ; réassurance de 3.1 faite en J1. Écart assumé : sur mobile, le comparatif suit le Figma (tableau compact, une colonne par formule) et non les specs (« formule par formule »).
- **J3 (fait le 2026-10-20)** : Connexion web (2.1 à 2.4), d'après Figma 218:40806 : gabarit Auth sans illustration, colonne de 400 px centrée. Œil sur les champs mot de passe. « Changer d'adresse e-mail » (2.3) repris des specs et du responsive, absent du desktop.
- **App native (fait le 2026-10-20)** : parcours de la maquette « Onboarding · App » (143:2964) dans la vue App du proto : découverte (3 écrans), accueil, e-mail, mot de passe, code, nom et prénom, téléphone, situation, recherche, offre, « Tout est prêt », formules et paiement confirmé, connexion (4 écrans). Textes propres à l'app repris de la maquette (absents des specs). Règle du téléphone de la maquette : 10 chiffres en France. Retours de Romain (2026-10-20) : illustrations (pictos du DS) dans la découverte, boutons de 52 px dans l'app, « Passer » sur le téléphone, indicatif en Modal Stack, Google et Apple sautent e-mail, mot de passe et code (web aussi), formules et paiement conçus pour l'app (carrousel de formules, paiement en Modal Stack plein écran : écrans absents de la maquette).
- **App native, mise à jour du 2026-10-22** : la découverte est en stories (D17) ; « Créer un compte » remplace l'Accueil illustré et l'écran e-mail (D18), parcours : découverte, créer un compte, mot de passe, code, nom et prénom, téléphone, situation ; Tout est prêt en célébration (D19).
- Hors périmètre : vraies API, intérieur de l'app.

## 9. Critères d'acceptation
- [ ] CA1 : chaque texte affiché est celui de `specs.md`, au caractère près (sauf arbitrage Q1).
- [x] CA2 : chaque parcours (A, B, C, D) se joue de bout en bout, sans URL tapée à la main.
- [x] CA3 : Précédent et « Changer d'adresse e-mail » ne perdent aucune saisie.
- [x] CA4 : chaque erreur des specs est atteignable dans le proto (via les scénarios de démo) et s'affiche sous le champ concerné.
- [x] CA5 : l'OTP se vérifie à la 6e saisie ; le renvoi affiche « Renvoyer dans {n} s » pendant 30 s.
- [ ] CA6 : la bascule Web / Mobile garde l'écran et la saisie ; les différences web / mobile des specs sont respectées.
- [ ] CA7 : uniquement des composants `ui/` et des tokens ; chaque écart est dans `audit-ds.md`.
- [ ] CA8 : clair et sombre, clavier (ordre, focus, Échap sur les surcouches), lecteur d'écran (titres, erreurs annoncées).
- [ ] CA9 : chaque point non défini est visible comme mock dans le panneau de démo, rien n'est inventé.

## 10. Challenge
Questions ouvertes (envoyées le 2026-10-19) :
- Q1 : tirets cadratins dans les textes figés.
- Q2 : quel est le « premier flow ».
- Q3 : surcouches par plateforme.
- Q4 : codes et mots déclencheurs de démo.
- Q5 : trois variantes de gabarit, ou une seule.

Grilling : fait sur besoin, standards web et mobile, faisabilité, accessibilité, cas limites, textes. Impeccable `critique` : après réponses.

## 11. Clôture (phase 4)

À remplir à la clôture du sujet. Décisions de rectification : voir D13 à D16 en section 7.
