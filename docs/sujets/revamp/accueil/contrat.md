# Contrat · Accueil de l'app

Chantier : revamp
Statut : brouillon, en attente de validation ✋ (phase 1, 2026-10-23)
Sources lues : `PRODUCT.md`, `AGENTS.md`, `docs/sujets/revamp/onboarding/contrat.md` et `specs.md` (lecture seule) ; accueil actuel dans le monorepo Abby (`apps/webapp/app/pages/index.vue`, `apps/mobile/src/screens/analysisScreen/AnalysisScreen.tsx`, `apps/mobile/PRODUCT.md`, `DESIGN.md`) ; Linear D-13449 (parité v1/v2 de l'accueil web), D-11664 (section « À traiter » de l'accueil mobile), D-4989 (bandeau plateforme agréée sur l'accueil mobile), D-12461 (retour en haut au réappui de l'onglet).
Pas de ticket ni de maquette pour ce sujet : on part de la description de Romain et de l'app actuelle.

## 1. Besoin
Concevoir le premier écran de l'app revampée : celui où l'utilisateur arrive après « Tout est prêt » (fin de l'onboarding), puis qu'il retrouve à chaque ouverture. Pour un indépendant seul, non spécialiste, qui ouvre Abby entre deux missions : comprendre d'un coup d'œil où il en est et quoi faire maintenant. Aujourd'hui l'accueil web (« Analyse ») et l'accueil mobile (« Accueil ») divergent fortement et empilent des blocs (graphiques, bandeaux, onglets) que PRODUCT.md range dans les anti-références (« tableau de bord surchargé »). Le revamp est l'occasion d'un seul accueil, web et mobile.

## 2. Ce que dit l'existant

### État de l'utilisateur à la sortie de l'onboarding (contrat onboarding)
| Situation | Ce que l'app sait | Formule à l'arrivée |
|---|---|---|
| A · entreprise trouvée | SIREN, nom, forme juridique, adresse, activité | Essai Business 14 jours, ou gratuite (specs 5) |
| B · entreprise non trouvée | Rien sur l'entreprise (« Vous compléterez plus tard ») | Essai Business 14 jours, ou gratuite |
| C · en cours d'immatriculation | Rien sur l'entreprise, pas de SIRET | Essai Business 14 jours, ou gratuite |
| D · création d'entreprise | Formule payée (Création Start, Pro ou Business), déclaration à faire « juste après le paiement » (specs 6.1, étape 2), SIRET à venir | Abby Start, Pro ou Business pendant 6 mois |

- Commun : nom, prénom (D27), e-mail, téléphone facultatif. Inscription Google ou Apple possible sans mot de passe (D11).
- Specs 5 : « Appel d'activation et page d'arrivée dans l'application : non définis » (mock M7, M15). L'arrivée est donc à définir ici.
- App : « Tout est prêt » en célébration, Billy fier (D19) ; sans entreprise (B, C), texte « Votre compte est créé. Créez votre première facture quand vous voulez. » (D23). L'accueil doit tenir cette promesse.
- Parcours D : l'étape « Vous déclarez votre entreprise » (formulaire de dix minutes) n'est construite nulle part dans l'onboarding. Elle tombe sur l'accueil.

### Accueil actuel (monorepo, à titre d'existant, pas de modèle)
- **Web** (« Analyse », `/`) : message de bienvenue selon l'heure (14 premiers jours : « Bienvenue, {prénom} ! 👋 »), carte webinaire ou facturation électronique, synthèse URSSAF (EI), graphique entrées / sorties, puis onglets Comptabilité / Statistiques / Productivité (factures en retard et en attente, TVA, plafonds, banques, déclarations, tops, projets, tâches). Bandeaux de paiement et d'abonnement dans le layout. Checklist « premiers pas » hors de l'accueil (page `/guidev2`, widget dans la sidebar).
- **Mobile** (onglet « Accueil », initial) : carrousel de bandeaux (campagne taux 2026, facturation électronique), checklist « Vos premiers pas avec Abby » (8 étapes selon le profil), graphique recettes / dépenses, statistiques URSSAF (EI), plafonds de TVA (EI sans TVA), dernières transactions. Onglets : Accueil, Facturation, Déclarations (EI), Compte (Swan), Menu.
- Ce que l'accueil actuel ne fait pas : aucune variante selon l'état de l'entreprise (immatriculée, en cours, sans entreprise), rien sur l'essai Business, aucune présence du compte pro Swan.
- Checklist actuelle : S'inscrire, Activer la facturation électronique, Créer votre première facture, (SAP : avance immédiate, client Urssaf, première demande), Configurer ma TVA, Connecter votre compte Urssaf, Ajouter un compte bancaire, Configurer mes seuils. Ordre et libellés différents entre web et mobile.

## 3. Contraintes
| Type | Contrainte | Source | Impact design |
|---|---|---|---|
| Externe | Facturation électronique : mandat PDP et inscription à l'annuaire, obligation réglementaire | D-4989, accueil actuel | Étape qui reste visible tant qu'elle n'est pas faite |
| Externe | URSSAF : chiffres (CA, cotisations) seulement si le compte URSSAF est connecté et pour une EI | Accueil actuel | Pas de chiffre URSSAF à J0 : état « à connecter » |
| Externe | Compte pro Swan : ouverture soumise à KYC, délais | PRODUCT.md, doc Swan | À cadrer avec Q4 |
| Interne | Composants `ui/` et tokens seulement ; protos importent le DS | `AGENTS.md`, harness | Écart = composant local, noté dans `audit-ds.md` |
| Interne | Pas de composant de navigation d'app (sidebar, barre d'onglets) ni de carte de chiffre dans le DS | `src/components/ui/` | À construire localement si la coquille est dans le périmètre (Q2) |
| Interne | Rien importé de `onboarding/_lib` | Coordination | Mocks d'état utilisateur recopiés dans le proto |
| Complexité dev | L'accueil dépend de 5 sources (profil, entreprise, formule, guide, facturation) | Accueil actuel | Un seul objet d'état mocké, scénarios A à D dans le dock du proto |

