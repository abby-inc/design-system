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

Données factices réalistes mais explicitement fictives (« Atelier Démo », « Café Fictif »…).

---

## 7. Panneau de démo

Panneau flottant, ouvrable par raccourci (`⌘ + .`), invisible par défaut. Il simule tout ce qui viendrait de l'extérieur :

- **Scénario** : charger un scénario, réinitialiser.
- **Plan** : basculer Free / Pro.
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

### 8.3 Comptes
**Principe : on regarde un compte à la fois. Pas de vue « tous les comptes ».**

- **Point de départ** (tant qu'aucune transaction et aucun compte connecté) : écran plein « Ta compta part de tes transactions » avec trois choix :
  - Ouvrir un compte pro Abby → simule l'ouverture (crée le compte pro, vide).
  - Connecter ma banque → simule une connexion Bridge (crée le compte avec quelques transactions). Marqué Pro.
  - Saisir mes transactions à la main → mène au compte manuel.
- **Sous-navigation « Mes comptes »** à gauche : liste des comptes + « Ajouter un compte ».
- **En-tête de compte** : nom, sous-titre (IBAN ou « Ajout à la main »), solde, action principale.
- **Onglets selon le type :**

  | Type | Onglets | Action principale |
  |---|---|---|
  | Saisie manuelle | Transactions | Ajouter une transaction |
  | Compte pro | Transactions, Virements, Cartes, RIB | Faire un virement |
  | Bridge | Transactions, RIB | — |

  Virements, Cartes et RIB : écrans statiques simples pour cette V1.
- **Liste des transactions** : date, libellé, catégorie (suggérée visuellement distincte de confirmée), justificatif, montant. Les transactions `upcoming` apparaissent en tête, groupées « À venir ».
- **Détail d'une transaction** (panneau latéral) : catégorie (avec suggestion pré-sélectionnée), dépôt de justificatif (faux upload : on marque juste `hasReceipt`), bouton Confirmer.
- **Ajout manuel** (modale, compte manuel uniquement) : entrée / sortie, montant, date, libellé, catégorie, justificatif facultatif.
- **Règle Pricing** : en Free, catégoriser une transaction pro ou Bridge est bloqué (cadenas + message « Disponible avec Pro »). Le compte manuel reste toujours utilisable.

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
4. **Facture payée** → la transaction `upcoming` passe en `booked`, catégorie « Ventes » confirmée, liée à la facture + événement.
5. **Facture refusée** → événement avec motif ; la facture reste refusée tant qu'elle n'est pas corrigée (corriger la remet en brouillon).
6. **Synchronisation bancaire** → nouvelles transactions `booked` avec catégorie suggérée non confirmée. Elles alimentent le digest « à confirmer » au lieu d'un événement par transaction.
7. **Livres comptables** = transactions `booked` + catégorie confirmée. Entrées → livre des recettes, sorties → livre des achats. Calculés, jamais saisis.
8. **Free** : catégoriser pro et Bridge bloqué ; tout le reste accessible.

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
