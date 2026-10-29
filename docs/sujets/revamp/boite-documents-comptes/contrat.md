# Contrat · Boîte de réception, documents et comptes

Chantier : revamp
Statut : ✋ validé le 2026-10-27. Phase 2 en cours.
Sources lues (résumés dans `sources/`) :
- Wireframes de Romain « Abby, wireframes nouvelle navigation » (artifact 9mxyaPSDLCmxt9FuzAmtA6), pages V1 (24 sept.), V2 et V3, et leurs notes pour Corentin : `sources/wireframes.md`.
- App actuelle (monorepo Abby, web v2 et mobile) et tickets Linear : `sources/existant-app.md`.
- Doc Swan (compte pro) : `sources/swan.md`.
- `PRODUCT.md`, `AGENTS.md`, contrat de l'accueil (`docs/sujets/revamp/accueil/contrat.md`, D9, D13, D14) et principe produit du 2026-10-23.

## 1. Besoin
Concevoir trois sections de la nouvelle navigation, web et mobile :
- **Boîte de réception** : là où Abby dépose ce qu'il a préparé et ce qui s'est passé, et où l'utilisateur valide.
- **Comptes** : là où passe toute la compta, transaction par transaction.
- **Documents** : ce qu'Abby tient à jour à partir des transactions et des factures.

Le principe produit veut que l'utilisateur n'ait plus à chercher ce qu'il doit déclarer. Ces trois sections sont la machinerie de cette promesse :
- les transactions alimentent les documents ;
- les écarts et les obligations arrivent dans la boîte ;
- l'accueil en montre le résumé.

Romain veut repartir de ses wireframes comme base de réflexion, sans qu'ils fassent foi (D2).

## 2. Ce que dit l'existant

### Wireframes (V3, la plus récente, et V2)
- **Navigation** : Accueil, Boîte de réception (pastille), Facturation, Comptes, Documents, Analyses, puis Paramètres. Les comptes ne sont pas dans la navigation globale : la page Comptes a sa propre colonne « Mes comptes ».
- **Boîte de réception V3** :
  - Contenu : une liste simple d'événements (facture refusée, transactions à confirmer, facture acceptée, justificatifs manquants), un détail à droite avec l'action.
  - Événement « facture refusée » : motif du client, puis « Corriger et renvoyer », « Créer un avoir » ou « Voir la facture ».
  - Événement « transactions à confirmer » : tableau des catégories proposées, cases à décocher, « Confirmer la sélection ».
  - La V2 ajoutait des onglets (Tout, À faire, Facturation, Activité), des groupes par date, un digest et un réglage de fréquence.
- **Comptes V3** : un compte à la fois, sans vue « tous les comptes ».
  - Onglets selon le type de compte :
    - compte pro (Swan) : Transactions, Virements, Cartes, RIB ;
    - banque connectée (Bridge) : Transactions, RIB ;
    - saisie manuelle : Transactions seulement, avec « Ajouter une transaction ».
  - Le compte pro a un bandeau « catégories proposées par Abby, à confirmer » et une colonne Justificatif (Joint, Manquant).
  - Première visite : « Ta compta part de tes transactions », avec trois cartes : Ouvrir un compte pro (recommandé), Connecter ma banque (Pro), Saisir à la main (gratuit, compte déjà prêt).
  - La V2 avait un panneau de détail d'une transaction (catégorie, TVA, justificatif, Ignorer ou Valider), absent de la V3.
- **Documents** :
  - V3 : une grille de cartes (Livre des recettes, Livre des achats, Déclaration de TVA, Attestation URSSAF, Récapitulatif annuel, Factures émises), filtrée par année.
  - Consultation : aperçu et actions (Télécharger en PDF, Exporter en CSV, Envoyer à mon comptable), avec le rappel « une ligne à corriger vient d'une transaction ».
  - La V2 avait des dossiers « Générés par Abby » et « Mes dossiers », et un bouton Importer.
- **Explorations** :
  - Mode test global : bandeau et teinte verte sur toute l'app, données d'exemple, tout débloqué, « Quitter le mode test ».
  - Écran d'arrivée avec un champ « Dis-moi ce que tu veux faire ».
  - Chat plein écran pour les actions d'écriture (dépôt de justificatifs).
- **Notes ouvertes des wireframes** :
  - factures reçues traitées comme des transactions « en attente » ;
  - en gratuit, compta seulement sur le compte manuel ;
  - digests hebdomadaires ou mensuels contre le spam ;
  - IA mise de côté puis réexplorée ;
  - première action après l'onboarding.

