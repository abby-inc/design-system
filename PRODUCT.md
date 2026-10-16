# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Micro-entrepreneurs et indépendants français qui gèrent leur activité seuls, souvent sans comptable, souvent depuis leur téléphone. Ce ne sont pas des spécialistes de la finance : les obligations administratives (URSSAF, TVA, déclarations) sont pour eux stressantes et opaques. Ils ouvrent Abby entre deux missions pour envoyer une facture, vérifier qu'un client a payé, savoir combien d'argent est vraiment à eux après impôts, ou régler une démarche. Réussir, pour eux : finir la tâche vite, avec confiance, et refermer l'app en sachant que rien ne leur échappe.

Audiences internes de ce repo : les PM, le CPO et les devs, qui consomment le DS et parcourent les protos.

## Product Purpose

Abby est l'app financière tout-en-un des indépendants français : compte pro, facturation et comptabilité au même endroit, au lieu d'assembler une banque, un outil de facturation et un comptable. Le produit existe en web et en mobile natif ; chaque sujet se conçoit sur les deux.

Chantiers en cours : compte pro (Swan), facturation électronique, et revamp complet des apps avec le nouveau branding.

Ce repo porte le design system en code de la nouvelle app, et les maquettes dynamiques (`src/app/(protos)/`) qui remplacent progressivement les maquettes Figma.

## Positioning

Une seule app remplace un compte pro, un logiciel de facturation et un comptable pour les indépendants français. Chaque écran doit montrer que ces trois mondes sont unifiés ici, et que l'app retire de la charge administrative au lieu d'ajouter un outil de plus.

## Operating Context

- Source du design system : la bibliothèque Figma « Design System / Rebranding ». Ses descriptions de composants (quand utiliser, ne pas utiliser, props, tokens, accessibilité) font foi. Le code la rejoint progressivement.
- Le besoin se définit avec les PM, puis se présente en maquette (Figma aujourd'hui, proto localhost ou Vercel demain).
- Doc d'entrée d'un sujet : ticket Linear, ou doc externe (doc API Swan pour le compte pro).

## Capabilities and Constraints

- Contraintes externes imposées : l'API Swan (compte pro) détermine les données, états et délais disponibles ; la réglementation française (URSSAF, facturation électronique) fixe des obligations non négociables.
- Le repo produit du web. Les cadres mobiles des protos simulent l'app native (Expo, iOS et Android) : sheets, navigation en pile, zones de pouce et clavier suivent les conventions natives, pas celles du web mobile.
- Interface entièrement en français.
- Tout passe par les tokens de `src/styles/tokens.css` et les rôles sémantiques ; aucune valeur en dur. Deux thèmes, clair et sombre, toujours vérifiés.
- Les protos importent les composants du DS, jamais l'inverse.
- État actuel de l'app mobile : la mise à l'échelle des polices est désactivée (`allowFontScaling={false}`) pour stabiliser l'affichage des données financières. Les tailles de texte se vérifient donc délibérément. Décision ouverte : ce choix pénalise les utilisateurs malvoyants et sera à réexaminer pendant le revamp.
- Données financières exactes et cohérentes : montants, statuts et dates ne tolèrent aucune ambiguïté.

## Brand Commitments

- Nom : Abby. Assets de marque livrés : logo, mascotte et pictos (Buzzman, 03/09/2026), dans `public/` et les composants `Logo`, `Mascotte`, `Picto`. Le logo n'est ni recoloré ni déformé.
- Personnalité : claire, efficace, qui rend capable. Voix directe et simple, jamais jargonneuse ni administrative ; elle explique l'argent et les obligations en termes compréhensibles. Ton professionnel et calme, digne d'un outil à qui on confie de l'argent réel.
- Rebranding : la marque devient plus chaleureuse (mascotte, couleur), mais l'interface ne devient pas ludique.
- Anti-références :
  - banque traditionnelle froide ou logiciel comptable : jargon intimidant, formulaires denses, ton bureaucratique ;
  - néobanque gadget : gamification, confettis, interface jouet qui sape la confiance ;
  - tableau de bord surchargé : graphiques denses, métriques héros façon SaaS qui noient un utilisateur seul ;
  - gabarits génériques générés par IA, qui effaceraient l'identité d'Abby.

## Evidence on Hand

- Assets de marque réels : logo, mascotte, pictos, drapeaux, logos de moyens de paiement et de réseaux sociaux (`public/assets`, `public/illustrations`).
- Aucun témoignage, chiffre client, avis ou logo de presse confirmé dans ce repo : ne pas en inventer. Le composant `Testimonial` du Figma attend du contenu réel fourni par l'équipe.

## Product Principles

- La clarté avant la densité : un utilisateur seul et non spécialiste comprend chaque écran d'un coup d'œil ; on montre les quelques chiffres et actions qui comptent maintenant.
- Faire disparaître l'administratif : réduire les étapes, les décisions et le jargon au lieu d'exposer la complexité de la conformité française.
- La confiance par la précision : c'est de l'argent réel ; les données financières sont exactes, lisibles et cohérentes.
- Rendre capable, sans intimider : parler simplement et rassurer, sans condescendance ni surcharge.
- Un seul système, un ressenti natif : un langage commun web et mobile, qui adopte sur mobile les comportements propres à iOS et Android.

## Accessibility & Inclusion

Cible WCAG 2.1 AA : texte courant à 4,5:1 minimum sur son fond dans les deux thèmes, cibles tactiles suffisantes, alternatives en mouvement réduit pour les animations et transitions.
