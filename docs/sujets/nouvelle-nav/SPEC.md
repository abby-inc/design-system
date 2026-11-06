# Abby — Prototype nouvelle navigation

Spec de départ pour Claude Code. À placer à la racine du projet (ou à renommer en `CLAUDE.md` pour la partie « Règles »).

---

## 1. Objectif

Construire un **prototype interactif** de la nouvelle version d'Abby, pour itérer vite sur l'expérience et la montrer (Corentin, marketing, tests utilisateurs).

Ce n'est **pas** un produit :
- pas de backend, pas d'authentification, pas d'appels réels à Swan, Bridge ou la facturation électronique ;
- les données vivent dans le navigateur ;
- on privilégie la vitesse d'itération à la robustesse.

**Hors périmètre de cette première version** : le chat / l'IA, l'onboarding d'inscription, le mobile, l'e-reporting, les Analyses détaillées, les Paramètres détaillés.

---

## 2. Stack

- ~~React + TypeScript + Vite, routing avec React Router.~~ **Décision du 6 nov. 2026 : le proto vit dans le repo du design system** (`src/app/(protos)/nouvelle-nav/`), en Next.js, sur sa propre branche `proto/nouvelle-nav`. Il utilise la dernière version des composants. La branche ne part pas en ligne : seul `main` se déploie.
- **Composants : le design system `github.com/gregcha/design-system`** (voir §3). Aucun composant d'interface recodé à la main s'il existe dans le DS.
- **État** : un store unique (équivalent Zustand, `_data/store.ts`) qui parle à un **backend simulé** (`_backend/`).
- **Backend simulé** (décision du 6 nov. 2026) : un faux serveur dans le navigateur, avec des routes REST (`POST /invoices/:id/send`, `POST /webhooks/einvoicing/:id/paid`…), une base persistée dans `localStorage`, de la latence et des erreurs réglables depuis le panneau de démo, et un journal des appels. Pour brancher un vrai backend : remplacer `_backend/client.ts` par des `fetch` vers les mêmes routes.
- Desktop uniquement (≥ 1280 px). Langue : français, tutoiement.

---

## 3. Design system

**Étape 0, avant tout écran :**
1. Ajouter le DS comme dépendance (package, submodule ou alias local selon la façon dont le repo est construit).
2. Lire le repo et produire `docs/ds-inventory.md` : liste des composants disponibles, leurs props principales, les tokens (couleurs, typo, espacements).
3. Identifier les **manques** par rapport aux besoins du proto (liste §8). Ne pas les inventer silencieusement : les lister dans `docs/ds-gaps.md`, puis créer des composants provisoires dans `src/components/proto/`, clairement nommés, construits avec les tokens du DS.

**Règles :**
- Les écrans n'importent que depuis le DS ou `src/components/proto/`. Pas de style inline ponctuel pour contourner un composant.
- Si un composant du DS a un défaut, on le note dans `docs/ds-gaps.md` plutôt que de le patcher dans le proto.
- Les wireframes du canevas Claude sont une **référence de structure et de contenu**, pas de style : le rendu vient du DS.

---

## 4. Architecture

```
src/
  data/
    types.ts         # modèles (§5)
    store.ts         # état + actions, persisté
    scenarios/       # jeux de données de départ (§6)
  app/
    layout/          # Sidebar, TopBar, AppShell
    routes.tsx
  features/
    inbox/
    facturation/
    comptes/
    documents/
    accueil/
  components/proto/  # composants manquants du DS (provisoires)
  debug/             # panneau de démo (§7)
docs/
  ds-inventory.md
  ds-gaps.md
```

**Règle d'or** : les écrans ne lisent et n'écrivent les données **que via le store**. Le store n'écrit que via l'API du backend simulé. Toute logique métier (créer une transaction à venir quand une facture est acceptée…) vit **dans le backend simulé** (`_backend/server.ts`), jamais dans un composant. Les lectures calculées (soldes, lignes de livre) sont dans `_data/selectors.ts`.

Arborescence réelle (dans le DS) :