Subtilités à remonter à la tech :
- Statut de l'entreprise (A, B, C, D) : l'API ne l'expose pas aujourd'hui à l'accueil (seul `isInCreation` côté web).
- Fin de l'essai Business : géré hors accueil (`TrialEndedHandler`), rien n'annonce les jours restants.
- Étapes de la checklist : source `sdk.Guide.getGuideSteps()`, ordres web et mobile différents.

## 4. Solution idéale
**Un accueil qui grandit avec l'utilisateur.** Au premier jour, il dit quoi faire ; une fois les premiers pas faits, il dit où en est l'argent et ce qui attend une action.

- **Coquille, repensée (D9)** : sur mobile, barre d'onglets native (Accueil en premier) ; sur le web, menu latéral. Architecture à proposer en phase 2 à partir de l'existant (mobile : Accueil, Facturation, Déclarations, Compte, Menu ; web : Analyse, Facturation, Comptabilité, Productivité, Plus, Paramètres) et du positionnement « compte pro, facturation et comptabilité au même endroit ». Les sections existent en coquille (titre et état vide). Les onglets peuvent dépendre du persona (aujourd'hui « Déclarations » seulement pour une EI).
- **En-tête** : `NavigationHeader` (app principal, web principal), titre « Accueil » sur les deux plateformes (aujourd'hui « Analyse » sur le web). Le prénom porte le bonjour, sans émoji (PRODUCT.md : pas d'interface ludique).
- **Premiers pas** (J1, le cœur du sujet) : une liste courte, 3 à 6 étapes, choisie selon le persona (tableau ci-dessous). Une étape = un titre, une phrase qui dit pourquoi, une action. Ordre : ce qui est bloquant d'abord (déclarer l'entreprise, facturation électronique), puis ce qui rapporte (première facture), puis le confort (banque, seuils). Une étape faite se coche et descend ; « C'est déjà fait » sur chaque étape. Quand tout est fait, la liste laisse la place à l'activité, sans confettis.
- **Essai Business** (parcours A, B, C qui l'ont activé) : une ligne discrète « Essai Business · {n} jours restants », lien vers les formules. Rien pour la version gratuite au-delà d'une mention dans le menu.
- **Création d'entreprise** (D) : en tête, le suivi du dossier en trois étapes, les mêmes que l'onboarding (formule choisie ✓, déclaration à faire, dossier au greffe), avec « Déclarer mon entreprise » en action principale. Quand le SIRET arrive, l'accueil bascule vers le persona micro correspondant.
- **Mode test (personas sans SIRET, D8)** : la première facture se prépare normalement. À l'envoi, l'app demande le SIRET, ou propose de continuer en mode test pour découvrir la fonction. Proposition à confirmer : en mode test, la facture porte la mention « Facture d'essai, sans valeur », ne part pas au client (envoi à soi-même ou aperçu) et ne compte pas dans le chiffre d'affaires ; le mode se signale sur l'accueil et se quitte en ajoutant le SIRET.
- **Activité** (J2, après les premiers pas) : « À traiter » d'abord (factures en retard, déclaration URSSAF à faire, TVA à déclarer), puis les chiffres du mois qui comptent pour le persona (encaissé, cotisations à prévoir, plafond), jamais un tableau de bord dense.

### Premiers pas par persona
Étapes reprises de la checklist actuelle (`getGuideSteps`), réordonnées, une seule liste pour le web et le mobile.

| Persona | Comment on le sait | Premiers pas proposés (ordre) |
|---|---|---|
| Micro sans rien (franchise de TVA, pas de SAP) | EI micro, sans TVA, sans SAP | Facturation électronique · Première facture · Connecter l'URSSAF · Alertes de seuils · Compte bancaire |
| Micro en TVA | EI micro, TVA | Facturation électronique · Configurer la TVA · Première facture · Connecter l'URSSAF · Compte bancaire |
| Micro en SAP | EI micro, SAP | Facturation électronique · Avance immédiate · Synchroniser un client URSSAF · Première demande · Connecter l'URSSAF · Alertes de seuils |
| Micro en TVA et SAP | EI micro, TVA, SAP | Facturation électronique · Configurer la TVA · Avance immédiate · Synchroniser un client URSSAF · Première demande · Connecter l'URSSAF |
| Autre entreprise (société, EI au réel) | Forme juridique hors micro | Facturation électronique · Configurer la TVA · Première facture · Compte bancaire |
| Rien (B, et C : D7) | Pas d'entreprise renseignée | Renseigner mon entreprise (B) ou Ajouter mon SIRET (C) · Première facture, en mode test possible (D8) · Compte bancaire |
| Création d'entreprise (D) | Formule de création payée | Suivi du dossier en tête · Déclarer mon entreprise · le reste se débloque au SIRET |

## 5. Mini audit
| Élément | Simple | Complexe | N'existe pas encore | Jalon proposé |
|---|---|---|---|---|
| En-tête d'écran, app et web | `NavigationHeader` | | | J1 |
| Barre d'onglets mobile | | | Aucun composant DS : local, puis audit DS | J1 |
| Menu latéral web | | | Aucun composant DS : local, puis audit DS | J1 |
| Liste des premiers pas (étape, état fait, action) | `Item`, `Checkbox`, `Button` | Assemblage local « étape » | Composant « Checklist » à proposer au DS | J1 |
| Suivi du dossier de création | `ProcessStep` | | | J1 |
| Ligne d'essai Business | `Badge`, `Button` lien | | | J1 |
| Sélection des personas et de l'état (proto) | Dock du proto | | Outil local, recopié, hors DS | J1 |
| Architecture de navigation repensée | | Arbitrages produit (sections, onglets selon persona) | | J1 |
| Mode test sans SIRET (mention, envoi, exclusion du CA) | | Règles métier et API | N'existe pas | J1 pour l'accueil, la facture elle-même hors périmètre |
| Bascule premiers pas vers activité | | Règle de bascule (toutes faites ? ignorer ?) | | J1 |
| « À traiter » (factures en retard, déclarations) | `Item`, `Badge` | | | J2 |
| Chiffres du mois (montant, libellé, tendance) | `Card` | | Carte de chiffre : local, puis audit DS | J2 |
| Plafonds (micro) | | Jauge : `Slider` détourné interdit | Jauge à créer | J2 |
| Compte pro Swan sur l'accueil | | KYC, états d'ouverture | | J3 (hors J1, décision Romain) |
| Statut de l'entreprise exposé par l'API | | | N'existe pas (seul `isInCreation`) | À remonter à la tech |

## 6. Directions envisagées
Trois variantes en phase 2, comparées en page artifact (captures web et mobile, clair et sombre). Même contenu, axes différents :

| Direction | Axe | Pour | Contre |
|---|---|---|---|
| V1 · Liste sobre | Une liste de premiers pas pleine largeur, numérotée, une action par ligne | Lisible, rapide, très natif sur mobile | Peu de chaleur de marque |
| V2 · Prochaine étape en avant | Une carte « À faire maintenant » en tête (titre, pourquoi, bouton), les autres étapes repliées dessous | Une seule décision à la fois, rassurant pour un débutant | Cache la vue d'ensemble |
| V3 · Accompagné | Billy et un mot d'accueil en tête, progression « 2 sur 5 », étapes en cartes | Prolonge le ton de « Tout est prêt » | Risque de glisser vers le ludique (anti-référence) |

## 7. Décisions
| # | Décision | Raison | Décidé par |
|---|---|---|---|
| D1 | Sujet « accueil » : premier écran après l'onboarding, web et mobile | Choix du point de départ | Romain, 2026-10-23 |
| D2 | Pas de source (ticket, maquette) : description de Romain et app actuelle | Réponse de Romain | Romain, 2026-10-23 |
| D3 | Au premier jour, l'accueil sert d'abord aux premiers pas, puis laisse la place à l'activité | Réponse de Romain | Romain, 2026-10-23 |
| D4 | Périmètre J1 : accueil et coquille de navigation (onglets mobile, menu web) | Réponse de Romain | Romain, 2026-10-23 |
| D5 | L'accueil s'adapte à 7 personas : micro en SAP, micro en TVA, micro en TVA et SAP, micro sans rien, autre entreprise, rien, création d'entreprise | Réponse de Romain | Romain, 2026-10-23 |
| D6 | Pas de compte pro Swan sur l'accueil en J1 | Réponse de Romain | Romain, 2026-10-23 |
| D7 | « En cours d'immatriculation » (C) relève du persona « rien », avec l'étape « Ajouter mon SIRET » (Q5) | Réponse de Romain | Romain, 2026-10-23 |
| D8 | Sans SIRET, la première facture se prépare ; à l'envoi, on demande le SIRET ou on laisse continuer en mode test pour découvrir les fonctions (Q6) | Réponse de Romain | Romain, 2026-10-23 |
| D9 | La navigation (coquille) est repensée dans ce sujet, et non reprise telle quelle (Q7) | Réponse de Romain | Romain, 2026-10-23 |

## 8. Périmètre par jalon
Proposé, à confirmer :
- **J1** : proposition d'architecture de navigation et coquille (onglets mobile, menu web, sections vides) ; accueil « premiers pas » pour les 7 personas ; essai Business ; suivi du dossier de création (D) ; dock du proto pour choisir persona, essai et étapes faites ; web et app côte à côte, clair et sombre.
- **J2** : accueil en activité (« À traiter », chiffres du mois par persona, plafonds), et la bascule depuis les premiers pas.
- **J3** : compte pro Swan sur l'accueil (solde, ouverture), retour depuis une notification.
- Hors périmètre : contenu des autres sections (Facturation, Déclarations, Compte, Menu), parcours ouverts par les étapes (la facture, l'URSSAF, la déclaration de création), vraies API.

## 9. Critères d'acceptation
Web et mobile, clair et sombre.
- [ ] CA1 : chacun des 7 personas se choisit dans le dock et affiche ses premiers pas, dans l'ordre du tableau de la section 4.
- [ ] CA2 : l'accueil se lit d'un coup d'œil : au plus une action principale visible, 6 étapes au plus.
- [ ] CA3 : une étape se coche (« C'est déjà fait » ou action simulée) sans perdre sa place à l'écran, et le compteur suit.
- [ ] CA4 : création d'entreprise : le suivi en trois étapes est en tête, « Déclarer mon entreprise » en action principale.
- [ ] CA5 : essai Business : jours restants visibles, absent en version gratuite.
- [ ] CA6 : coquille : barre d'onglets native sur mobile (cibles de 44 px, onglet actif annoncé), menu latéral au clavier sur le web, retour en haut au réappui de l'onglet Accueil (D-12461).
- [ ] CA7 : uniquement des composants `ui/` et des tokens ; chaque écart dans `audit-ds.md` ; rien importé de `onboarding/`.
- [ ] CA9 : mode test : un persona sans SIRET voit sur l'accueil qu'il est en mode test et comment en sortir.
- [ ] CA8 : aucun texte avec tiret cadratin ou demi-cadratin, aucun émoji dans l'interface.

## 10. Challenge
Questions posées et réponses (2026-10-23) :
- Q1 rôle au premier jour : premiers pas (D3).
- Q2 périmètre : accueil et coquille (D4).
- Q3 adaptation : 7 personas (D5).
- Q4 compte pro : pas en J1 (D6).

Questions ouvertes :
- Q5 : persona de C : « rien » avec SIRET (D7).
- Q6 : facture sans SIRET : SIRET à l'envoi, ou mode test (D8). Règles du mode test (mention, envoi, CA) à confirmer avec le PM.
- Q7 : navigation repensée dans ce sujet (D9).
- Q9 : mode test, règles proposées en section 4 (mention « Facture d'essai, sans valeur », pas d'envoi au client, hors CA) : à valider avec le PM.
- Q8 : la liste des premiers pas peut-elle se masquer avant la fin ? Aujourd'hui « Ignorer la liste » après 30 jours. Proposition : se replie dès le début, se masque après 30 jours (comme aujourd'hui).

Grilling (`templates/grilling.md`) :
- Besoin : utilisateur au premier jour, juste après « Tout est prêt » ; échec = un accueil qui ressemble à un tableau de bord vide ou qui liste 8 tâches administratives d'un coup.
- Standards web : URL `/revamp/accueil` partageable ; persona dans l'URL pour partager un cas ; menu latéral au clavier.
- Standards mobile : barre d'onglets native, retour en haut au réappui (D-12461), étapes en zone de pouce, chaque étape ouvre un écran en pile.
- Faisabilité : statut de l'entreprise et persona à exposer par l'API ; étapes et états faits déjà fournis par `getGuideSteps`.
- Accessibilité : état fait d'une étape porté par l'icône et le texte, pas la couleur seule ; compteur annoncé.
- Cas limites : prénom long, toutes les étapes faites, essai à 1 jour, essai fini (`TrialEndedHandler` hors accueil), compte Google sans prénom.
- Textes : vocabulaire Abby (facture, déclaration, encaissement), pas de jargon (« PDP » devient « facturation électronique »).

Impeccable : `shape` fait (ce contrat sert de brief). `critique` évalue une surface construite (deux évaluations sur l'écran rendu) : pas de cible sur un contrat. Proposé : la lancer sur les trois variantes au début de la phase 2, avant le choix.

## 11. Clôture (phase 4)