### App actuelle
- **Comptes** :
  - Web v2 : un sélecteur de compte sur les opérations, et les banques Bridge dans les réglages. Aucune trace du compte pro.
  - Mobile : onglet « Compte » avec « Transactions » et « Compte pro ». Le compte pro passe par une liste d'attente, puis par les statuts Swan : « Actions requises », « En cours de vérification » (moins de 72 h ouvrées), « Demande refusée », « Compte actif ».
- **Transactions** :
  - Liste par jour, avec des filtres (dates, montant, pro ou perso, justificatif).
  - Détail avec ventilation, TVA, fournisseur et justificatif.
  - Catégorisation manuelle, et des règles de catégorisation en Business. Aucune catégorisation automatique trouvée dans le code web.
- **Justificatifs** : page « Justificatifs en attente » (web), compteur « Justificatifs manquants ».
- **Documents** :
  - Livres des recettes et des achats (saisie, import, export), résultats, déclarations URSSAF et TVA, attestations fiscales, exports csv et xlsx.
  - Factures reçues (facturation électronique) : statuts Reçue, Encaissée, Refusée, Non délivrée ; contestation sur mobile (D-3844).
  - Pas d'envoi au comptable.
- **Notifications** :
  - Aucun centre de notifications.
  - Push mobile limités au paiement en ligne, à la signature et au rappel URSSAF.
  - Push par document reçu en cours (D-14032, D-14287).
  - Centre de notifications en specs (D-11810, Grégoire).
- **Formules** :
  - compte pro dans Start ;
  - synchronisation bancaire dans Pro ;
  - transactions du compte pro en lecture seule sous Pro, en specs (D-13843, D-13854).
  - Gestion et clôture du compte pro dans l'app : en specs (D-13861, D-13851).

### Swan
- **Statuts du compte** : Opened, Suspended, Closing, Closed. En suspension, les cartes et les virements sortants sont rejetés, les entrants acceptés.
- **Vérification d'identité** : NotStarted, Pending, WaitingForInformation (avec la liste des pièces demandées), Verified, Refused.
- **Niveau Limited** avant vérification : pas de paiement, solde plafonné à 150 €, virements entrants de plus de 50 € rejetés.
- **Transactions** : type, statut (à venir, comptabilisée, rejetée), contrepartie, libellé, référence. Swan ne fournit ni catégorie, ni TVA, ni justificatif : Abby les porte.
- **Virements et cartes** : chaque virement, chaque nouveau bénéficiaire, chaque carte virtuelle et l'affichage du numéro passent par un consentement (authentification forte) via une page Swan, valable 20 minutes.
- **RIB** : en PDF par l'API ; IBAN virtuels possibles.

## 3. Contraintes
| Type | Contrainte | Source | Impact design |
|---|---|---|---|
| Externe | Consentement Swan (authentification forte) pour virement, bénéficiaire, carte, affichage du numéro | Swan | Chaque action sensible a un état « en attente de ton accord » et un retour depuis la page Swan |
| Externe | Compte Limited avant vérification (150 €, pas de paiement) | Swan | Le compte pro affiché pendant l'ouverture dit ce qui est bloqué, jamais un solde trompeur (D13 de l'accueil) |
| Externe | Swan ne porte ni catégorie, ni TVA, ni justificatif | Swan | Catégorie, TVA et justificatif vivent chez Abby, sur la transaction |
| Externe | Facturation électronique : statuts des factures émises et reçues remontés par la plateforme agréée | D-1918, D-3844 | Les événements de facture arrivent dans la boîte, et le statut change aussi dans Facturation |
| Externe | Livres et déclarations conformes (URSSAF, TVA) | Réglementation | Un document généré ne se modifie pas à la main : on corrige la transaction source |
| Interne | Pas de centre de notifications aujourd'hui (D-11810 en specs) | App actuelle | La boîte de réception est à construire ; à aligner avec Grégoire |
| Interne | Catégorisation automatique non trouvée dans le code | App actuelle | « Abby propose une catégorie » est à confirmer avec la tech (Q4) |
| Interne | Formules : synchronisation bancaire en Pro, compte pro en lecture seule sous Pro (en specs) | App actuelle, D-13843 | États verrouillés à dessiner sur Comptes |
| Interne | Composants `ui/` et tokens seulement ; rien importé d'un autre proto | `AGENTS.md`, coordination | Écarts locaux, notés dans `audit-ds.md` |
| Complexité dev | Digest de transactions (regrouper, fréquence) | Wireframes | Règle de regroupement et réglage de fréquence |
| Complexité dev | Mode test global : données d'exemple sur toutes les sections, événements simulés | Wireframes | Effort de simulation à estimer |