```
src/app/(protos)/nouvelle-nav/
  _backend/   server.ts (routes + règles §9), client.ts (latence, erreurs, journal)
  _data/      types.ts, store.ts, selectors.ts, format.ts, scenarios/
  _layout/    sidebar.tsx, top-bar.tsx, app-shell.tsx, routes.ts
  _features/  accueil, inbox, facturation, comptes, documents
  _ui/        composants provisoires (ds-gaps.md)
  _debug/     panneau de démo
  <routes Next> boite/, facturation/, comptes/[id]/, documents/[id]/, analyses/, parametres/
docs/sujets/nouvelle-nav/  SPEC.md, ds-inventory.md, ds-gaps.md
```

---

## 5. Modèle de données

```ts
type AccountType = 'manual' | 'pro' | 'bridge'

interface Account {
  id: string
  type: AccountType
  name: string            // "Saisie manuelle", "Compte pro", "[Banque]"
  iban?: string           // pro et bridge
  createdAt: string
}

interface Transaction {
  id: string
  accountId: string
  date: string
  label: string
  amount: number          // positif = entrée, négatif = sortie
  status: 'upcoming' | 'booked'
  category?: string
  categorySuggested?: string
  categoryConfirmed: boolean
  hasReceipt: boolean
  invoiceId?: string      // si liée à une facture
}

interface Invoice {
  id: string
  number?: string         // absent tant que brouillon
  clientId: string
  date?: string
  amountTTC: number
  status: 'draft' | 'sent' | 'accepted' | 'refused' | 'payment_pending' | 'paid'
  refusalReason?: string
  receivingAccountId?: string  // déduit du RIB de la facture
}

interface Contact { id: string; name: string; kind: 'client' | 'supplier' }

interface InboxEvent {
  id: string
  createdAt: string
  source: 'facturation' | 'comptes' | 'profil'
  kind: 'invoice_accepted' | 'invoice_refused' | 'invoice_paid'
      | 'transactions_to_confirm' | 'receipts_missing' | 'profile_incomplete'
  refId?: string          // facture ou lot concerné
  read: boolean
  done: boolean
}

interface GeneratedDocument {
  id: string
  kind: 'livre_recettes' | 'livre_achats' | 'tva' | 'attestation' | 'recap_annuel'
  period: string
}

interface Plan { tier: 'free' | 'pro' }
```

Les documents comptables **ne stockent pas leurs lignes** : elles sont calculées à partir des transactions `booked` et catégorisées (entrées → livre des recettes, sorties → livre des achats).

---

## 6. Scénarios de départ

Chargeables depuis le panneau de démo, avec un bouton « Réinitialiser ».

| Scénario | Contenu |
|---|---|
| **Nouvel utilisateur** | Seul le compte en saisie manuelle existe, vide. Aucune facture. Plan Free. |
| **Freelance avec compte pro** | Compte manuel + compte pro. ~30 transactions dont 8 avec catégorie suggérée non confirmée et 5 sans justificatif. 6 factures dans tous les statuts. Plan Pro. |
| **Commerçant en saisie manuelle** | Compte manuel avec ~20 transactions (ventes marché, achats). 2 factures. Plan Free. |
| **Multi-comptes** (ajout) | Le freelance, plus deux banques (BNP Paribas, Qonto) et des espèces en saisie manuelle. Plan Business. Montre la vue agrégée. |

Données factices réalistes mais explicitement fictives (« Atelier Démo », « Café Fictif »…).

---

## 7. Panneau de démo

Panneau flottant, ouvrable par raccourci (`⌘ + .`), invisible par défaut. Il simule tout ce qui viendrait de l'extérieur :

- **Scénario** : charger un scénario, réinitialiser.
- **Plan** : basculer Free / Start / Pro / Business.
- **Facturation électronique** : pour une facture envoyée, déclencher « Acceptée », « Refusée (avec motif) », « Paiement en cours », « Payée ».
- **Banque** : « Synchroniser N nouvelles transactions » sur le compte pro ou Bridge.
- **Boîte de réception** : générer le digest « transactions à confirmer » de la semaine.

Chaque action passe par le store et produit les mêmes effets que si l'événement était réel (voir §9).

---

## 8. Écrans

### 8.1 Layout global
- **Sidebar** : Accueil, Boîte de réception (badge non lus), Facturation, Comptes, Documents, Analyses ; en bas Paramètres et menu utilisateur.
- **Top bar** : titre de la section, recherche (non fonctionnelle), actions de la page.

