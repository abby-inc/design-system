# Contrat · Accueil et navigation de l'app

Chantier : revamp
Statut : ✋ validé le 2026-10-23 (v2). Phase 2 en cours. La v2 intègre le principe produit et la capture de référence envoyés par Romain le 2026-10-23.
Sources lues :
- Principe produit, plateformes et architecture, texte de Romain (2026-10-23), résumé en section 2.
- Capture d'un accueil web en bento : `reference-accueil-bento-web.webp` (dans ce dossier), simple inspiration (D12).
- `PRODUCT.md`, `AGENTS.md`, `docs/sujets/revamp/onboarding/contrat.md` et `specs.md` (lecture seule).
- Accueil actuel dans le monorepo Abby : `apps/webapp/app/pages/index.vue`, `apps/mobile/src/screens/analysisScreen/AnalysisScreen.tsx`.
- Linear : D-13449 (parité de l'accueil web), D-11664 (section « À traiter » de l'accueil mobile), D-4989 (bandeau plateforme agréée), D-12461 (retour en haut au réappui de l'onglet).

## 1. Besoin
Concevoir l'accueil de l'app revampée et la navigation qui l'entoure, web et mobile. C'est le premier écran après « Tout est prêt » (fin de l'onboarding), puis celui qu'on retrouve à chaque ouverture. L'accueil doit porter le principe produit : trois piliers (facturer, son argent, ses documents) et l'inversion de la charge mentale. L'utilisateur ne cherche plus ce qu'il doit faire : Abby le sait, prépare le travail et le lui présente, il valide. Aujourd'hui, l'accueil web (« Analyse ») et l'accueil mobile divergent et empilent des blocs, sans rien de préparé pour l'utilisateur.

## 2. Ce que dit l'existant

### Principe produit (Romain, 2026-10-23)
- **Trois piliers** : facturer (facturation électronique en tête), son argent (ce qu'il reçoit et dépense), ses documents (qu'Abby tient à jour).
- **Inversion de la charge** : Abby sait ce qui est à déclarer, prépare et présente ; l'utilisateur valide.
- **Deux moteurs** : la facturation électronique et les transactions.
- **Moment d'activation** : la première fois qu'Abby apporte une obligation déjà préparée sans qu'on lui ait rien demandé.
- **Mobile d'abord**, comme standard d'exigence : chaque plateforme est complète.
- **IA** : la boîte de réception proactive est déjà une interface d'assistant ; l'architecture s'y prépare dès maintenant.
- **Architecture** : une navigation qui suit le parcours, et non une liste de fonctionnalités : boîte de réception, accueil bento, tâches, facturation, comptes, documents, analyses, paramètres. Ce qui disparaît est repris par la structure.

### Capture d'inspiration (web, utilisateur actif en essai Business, D12)
- **Menu latéral** :
  - Haut : Accueil, Activité (pastille 4), Facturation, Comptes, Documents, Analyses.
  - Bas : carte « Essai Business · 12 jours » (barre de progression, « Tout est débloqué pendant l'essai. Aucune carte demandée. », bouton « Choisir mon offre »), puis Paramètres et le profil (nom, entreprise).
- **Barre du haut** : recherche « Rechercher une facture, une transaction, un document… » (⌘K), cadeau (parrainage ?), micro, ampoule, bouton IA.
- **En-tête** : « Bonjour, Romain. » en typo de marque, bouton « Créer » avec menu.
- **Bento en trois colonnes** :
  - Chiffre d'affaires sur 12 mois (montant, courbe), lien « Analyses ».
  - Solde du compte pro, actions Virement et RIB, lien « Comptes ».
  - À faire : tâches à cocher, chacune avec une échéance ou sa section (« Déclaration de TVA prête à valider », « 3 transactions sans justificatif », « Relancer la facture F-2026-087 », « Renseigner mon SIRET »), lien « Tout voir ».
  - Factures en attente (numéro, client, statut, échéance), lien « Facturation ».
  - Documents récents, lien « Documents ».
  - Dernières transactions.
- **Écarts à corriger** :
  - Tiret cadratin pour une valeur vide et demi-cadratin devant les montants négatifs : interdits par le harness, à remplacer par une valeur vide explicite et par le signe moins (−).
  - Nom de client tronqué sans infobulle.

### État de l'utilisateur à la sortie de l'onboarding
| Situation | Ce que l'app sait | Formule |
|---|---|---|
| A · entreprise trouvée | SIREN, nom, forme juridique, adresse, activité | Essai Business 14 jours ou gratuite |
| B · entreprise non trouvée | Rien sur l'entreprise | Essai ou gratuite |
| C · en cours d'immatriculation | Pas de SIRET | Essai ou gratuite |
| D · création d'entreprise | Formule de création payée, déclaration à faire, SIRET à venir | Start, Pro ou Business pendant 6 mois |

Specs 5 : « page d'arrivée dans l'application : non définie ». « Tout est prêt » sans entreprise promet « Créez votre première facture quand vous voulez » (D23 de l'onboarding).

### Accueil actuel (existant, pas un modèle)
- **Web** :
  - Contenu : bienvenue selon l'heure, carte webinaire, synthèse URSSAF, graphique, puis onglets Comptabilité, Statistiques et Productivité.
  - Checklist « premiers pas » hors de l'accueil (`/guidev2`).
- **Mobile** : bandeaux, checklist « Vos premiers pas avec Abby » (8 étapes selon le profil), graphique, statistiques URSSAF, plafonds de TVA, dernières transactions.
- **Ce qui manque dans les deux** :
  - Rien de préparé par Abby.
  - Pas de variante selon l'état de l'entreprise.
  - Rien sur l'essai.
  - Aucune présence du compte pro.

## 3. Contraintes
| Type | Contrainte | Source | Impact design |
|---|---|---|---|
| Externe | Facturation électronique : mandat et inscription à l'annuaire, obligation | D-4989 | Tâche toujours présente tant qu'elle n'est pas faite |
| Externe | URSSAF : chiffres seulement si le compte est connecté (EI) | Accueil actuel | Tuile en état « à connecter » à J0 |
| Externe | Compte pro Swan : ouverture dans l'app, soumise à KYC, délais | Doc Swan | Jamais de solde à zéro sans compte ouvert (D13) |
| Externe | Facture sans SIRET non conforme | Réglementation | Mode test (D8) |
| Interne | Composants `ui/` et tokens seulement ; rien importé de `onboarding/_lib` | `AGENTS.md`, coordination | Écart = composant local, noté dans `audit-ds.md` |
| Interne | Pas de menu latéral, barre d'onglets, tuile de bento, graphique ni recherche ⌘K dans le DS | `src/components/ui/` | Construits localement, puis audit DS |
| Complexité dev | « Abby prépare » suppose un moteur de tâches (déclaration prête, justificatif manquant, relance) | Principe produit | Tâches mockées par persona ; à remonter à la tech |
| Complexité dev | Le statut de l'entreprise (A à D) n'est pas exposé à l'accueil (seul `isInCreation`) | Monorepo | À remonter à la tech |

Subtilités à remonter à la tech :
- Moteur de tâches préparées : sources (facturation électronique, transactions, échéances URSSAF et TVA), états (prête, faite, ignorée), priorité.
- Boîte de réception (« Activité ») : quels événements y entrent, lien avec les tâches.
- Statut de l'entreprise et persona exposés par l'API.

## 4. Solution idéale
**Un accueil bento qui présente ce qu'Abby a préparé, organisé par les trois piliers.**

- **Navigation (D9, D14)** : elle suit le parcours. Boîte de réception et tâches ne font qu'une entrée, « Activité ».
  - Web : menu latéral, Accueil, Activité, Facturation, Comptes, Documents, Analyses, puis Paramètres.
  - Mobile (d'abord) : une barre d'onglets de 5 au plus. Proposition à trancher en phase 2 : Accueil, Activité, Facturation, Comptes, et « Plus » pour Documents, Analyses et Paramètres. « Créer » reste accessible partout.
  - Recherche globale et IA dans la barre du haut (web) ou l'en-tête (mobile).
- **En-tête** : « Bonjour, {prénom}. » et « Créer » (facture, devis, dépense, virement selon les droits).
- **Tuile À faire**, le cœur de l'inversion de la charge : le résumé de « Activité » (D14), avec les tâches préparées par Abby, chacune avec sa raison (échéance) ou sa section. « Tout voir » ouvre Activité.
  - Place des premiers pas (ancienne checklist) : ouverte (Q12), tranchée en phase 2 sur comparaison visuelle. Pistes : (a) tâches comme les autres dans Activité et À faire ; (b) tuile « Premiers pas » au premier jour, qui laisse la place à À faire ; (c) groupe épinglé en tête d'Activité, avec sa progression.
  - Le moment d'activation y apparaît : la première obligation préparée (« Déclaration de CA prête à valider »).
- **Tuiles des piliers** :
  - Facturer : factures en attente, facturation électronique.
  - Mon argent : chiffre d'affaires, dernières transactions ; solde du compte pro seulement une fois le compte ouvert. Avant : une invitation à ouvrir son compte pro dans l'app, jamais un solde à zéro (D13).
  - Mes documents : documents récents.
- **Un bento qui change avec la maturité** :
  - Au premier jour, chaque tuile vide devient une invitation précise (« Créer ma première facture », « Activer la facturation électronique », « Connecter ma banque »), jamais un graphique vide.
  - Ensuite, les données prennent la place.
- **Essai Business** : carte dans le menu (web) ; à placer sur mobile en phase 2.
- **Mode test sans SIRET (D8)** :
  - Proposition à confirmer (Q9) :
    - mention « Facture d'essai, sans valeur » ;
    - pas d'envoi au client ;
    - hors du chiffre d'affaires.
  - La tâche « Renseigner mon SIRET » permet d'en sortir.

### Bento et tâches par persona
| Persona | Tâches de départ (préparées par Abby) | Tuiles qui changent |
|---|---|---|
| Micro sans rien | Activer la facturation électronique · Créer ma première facture · Connecter l'URSSAF · Alertes de seuils | Plafond de CA |
| Micro en TVA | Facturation électronique · Configurer la TVA · Première facture · Connecter l'URSSAF | TVA à reverser |
| Micro en SAP | Facturation électronique · Avance immédiate · Synchroniser un client URSSAF · Première demande · URSSAF | Demandes d'avance immédiate |
| Micro en TVA et SAP | Facturation électronique · TVA · Avance immédiate · Client URSSAF · URSSAF | TVA, demandes d'avance |
| Autre entreprise | Facturation électronique · Configurer la TVA · Première facture | Pas de tuile URSSAF micro |
| Rien (B, C) | Renseigner mon entreprise (B) ou mon SIRET (C) · Première facture en mode test | Mode test signalé |
| Création (D) | Déclarer mon entreprise · suivi du dossier au greffe | Tuile « Votre dossier » en tête, le reste se débloque au SIRET |

## 5. Mini audit
| Élément | Simple | Complexe | N'existe pas encore | Jalon |
|---|---|---|---|---|
| En-tête, bouton Créer avec menu | `NavigationHeader`, `Button`, `DropdownMenu` | | | J1 |
| Menu latéral web | | | Local, puis audit DS | J1 |
| Barre d'onglets mobile | | | Local, puis audit DS | J1 |
| Tuile de bento (titre, lien, contenu) | `Card` | Grille adaptative web et mobile | Variante ou composant à proposer | J1 |
| Tâche à cocher avec échéance ou section | `Item`, `Checkbox`, `Badge` | | | J1 |
| Factures en attente, transactions, documents | `Item`, `Badge` | Tableau web | | J1 |
| Montant et courbe de chiffre d'affaires | | Graphique | Local, puis audit DS | J1 |
| Carte d'essai dans le menu | `Card`, `Button` | | Barre de progression : `Slider` détourné interdit | J1 |
| Recherche ⌘K | `Input` | Palette de commandes | N'existe pas | J2 |
| Activité (boîte de réception et tâches) | `Item` | Contenu et règles | N'existe pas | J2 |
| Invitation à ouvrir le compte pro | `Card`, `Button` | | | J1 |
| Assistant IA | | | N'existe pas | Plus tard |
| Dock du proto (persona, maturité, essai, compte pro) | | | Outil local, hors DS | J1 |

## 6. Directions envisagées
La capture est une inspiration (D12) : rien n'est figé. Trois variantes en phase 2, comparées en page artifact (web et mobile, clair et sombre) :

| Direction | Axe | Pour | Contre |
|---|---|---|---|
| V1 · Bento inspiré de la capture | Bento en trois colonnes, À faire à droite | Proche de l'inspiration, dense en information | À faire en périphérie, alors que c'est le cœur du principe |
| V2 · À faire d'abord | À faire en tête (pleine largeur sur mobile), piliers dessous | Porte l'inversion de la charge, naturel sur mobile | Moins de chiffres au premier regard |
| V3 · Par piliers | Trois colonnes Facturer, Mon argent, Mes documents, les tâches rangées dans leur pilier | Rend les trois piliers lisibles | Disperse les tâches |

## 7. Décisions
| # | Décision | Raison | Décidé par |
|---|---|---|---|
| D1 | Sujet « accueil », web et mobile | Point de départ | Romain, 2026-10-23 |
| D2 | ~~Pas de source~~ : remplacée par D10 | | Romain, 2026-10-23 |
| D3 | ~~Premiers pas puis activité~~ : à reformuler en tâches de « À faire » (Q12) | | Romain, 2026-10-23 |
| D4 | Accueil et navigation dans le périmètre | Réponse de Romain | Romain, 2026-10-23 |
| D5 | Adaptation à 7 personas : micro en SAP, en TVA, en TVA et SAP, sans rien, autre entreprise, rien, création | Réponse de Romain | Romain, 2026-10-23 |
| D6 | ~~Pas de compte pro en J1~~ : remplacée par D13 | | Romain, 2026-10-23 |
| D7 | « En cours d'immatriculation » (C) = persona « rien », tâche « Renseigner mon SIRET » | Réponse de Romain | Romain, 2026-10-23 |
| D8 | Sans SIRET, la facture se prépare ; à l'envoi, SIRET ou mode test pour découvrir | Réponse de Romain | Romain, 2026-10-23 |
| D9 | Navigation repensée : boîte de réception, accueil bento, tâches, facturation, comptes, documents, analyses, paramètres | Principe produit | Romain, 2026-10-23 |
| D10 | Sources : principe produit et capture de référence du 2026-10-23 | Retours de Romain | Romain, 2026-10-23 |
| D11 | Mobile d'abord comme standard d'exigence, chaque plateforme complète | Principe produit | Romain, 2026-10-23 |
| D12 | La capture bento est une simple inspiration, pas une maquette à reproduire (Q10) | Réponse de Romain | Romain, 2026-10-23 |
| D13 | Compte pro : pas de solde tant que le compte n'est pas ouvert ; avant, l'accueil invite à l'ouvrir chez Swan via l'app (Q11, remplace D6) | Réponse de Romain | Romain, 2026-10-23 |
| D14 | Boîte de réception et tâches fusionnées dans « Activité » ; la tuile À faire de l'accueil en est le résumé (Q13) | Réponse de Romain | Romain, 2026-10-23 |
| D15 | Phase 2 en cible B · code : proto dans `src/app/(protos)/revamp/accueil/`, trois variantes (Bento, À faire d'abord, Par piliers), dock persona, maturité, piste des premiers pas, formule, compte pro | Réponse de Romain | Romain, 2026-10-23 |

## 8. Périmètre par jalon
Proposé, à confirmer :
- **J1** :
  - Navigation web et mobile, avec les autres sections en coquille.
  - Accueil bento à deux maturités (premier jour, utilisateur actif) pour les 7 personas.
  - Tuile À faire, essai Business, mode test signalé.
  - Dock du proto.
- **J2** : Activité (boîte de réception et tâches), recherche ⌘K, moment d'activation mis en scène.
- **J3** : assistant IA dans la boîte de réception, retour depuis une notification.
- Hors périmètre :
  - le contenu des autres sections ;
  - les parcours ouverts par les tâches (facture, déclaration, création) ;
  - les vraies API.

## 9. Critères d'acceptation
Mobile d'abord, puis web ; clair et sombre.
- [ ] CA1 : les 7 personas et les deux maturités se choisissent dans le dock ; chacun montre ses tâches et ses tuiles (section 4).
- [ ] CA2 : au premier jour, aucune tuile n'affiche un graphique ou un tableau vide : chaque vide est une action précise.
- [ ] CA3 : chaque tâche dit pourquoi (échéance ou section) et mène à sa section ; une tâche cochée ne fait pas sauter la mise en page.
- [ ] CA4 : les trois piliers se reconnaissent d'un coup d'œil sur mobile comme sur le web.
- [ ] CA5 : navigation : 5 onglets au plus sur mobile (cibles de 44 px, onglet actif annoncé, retour en haut au réappui), menu latéral au clavier sur le web.
- [ ] CA6 : montants exacts et alignés, signe moins (−) pour les débits, aucune valeur vide affichée en tiret.
- [ ] CA7 : essai Business et mode test visibles quand ils s'appliquent, absents sinon ; aucun solde affiché sans compte pro ouvert.
- [ ] CA8 : uniquement des composants `ui/` et des tokens ; chaque écart dans `audit-ds.md`.
- [ ] CA9 : aucun tiret cadratin ou demi-cadratin, aucun émoji dans l'interface.

## 10. Challenge
Réponses du 2026-10-23 : Q1 à Q7 (D3 à D9), Q10, Q11, Q13 (D12 à D14).

Questions ouvertes :
- Q8 : tâches de départ masquables ? Proposition : chacune a « C'est déjà fait » ou « Ignorer », sauf les obligations.
- Q9 : règles du mode test, à valider avec le PM.
- Q12 : place des premiers pas (pistes a, b, c en section 4). Reposée en page de comparaison le 2026-10-23 (https://claude.ai/artifact/UYXvubkmPzQNnvTMt7EmmB), avec le choix de variante. Reco : V2 et piste c.
- Q14 : compte pro en cours d'ouverture (KYC chez Swan) : quel état sur l'accueil ? Proposition : la tâche « Finaliser l'ouverture de mon compte pro » dans À faire, pas de tuile Solde.

Grilling (`templates/grilling.md`) :
- **Besoin** : échec = un bento de tuiles vides au premier jour, ou un tableau de bord SaaS dense (anti-référence de PRODUCT.md).
- **Mobile** :
  - L'ordre des tuiles devient une seule colonne : l'ordre de lecture est la vraie hiérarchie.
  - « Créer » à portée de pouce.
- **Web** : 3 colonnes à 1440 px, 2 en dessous de 1280 px, 1 sur tablette ; menu replié sous 1024 px.
- **Faisabilité** : tâches préparées et statut de l'entreprise à exposer par l'API ; sur le compte pro, solde et transactions fournis par Swan.
- **Accessibilité** :
  - La courbe a un équivalent texte (montant du mois, évolution).
  - Les statuts de facture se lisent sans la couleur.
- **Cas limites** :
  - données : prénom ou client long, montant à 7 chiffres, solde négatif ;
  - tâches : 0 tâche (« Rien à faire »), 20 tâches ;
  - essai : à 1 jour, puis fini.
- **Textes** : vocabulaire Abby, « Chiffre d'affaires » et non « CA ».

Impeccable : `shape` fait (ce contrat sert de brief). `critique` s'applique à un écran rendu : elle sera lancée sur les trois variantes au début de la phase 2.

## 11. Clôture (phase 4)