Subtilités à remonter à la tech :
- Moteur d'événements de la boîte de réception : sources (facturation électronique, Swan, Bridge, URSSAF, Abby), états (à traiter, traité, ignoré), regroupement en digest, lien avec les push (D-14032) et le centre de notifications (D-11810).
- Catégorisation et TVA proposées par Abby sur une transaction : existe-t-il un moteur ?
- Rapprochement transaction, facture et justificatif (D-6374 en backlog).
- Retour depuis la page de consentement Swan (web et app).

## 4. Solution idéale

### Principe commun
Une transaction est l'unité de la compta : catégorie, TVA et justificatif. Elle vit dans **Comptes**. Ce qui lui manque ou ce qui doit être décidé arrive dans la **Boîte de réception**. Ce qu'elle produit (livres, déclarations) apparaît dans **Documents**. Chaque écran renvoie aux deux autres au bon endroit : « Ouvrir dans Comptes », « Voir la transaction source », « Voir dans la boîte ».

### Boîte de réception
- **Une seule liste**, en deux groupes : « À traiter » (une décision t'attend) puis « Pour info » (accepté, payé, reçu). Pas d'onglets : le volume d'un micro-entrepreneur ne les justifie pas. Un filtre par source reste possible dans un menu.
- **Un élément = une décision** :
  - Il porte sa source (Facturation, Comptes, Déclarations, Compte pro, Profil), son moment et une action principale.
  - Sur le web, le détail s'ouvre à droite (liste et détail). Sur mobile, il s'ouvre en pile, avec l'action en bas sous le pouce.
- **Traité** : une fois l'action faite, l'élément passe dans « Traité » (historique), jamais supprimé. Une obligation ne s'ignore pas.
- **Digests** : les transactions à confirmer et les justificatifs manquants arrivent groupés, par semaine par défaut. La fréquence se règle dans le menu de la boîte.
- **Types d'éléments** (J1) :
  - facture émise refusée (motif, Corriger et renvoyer, Créer un avoir), acceptée, payée ;
  - facture reçue à valider ou à contester ;
  - transactions à confirmer (catégories proposées) ;
  - justificatifs manquants (dépôt en vrac, Abby rattache) ;
  - déclaration prête à valider ;
  - compte pro : pièce demandée, virement en attente d'accord ;
  - profil (SIRET).
- **Moment d'activation** : la première « Déclaration prête à valider » est mise en avant.
- **Accueil** : la tuile À faire est le résumé du groupe « À traiter » (D14 de l'accueil, renommée Boîte de réception, D3 ici).

### Comptes
- **Un compte à la fois** (V3) :
  - Sur le web, une colonne « Mes comptes » avec le solde de chacun.
  - Sur mobile, un sélecteur en haut de l'écran Comptes (feuille native).
  - Jamais de solde total qui additionnerait un compte manuel et des comptes réels.
- **Onglets selon le type** :
  - compte pro : Transactions, Virements, Cartes, RIB ;
  - banque connectée : Transactions, RIB ;
  - saisie manuelle : Transactions, avec « Ajouter une transaction ».
- **Liste des transactions** :
  - Par jour, avec catégorie, état du justificatif et montant (signe moins pour les débits).
  - Filtres rapides : « À confirmer », « Sans justificatif ».
  - Le bandeau « [n] catégories proposées » renvoie au même digest que la boîte.
- **Détail d'une transaction** (repris de la V2, absent de la V3) : catégorie, TVA, justificatif (déposer, voir), facture rapprochée, et « Confirmer ». Panneau à droite sur le web, écran en pile sur mobile.
- **Compte pro** :
  - États dessinés depuis Swan : pas ouvert (invitation), ouverture en cours (pièces demandées, vérification de moins de 72 h), limité, actif, suspendu, refusé. Un bandeau en tête du compte dit l'état et l'action, et la même action est dans la boîte.
  - Virements et cartes avec l'étape d'accord Swan.
- **Première visite** : les trois choix des wireframes. Le compte en saisie manuelle existe déjà, rien n'est irréversible, et « Plus tard » est possible.
- **Formules (J2, D8)** : un état verrouillé lisible (« Disponible en Pro ») sur la synchronisation bancaire et sur la catégorisation des transactions du compte pro, selon la règle produit à confirmer.

### Documents
- **Deux familles** :
  - « Tenus par Abby » : livres, déclarations, attestations, récapitulatif annuel, factures émises et reçues. Toujours à jour, en lecture seule.
  - « Mes fichiers » : contrats et pièces importées.
- **Une carte par document** : son état (à jour, prête à valider, à compléter) et sa période. Un sélecteur d'année.
- **Consultation** :
  - Aperçu, puis les actions Télécharger en PDF, Exporter en CSV et Envoyer à mon comptable.
  - Chaque ligne du livre mène à sa transaction source ; une ligne à corriger se corrige là.
- **Document à compléter** (un livre avec des transactions non confirmées) : le nombre et un lien vers le digest de la boîte.

### Explorations (périmètre demandé par Romain)
- **Mode test global** :
  - Bandeau et teinte sur toute l'app, données d'exemple dans chaque section, tout débloqué, rien n'est envoyé.
  - « Quitter le mode test » ramène au compte réel.
  - Sans SIRET, la facture d'essai est un cas de ce mode (D6).
- **Chat qui agit** :
  - Ouvert depuis un élément de la boîte (« Déposer mes justificatifs ») ou depuis le bouton assistant.
  - Plein écran pour une action d'écriture ; l'interface reste pour consulter.

## 5. Mini audit
| Élément | Simple | Complexe | N'existe pas encore | Jalon proposé |
|---|---|---|---|---|
| Liste et détail de la boîte (web), pile (mobile) | `Item`, `Badge`, `NavigationHeader` | Mise en page liste et détail | Composant « liste et détail » | J1 |
| Moteur d'événements, digest, fréquence | | API à créer | N'existe pas (D-11810 en specs) | J1 (mock) |
| Sous-navigation « Mes comptes », sélecteur mobile | `Item`, `DropdownMenu`, `Sheet` | | Local, puis audit DS | J1 |
| Onglets d'un compte | | | Pas de composant Tabs dans le DS | J1 |
| Tableau de transactions, groupé par jour | `Item`, `Badge` | Tableau web | Pas de Table dans le DS | J1 |
| Détail d'une transaction (catégorie, TVA, justificatif) | `Select`, `Field`, `Button`, `Sheet` | Dépôt de fichier | Zone de dépôt : n'existe pas | J1 |
| Ajouter une transaction (manuel) | `Dialog`, `Sheet`, `Input`, `Select` | | Contrôle segmenté : n'existe pas | J1 |
| États du compte pro (Swan) | `Alert`, `Badge` | | | J1 |
| Virement et carte avec accord Swan | `Button`, `Dialog` | Retour de consentement | | J2 |
| Première visite Comptes | `Item` en navigation, `DecorativeIcon` | | | J1 |
| Grille de documents, consultation | `Card`, `Button` | Aperçu de document | Aperçu : local | J1 |
| Envoyer à mon comptable | `Dialog`, `Input` | | Fonction absente de l'app | J2 |
| Mes fichiers (import) | `Button` | Dépôt de fichier | | J2 |
| Mode test global | `Alert` | Données d'exemple partout | | J2 |
| Chat qui agit (plein écran) | `Textarea`, `Button` | Fil de conversation | Composants de chat : n'existent pas | J3 |

## 6. Directions envisagées
Pour chaque section, trois variantes en phase 2, comparées en page artifact (web et mobile, clair et sombre).

| Section | Direction | Axe | Pour | Contre |
|---|---|---|---|---|
| Boîte | V1 · Liste et détail | Messagerie : liste à gauche, détail à droite | Familier, rapide au clavier | Lourd sur un petit volume |
| Boîte | V2 · Fil de cartes | Une carte par élément, action dans la carte | Une décision sans changer d'écran, idéal mobile | Moins de place pour un détail riche (tableau de transactions) |
| Boîte | V3 · Groupée par source | Facturation, Comptes, Déclarations en sections | Lisible par pilier | L'urgence se perd entre les sections |
| Comptes | V1 · Colonne de comptes | Sous-nav « Mes comptes » (wireframes V3) | Un compte toujours visible avec son solde | Une colonne de plus sur le web |
| Comptes | V2 · Sélecteur en en-tête | Le nom du compte ouvre la liste | Plus de place pour les transactions, même geste web et mobile | Les autres comptes se voient moins |
| Comptes | V3 · Cartes en tête | Cartes de comptes défilantes en haut | Proche d'une banque, très mobile | Pousse les transactions vers le bas |
| Documents | V1 · Grille de cartes | Wireframes V3 | Visuel, peu de documents | Pas de place pour « Mes fichiers » |
| Documents | V2 · Liste par famille | Tenus par Abby, puis Mes fichiers | Dense, scannable, statut lisible | Moins visuel |
| Documents | V3 · Par période | Année puis trimestre, documents de chaque période | Suit le rythme des déclarations | Les livres annuels se répètent |

## 7. Décisions
| # | Décision | Raison | Décidé par |
|---|---|---|---|
| D1 | Nouveau sujet, distinct de l'accueil : `docs/sujets/revamp/boite-documents-comptes/` | Réponse de Romain | Romain, 2026-10-27 |
| D2 | Les wireframes V1 à V3 sont une base de réflexion, pas une maquette qui fait foi | Réponse de Romain | Romain, 2026-10-27 |
| D3 | L'entrée de navigation s'appelle « Boîte de réception » (remplace « Activité », D14 de l'accueil) | Réponse de Romain | Romain, 2026-10-27 |
| D4 | Périmètre : boîte, documents, comptes, plus la première visite de Comptes, le mode test global et le chat qui agit | Réponse de Romain | Romain, 2026-10-27 |
| D5 | Factures reçues : à valider ou contester dans la boîte, rangées dans Documents, rapprochées de leur transaction dans Comptes (Q1) | Réponse de Romain | Romain, 2026-10-27 |
| D6 | Un seul mode test, le global ; sans SIRET, la facture d'essai devient un cas de ce mode (Q2, remplace D8 de l'accueil) | Réponse de Romain | Romain, 2026-10-27 |
| D7 | Catégorie et TVA proposées par Abby dessinées comme acquises ; le moteur est remonté à la tech (Q4) | Réponse de Romain | Romain, 2026-10-27 |
| D8 | Limites de formule sur Comptes en J2, pas en J1 (Q5) | Réponse de Romain | Romain, 2026-10-27 |
| D9 | Phase 2 en cible B · code : proto dans `src/app/(protos)/revamp/boite-documents-comptes/`, coquille recopiée de l'accueil | Réponse de Romain | Romain, 2026-10-27 |
| D10 | Une première version des trois sections ensemble, puis des variantes là où ça coince (au lieu de trois variantes par section d'emblée) | Réponse de Romain | Romain, 2026-10-27 |
| D11 | Une vue « Tous les comptes » existe : transactions de tous les comptes mélangées, total des seuls comptes réels (Q3) | Réponse de Romain | Romain, 2026-10-27 |
| D12 | Le proto vit dans l'espace App : pages `/revamp/accueil/boite`, `/comptes`, `/documents`, même coquille et même dock que l'accueil (remplace l'emplacement de D9) | Réponse de Romain | Romain, 2026-10-27 |
| D13 | Première version : boîte en liste et détail, Comptes avec colonne « Mes comptes » (web) et sélecteur en feuille (app), Documents en liste par famille | D10 : une version, puis des variantes là où ça coince | Proposé, à valider sur la page de revue |
| D14 | Sidebar web : entrée active en rose de marque (highlight-subtle), survol rose pâle (option A) | Retour UI « trop froid », comparaison | Romain, 2026-10-27 |
| D15 | ~~ Boîte, Comptes, Documents (consultation) : panneaux, surfaces blanches posées sur un fond de recul (option B) ; page à hauteur de fenêtre, sans défilement de page ~~ : remplacée par D18 | Retour UI « manque de hiérarchie », comparaison | Romain, 2026-10-27 |
| D16 | Fond de l'espace App : neutres chauds (option D), les rôles gris passent sur une rampe chaude ; changement de tokens dans le DS. Le beige actuel ne convient pas (trop vert) : nouvelle rampe à choisir | Comparaison des fonds, retour de Romain | Romain, 2026-10-27 |
| D17 | ~~ Rampe des neutres chauds : « sable » (50 #faf8f6, 100 #f3eeea, 200 #e4ddd7, 300 #cfc6be), appliquée dans le proto via `fond.css` ; à créer dans `tokens.css` (déclinée jusqu'à 900, contrastes vérifiés) par la coordination ~~ : jugée trop prononcée, à revoir (Q7) | Comparaison des rampes (https://claude.ai/artifact/QFbc62oncsrV12z3wydcNe) | Romain, 2026-10-27 |
| D18 | Un seul conteneur blanc (colonnes séparées par des filets) ; hiérarchie gardée (groupes avec compteur, titres plus grands). États des composants (survol, focus, ligne ouverte, cartes, filets) : ceux du DS, comme l'onboarding ; seule la coquille (sidebar, bande autour du conteneur) prend une teinte chaude, à choisir (Q7) | Retours de Romain | Romain, 2026-10-27 |
| D19 | Teinte de la coquille : sable (#faf8f6) | Q7 | Romain, 2026-10-27 |
| D20 | Sidebar sur le sable : entrée active en pastille blanche (texte marine, ombre légère), compteur marine plein, carte d'essai blanche ; le rose reste aux contenus (option D) | Q8, contraste du rose sur le sable | Romain, 2026-10-27 |
| D21 | ~~ États des lignes cliquables (option B « contour ») : choisie en blanc avec filet et ombre légère, comme l'entrée active de la sidebar ; focus clavier en bordure de 2 px sans halo ; survol gris très clair. Surcharge dans le proto, à porter dans l'Item du DS (audit). Survol d'une ligne choisie : identique à choisie pour l'instant (Q10) ~~ : survol plein et choisie en filet incohérents, ombre à éviter (Q11) | Comparaison des états | Romain, 2026-10-27 |
| D22 | États des lignes cliquables « plein partout », sans ombre, gris du DS : survol card-hover (grey-50), choisie muted (grey-100), choisie au survol un cran plus foncé (muted mêlé à 40 % de muted-hover), focus clavier en bordure de 2 px sans halo. Surcharge dans le proto, à porter dans l'Item du DS | Q11 | Romain, 2026-10-27 |
| D23 | Coquille en sable « moyen » : sidebar #f6f2ee (accent #ece5df, filet #ddd3cb), remplace la teinte de D19 | Retour « pas assez présent », comparaison | Romain, 2026-10-28 |
| D24 | Échelle de textes de l'espace App : titre de page heading-md ; titre de groupe label-sm gris avec compteur ; ligne de liste en 2 lignes (titre label-md, puis source et moment en body-xs) ; titre de détail heading-md ; texte de détail body-sm, une phrase ; montant clé heading-md, heading-lg pour le solde d'un compte. Contextes en contour (Card outline, cadre à filets, Alert outline) au lieu de cartes grises | Retour « trop de texte, trop grand, trop petit », comparaison | Romain, 2026-10-28 |
| D25 | Documents en tableau : document, période, état, téléchargement sur la ligne ; « Tenus par Abby » puis « Mes fichiers » ; import et année en tête | Comparaison de trois approches | Romain, 2026-10-28 |

## 8. Périmètre par jalon
Proposé, à confirmer :
- **J1** :
  - Boîte de réception (liste, détail, digest, traité) avec les éléments de la section 4.
  - Comptes : trois types, liste et détail d'une transaction, ajout manuel, états du compte pro, première visite.
  - Documents : liste, consultation, lien vers la transaction source.
  - Web et mobile.
- **J2** : virements et cartes avec l'accord Swan, « Mes fichiers » (import), « Envoyer à mon comptable », mode test global, verrous de formule.
- **J3** : chat qui agit.
- Hors périmètre :
  - Facturation (sauf les événements qui arrivent dans la boîte) ;
  - Analyses ;
  - Paramètres ;
  - vraies API.

## 9. Critères d'acceptation
Mobile d'abord, puis web ; clair et sombre.
- [ ] CA1 : chaque type d'élément de la boîte se joue de bout en bout (ouvrir, agir, passer en Traité), et la pastille de navigation suit.
- [ ] CA2 : une transaction se confirme depuis la boîte comme depuis Comptes, avec le même résultat des deux côtés.
- [ ] CA3 : chaque type de compte montre ses seuls onglets ; seul le compte manuel permet « Ajouter une transaction ».
- [ ] CA4 : chaque état Swan du compte pro est atteignable dans le proto et dit quoi faire ; aucun solde affiché sans compte ouvert.
- [ ] CA5 : une ligne d'un document mène à sa transaction source.
- [ ] CA6 : montants exacts, signe moins pour les débits, aucune valeur vide en tiret.
- [ ] CA7 : uniquement des composants `ui/` et des tokens ; chaque écart dans `audit-ds.md`.
- [ ] CA8 : aucun tiret cadratin ou demi-cadratin, aucun émoji dans l'interface.

## 10. Challenge
Questions ouvertes (2026-10-27) :
- Q1 : factures reçues : boîte et Documents (D5).
- Q2 : un seul mode test, le global (D6).
- Q3 : vue « Tous les comptes » (D11).
- Q7 : teinte de la coquille : sable (D19).
- Q8 : contraste du rose sur le sable : blanc sans rose (D20).
- Q9 : états des lignes : B, contour (D21).
- Q10 : survol d'une ligne choisie : ne bouge pas (accepté dans les nouvelles options).
- Q11 : états des lignes : plein partout (D22).
- Q12 : textes et contours, sable moyen, Documents en tableau (D23 à D25).
- Q13 (28/10, tranchée) : mise en page dans le conteneur blanc. Sidebar et barre du haut fixes ; rail, barre haute, en-tête, tiroir et pile écartés ; direction centrée (Wise) retenue face à dense (Linear). Colonne de 64 rem au plus pour les listes, 42 rem pour le détail, toute la largeur en dessous avec 32 px de marge. Centrée par défaut ; `cadre=actuel|dense` rejouables le temps de valider. Comparaison : https://claude.ai/artifact/FYyE6WFQbaJP7XZYMoiDkb.
- Q14 (28/10) : marque dans la direction centrée. Typo, picto et mascotte écartés (« rien qui va ») ; à reprendre plus tard. Gardé : titre remonté (32 px), urgence en badge ambre au lieu du rose.
- Q15 (28/10, tranchée) : Boîte avec le contenu à côté de la notification (liste 22 rem, détail collant). Passe Impeccable layout (ligne et contenu en une surface grise, « n sur N ») rejetée le 28/10 (« horrible »), version d'avant rétablie ; Documents façon Google Drive, vignettes par défaut (dossiers par type en tuiles, fichiers avec aperçu, bascule vers le tableau).
- Q16 (28/10, tranchée) : haut d'écran, « 1/3 de l'écran sans contenu ». C (recherche dans la sidebar, titre sur une ligne) jugé trop loin ; « un juste milieu » : la barre de recherche reste en haut mais s'affine (32 px, calée sur le logo), assistant 32 px en rose, titre 22 px et sous-titre 14 px (`haut=milieu` par défaut). Première notification à 189 px au lieu de 233. À reporter sur Comptes et Documents.
- Q17 (28/10, ouverte) : références du brouillon Claude Design « POC Abby v6 chaud » pour la suite. Boîte (« Activité ») : mise en page appréciée, onglets, détail dans une surface grise avec chiffres en tuiles et actions en bas, assistant « Expliquer » en rose. Comptes : cartes de comptes en tête plus « Ajouter un compte », onglets Transactions, RIB, Virements, Cartes ; garder nos lignes de transactions.
- Q18 (28/10, tranchée) : couleur de l'assistant : étoile pleine en dégradé rose, magenta, lavande, sans visage. Boîte : V1 fidèle au brouillon (onglets, badges d'état et heure, contenu dans une surface grise, chiffres en tuiles, actions à droite avec « Expliquer »), sans point « non lu ». V2 et V3 retirées ; `boite=avant` rejoue l'ancienne version.
- Q19 (28/10, tranchée) : Comptes V1 d'après le brouillon (titre seul, cartes de comptes à type en badge, « Ajouter un compte » en pointillés, onglets du compte, barre d'outils avec « Catégoriser » à l'étoile de l'assistant, nos lignes de transactions) ; V2 et V3 retirées, `comptes=avant` rejoue l'ancienne. « à confirmer » : petite étoile de l'assistant, texte gris. Sous-titre retiré sur la Boîte et Comptes (le nombre est sur l'onglet, le total sur la carte « Tous les comptes »).
- Q20 (28/10, tranchée) : contenu de la notification en carte blanche à contour (gris, sans fond et gris très clair écartés) ; badge de la source retiré (il répétait le titre) ; « Expliquer » à place fixe en haut à droite du contenu (`BoutonIA`), survol repris du brouillon : contour en dégradé ambre, rose, magenta, lavande, ciel qui défile, voile rose, étoile qui tourne. États vides : un par onglet, centré pleine largeur.
- Q21 (28/10, tranchée) : « À faire vite » en badge à contour neutre, seule l'horloge en orange (soft warning écarté, à revoir dans le DS, audit point 16).
- Q22 (28/10, tranchée) : bouton de l'assistant (`BoutonIA`, « Expliquer », « Catégoriser », étoile de la barre du haut) : au survol, fond blanc, contour 1 px en dégradé conique qui tourne (3 s), repris du brouillon ; l'étoile « scintille » (se contracte puis s'étire en tournant à peine, cycle de 1,8 s). Mouvement coupé si le système le demande.
- Q23 (28/10, tranchée) : onglets Tout, À traiter, Informations, Activité (« Traité » retiré, ce qui est fait passe dans Activité ; « Pour info » scindé). Le badge porte le nom de l'onglet, l'urgence devient une échéance à côté (« Avant le 31 oct. »). Lu / non lu : titre en gras tant que non ouvert. Passe de cohérence des contenus : la ligne dit quoi et combien, le contenu ne répète ni le titre ni la ligne ; chiffres alignés sur Comptes (4 justificatifs, facture Free Pro du 26 oct. prélevée hier).
- Q24 (29/10, tranchée) : facture reçue avec un aperçu de la vraie facture, cliquable pour l'ouvrir en grand ; « Voir la facture » retiré.
- Q25 (29/10, ouverte, reportée) : comment signaler une date limite dans la Boîte. Double badge refusé ; pistes essayées : à la place de l'heure, en tête du résumé (texte orange ou pastille blanche à contour orange), dans le badge. Retirée pour l'instant (« on verra ça plus tard ») ; le champ `echeance` reste dans les données. Tranché : titre « Déclaration Urssaf du 3e trimestre prête » ; visionneuse de document en panneau à droite (Sheet, 600 px).
- Q26 (29/10, tranchée) : une notification faite reste à sa place, badge « Fait ». Trois niveaux : non lu (gras), lu à faire (regular), réglé (gris, ligne à 60 %). Confirmation avant les envois hors d'Abby (déclaration URSSAF, facture renvoyée) ; message de retour après chaque action, avec « Annuler » quand l'action est interne.
- Q27 (29/10, ouverte) : Comptes, deuxième passe. Variantes a, b, c jugées « trop complexes », version simple (s : outils du compte pro sur la ligne du titre, rangée de comptes qui filtre) « on comprend rien ». Romain revient avec un brief. Attentes connues : toutes les transactions de tous les comptes, filtrables par compte ; comprendre que RIB, virements et cartes sont les outils du compte pro ; actions plus présentes.
- Q28 (29/10, tranchée) : Comptes repart du brouillon (cartes de comptes, onglets Transactions, RIB, Virements, Cartes, filtres, nos lignes de transactions). RIB, Virements, Cartes rattachés au compte pro par la carte qui s'allume (B) : sur ces onglets, la carte du compte pro est choisie, les autres s'effacent, le contenu s'ouvre sur « Compte pro Abby × Swan ». Sans compte pro ouvert, ces onglets disparaissent. Groupe d'onglets étiqueté écarté.
- Q29 (29/10, tranchée) : Cartes, Virements, RIB refaits d'après les écrans de l'app actuelle, dans la nouvelle coquille. Règles : ne jamais nommer le partenaire bancaire dans l'interface ; pas d'actions de fonctionnalité dans le proto (créer un virement, ajouter un bénéficiaire, ajouter une transaction).
- Q30 (29/10, tranchée) : Virements sans double navigation : historique seul, À venir et Bénéficiaires en tuiles qui ouvrent le panneau à droite. Interface modernisée : historique en lignes (initiales, libellé, montant, statut), groupé par mois, sans tableau ni badges. Ligne « Compte pro » au-dessus du contenu retirée.
- Q31 (29/10, à reprendre) : Cartes en vraies cartes dessinées (d'après Mercury), RIB en lignes à « Copier » texte (d'après Chime), dans l'ordre des écrans actuels ; Virements en lignes (d'après Wise). Gris des surfaces réchauffé : greige #efedea (à porter dans les tokens, audit point 13). Poussé pour qu'une autre personne reprenne le travail ; Romain n'est « pas convaincu » par Cartes, RIB et Virements : à retravailler.
- Q6 : couleur du fond et de la sidebar (« le gris vient d'où ? ») : rampe grey bleutée des rôles muted et sidebar. Options en page de comparaison (https://claude.ai/artifact/BBmaX4vJDfcHw3GUxuSCrY), reco : neutres chauds, changement de tokens dans le DS.
- Q4 : catégorie et TVA proposées : dessinées comme acquises (D7).
- Q5 : limites de formule en J2 (D8).

Grilling (`templates/grilling.md`) :
- **Besoin** : échec = une boîte qui devient une file de notifications à vider, ou une compta qui demande de comprendre la comptabilité.
- **Mobile** :
  - action principale sous le pouce dans le détail ;
  - balayage pour passer un élément en Traité (à valider en phase 2) ;
  - retour depuis une push (D-14287) sur l'élément de la boîte.
- **Web** : navigation au clavier dans la liste (haut et bas, Entrée), URL par élément et par compte.
- **Faisabilité** : moteur d'événements, catégorisation, rapprochement : à confirmer (section 3).
- **Accessibilité** :
  - états (Joint, Manquant, À confirmer) lus sans la couleur ;
  - tableau de transactions lisible au lecteur d'écran.
- **Cas limites** :
  - données : 0 élément (« Rien à traiter »), 200 transactions à confirmer, libellé bancaire illisible (« PRLV SEPA 0034… »), montant à 7 chiffres ;
  - états : compte suspendu, consentement expiré.
- **Textes** : vocabulaire Abby (transaction, justificatif, catégorie), sans jargon Swan (pas de « KYC », mais « vérification d'identité »).

Impeccable : `shape` (ce contrat sert de brief). `critique` sur les variantes au début de la phase 2.

## 11. Clôture (phase 4)