### 8.2 Accueil (minimal pour cette V1)
Une grille de cartes résumé, une par section, chacune cliquable vers la section : nombre d'événements à traiter, factures en attente de paiement, solde des comptes, derniers documents générés. Pas de graphique pour l'instant.

### 8.3 Comptes et transactions (refonte du 6 nov. 2026, détail dans `transactions.md`)
**Principe : la vue Transactions concentre toute la compta.** Sources : projet Linear « Compte pro » (D-4810, D-5626, D-13843) et existant Abby (D-13429).

- **Trois sources** : 1 compte pro (dès Start), N banques Bridge (1 en Pro, plusieurs en Business), 1 compte en saisie manuelle (toujours gratuit, toujours là).
- **Compte actif** : un compte qui sert. Le compte manuel ne compte que s'il est activé (« Saisir à la main ») ou s'il porte des transactions.
- **Pas de navigateur de comptes inutile** : le nom du compte, dans le titre, ouvre un menu. Avec un seul compte actif, ce menu ne propose que « Ajouter un compte » : rien ne prend de place. Pas de colonne « Mes comptes ».
- **Vue agrégée « Tous les comptes »** dès deux comptes actifs : toutes les transactions mélangées, chaque ligne dit son compte. Le solde affiché additionne les soldes de tous les comptes, saisie manuelle comprise (décision de Grégoire, 6 nov.). C'est la vue par défaut à partir de deux comptes.
- **Renommer le compte manuel** : un crayon à côté de son nom (« Caisse », « Espèces marché »…). Les autres comptes gardent le nom de leur banque.
- **Point de départ** (aucun compte actif) : « Ta compta part de tes transactions », trois choix (compte pro recommandé, banque, saisie manuelle). Chaque choix gère son plan : invitation à passer au bon plan si besoin.
- **En-tête** : sélecteur de compte et solde, sans sous-titre. **Aucun bouton à côté du solde** : l'action principale (« Effectuer un virement » sur le compte pro, « Ajouter une transaction » sur le compte manuel ou la vue agrégée) est dans la barre du haut.
- **Onglets** : compte pro : Transactions, Virements, Cartes, RIB ; banque : Transactions, RIB (avec « Déconnecter cette banque ») ; manuel et vue agrégée : pas d'onglet.
- **Virements, Cartes, RIB du compte pro** : reconstruits à l'identique des jalons Wires, Cards et RIB Management du projet Linear « Compte pro » et de leurs écrans desktop Figma. Specs extraites : `compte-pro-virements.md`, `compte-pro-cartes.md`, `compte-pro-rib.md` (textes exacts, sources, points flous). La validation Swan (SCA) est simulée par un écran « Consultez votre téléphone » ; les événements Swan (virement exécuté ou rejeté, carte expédiée, blocages, fraude, annulation) se déclenchent depuis le panneau de démo.
- **En-tête de compte** : sélecteur de compte (nom + solde de chaque compte, coche sur le compte affiché, « Tous les comptes » dès deux comptes), sans sous-titre. « Renommer ce compte » est rangé dans le menu du sélecteur ; tous les comptes se renomment librement.
- **Liste** : groupée par jour, « À venir » en tête (icône horloge, non cliquable). Colonnes : libellé (et tiers, moyen de paiement, compte), catégorie, TVA, justificatif, montant. Recherche par libellé, tiers ou montant. Filtres : Toutes, À catégoriser (n), Sans justificatif (n). Fin de liste : « Tout y est ».
- **Catégorie modifiable dans le tableau** : la pastille ouvre le sélecteur de catégories (suggestion d'Abby en tête), un choix enregistre. Une transaction ventilée ou verrouillée se modifie dans le détail.
- **Abby remplit seule, sans rien demander** (`_backend/ai.ts`) : catégorie et TVA (ventilation comprise), fournisseur ou client deviné du libellé, justificatif quand la transaction encaisse une facture (plus tard : facture électronique reçue). Ce qu'elle pose compte tout de suite dans la compta : **aucune confirmation obligatoire**, l'utilisateur peut le laisser tel quel. Chaque bloc rempli par Abby porte un tag « Suggérée » (avec sa source) tant que l'utilisateur n'y a pas touché. Ce qu'elle ne reconnaît pas reste « À catégoriser ».
- **Pas de bandeau de suggestions dans la liste** : l'invitation à vérifier passe par la Boîte de réception (digest « Abby a catégorisé n transactions », avec « C'est bon » et la catégorie modifiable dans le tableau).
- **Détail (panneau à droite)**, structuré en deux temps :
  - **contexte**, sans cadre ni mention de verrouillage : montant, libellé, puis une ligne « date · moyen de paiement · compte » ;
  - **ce sur quoi on agit**, sans titre « Comptabilité », du plus stable au plus variable, blocs séparés par un filet :
    1. **Justificatif** en premier : une zone « Déposer un justificatif » ; Abby le lit (fournisseur, lignes, TVA) et préremplit les blocs suivants, sans écraser ce que l'utilisateur a choisi. Un libellé illisible (CB SUMUP *ETAL) devient lisible grâce au ticket. La facture encaissée est rattachée ici (tag « Ajouté par Abby »).
    2. **Fournisseur ou Client** : facultatif, choisi dans les contacts, deviné par Abby ; un nom nouveau rejoint les contacts.
    3. **Catégorie / Ventilation** en dernier, parce que c'est le bloc qui grandit : chaque ligne de ventilation est une carte (catégorie, montant TTC, TVA), « Ajouter une ligne » sous la liste, écart signalé ;
  - **une suggestion se signale une fois, sur le bloc** (tag « Suggérée » + sa source : d'après le libellé, le justificatif ou la facture), jamais en plus sur chaque champ ;
  - « Enregistrer » ne s'active que si quelque chose a changé ; flèches précédente / suivante ; compte manuel : « Supprimer ».
- **Sous le plan Pro** (compte pro ou banque) : la liste reste complète. Une transaction jamais catégorisée montre l'encart « Comptabilité automatisée avec le plan Pro » ; une transaction déjà catégorisée s'affiche en lecture seule avec « Modifiable avec le plan Pro ». Justificatifs consultables, ni ajout ni retrait.
- **Ajout manuel** (modale, compte manuel uniquement) : entrée / sortie, montant, date, libellé, catégorie, justificatif facultatif.

### 8.4 Facturation
- Sous-sections : **Documents de vente** (onglets Factures / Devis / Avoirs), **Contacts**, **Articles**.
- **Pas de sélecteur de statut manuel.** Seul l'état brouillon est piloté par l'utilisateur ; une fois envoyée, le statut n'évolue que par les événements (panneau de démo).
- Liste des factures : numéro, client, date, montant, statut.
- Détail d'une facture : timeline du cycle de vie (Créée → Envoyée → Acceptée → Paiement en cours → Payée, ou Refusée), compte de réception.
- **Création de facture** : formulaire simple (client, lignes, échéance, compte de réception), puis « Envoyer » → statut `sent`.
- Devis, Avoirs, Contacts, Articles : listes simples pour cette V1, création de devis et d'avoir hors périmètre.

### 8.5 Boîte de réception
- Liste chronologique des événements, groupés (Aujourd'hui / Cette semaine / Plus tôt), avec filtre Tout / À faire.
- Chaque événement indique sa section d'origine. Sélectionner un événement ouvre son détail à droite avec **l'action à faire** :

  | Événement | Détail | Actions |
  |---|---|---|
  | Facture acceptée | Facture, date de paiement attendue, compte | Voir la facture |
  | Facture refusée | Motif du client | Corriger et renvoyer, Voir la facture |
  | Facture payée | Montant, transaction rapprochée | Voir la transaction |
  | Transactions à confirmer | Tableau des transactions avec catégorie proposée, cases à cocher | Confirmer la sélection, Ouvrir dans Comptes |
  | Justificatifs manquants | Liste des transactions sans justificatif | Déposer des justificatifs |
  | Profil incomplet | — | Compléter |

- Traiter l'action marque l'événement `done`.

### 8.6 Documents
- **Grille de documents générés** (livre des recettes, livre des achats, TVA, attestation, récapitulatif annuel), filtrable par année. Aucun document ne se crée à la main.
- **Consultation** : aperçu du document (rendu HTML façon page), et à droite : Télécharger (faux), Exporter (faux), Envoyer à mon comptable (faux). Message : « Une ligne à corriger ? Modifie la transaction dans Comptes. » Chaque ligne renvoie à sa transaction.
- Dossiers personnels et upload : hors périmètre V1.

### 8.7 Analyses, Paramètres
Pages vides avec titre et « Bientôt disponible » pour cette V1.

---

## 9. Règles métier (appliquées par le backend simulé, `_backend/server.ts`)

1. **Seul le compte en saisie manuelle permet d'ajouter une transaction.** Les comptes pro et Bridge sont alimentés par synchronisation.
2. Le compte en saisie manuelle **existe toujours**, créé par défaut, gratuit. Il ne se supprime pas.
3. **Facture acceptée** → crée une transaction `upcoming` sur le compte de réception de la facture (RIB connu → compte pro ou Bridge ; sinon → compte manuel) + un événement dans la Boîte de réception.
4. **Facture payée** → la transaction `upcoming` passe en `booked`, catégorie de vente posée, liée à la facture, **facture jointe comme justificatif par Abby** + événement.
5. **Facture refusée** → événement avec motif ; la facture reste refusée tant qu'elle n'est pas corrigée (corriger la remet en brouillon).
6. **Synchronisation bancaire** → nouvelles transactions `booked`. Si le plan ouvre la compta du compte, Abby les remplit (catégorie, TVA, fournisseur) : c'est acquis, sans confirmation ; les champs gardent une marque `ai` jusqu'à ce que l'utilisateur les touche. Le digest hebdomadaire invite à vérifier, sans obligation.
7. **Livres comptables** = transactions `booked` + catégorie confirmée. Entrées → livre des recettes, sorties → livre des achats. Calculés, jamais saisis.
8. **Plans** (`_data/plans.ts`) : compte pro ouvrable dès Start, et toujours utilisable ensuite ; synchronisation bancaire : 1 banque en Pro, plusieurs en Business ; compta (catégorie, ventilation, TVA, justificatif, perso) d'un compte pro ou bancaire dès Pro, en lecture seule en dessous ; le compte manuel reste toujours utilisable.
9. **Un seul compte pro.** Le compte manuel s'active (« Saisir à la main ») mais ne se crée ni ne se supprime ; seul lui se renomme (40 caractères au plus).
10. **Transaction bancaire verrouillée** : libellé, date, montant et moyen de paiement viennent de la banque et ne se modifient pas. Seule une transaction manuelle se supprime.
11. **Ventilation** : la somme des lignes doit égaler le montant de la transaction. Chaque ligne est une ligne de livre.
12. **Catégories personnelles** : leurs lignes n'entrent pas dans les livres ; une transaction entièrement perso ne demande ni TVA ni justificatif. Apport personnel, Emprunt et Caution reçue (famille pro) restent aussi hors des livres.
13. ~~Transactions similaires~~ : retiré le 6 nov. (rapprochement automatique traité plus tard).

---

## 10. Ordre de construction

Une étape = une session Claude Code = un commit. Valider visuellement avant de passer à la suivante.

1. Projet + intégration DS + `docs/ds-inventory.md` / `ds-gaps.md`.
2. Layout global (sidebar, top bar, routes, pages vides).
3. Store, types, scénarios, panneau de démo (sans écran métier).
4. Comptes : point de départ, compte manuel, ajout manuel.
5. Comptes : compte pro, détail transaction, règle Free/Pro.
6. Facturation : liste, détail, création + envoi.
7. Boîte de réception + branchement des événements (§9).
8. Documents : grille + consultation.
9. Accueil.

Plus tard, chacune dans sa propre itération : mode test global, chat qui agit, onboarding de la section Comptes, e-reporting, dossiers personnels dans Documents.

---

## 11. Règles pour Claude Code

- Lire cette spec et `docs/ds-inventory.md` avant chaque session.
- Ne modifier que ce que l'étape demande. Pas de refacto opportuniste d'écrans déjà validés.
- Toute nouvelle règle métier va dans le backend simulé (`_backend/server.ts`) **et** dans §9 de cette spec.
- Ne jamais modifier `src/components/ui/`, `tokens.css`, `nav.ts` ni `TRAVAUX.md` depuis ce proto : les manques vont dans `ds-gaps.md`.
- Copy en français, tutoiement, phrases courtes. Montants au format `1 234,56 €`, dates au format `12 nov. 2026`.
- Après chaque étape : lancer l'app, vérifier les écrans touchés, lister ce qui reste approximatif.
