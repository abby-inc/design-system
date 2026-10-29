# Existant Abby : comptes, transactions, documents, notifications, plans

Recherche en lecture seule dans `/Users/romainleboss/work/abby`. Périmètre : `apps/webapp` (web v2 Nuxt, cible), `apps/mobile` (Expo), `apps/api` (plans, banque, notifications), `apps/app` (legacy, uniquement quand c'est le seul endroit). Les chemins sont relatifs à `/Users/romainleboss/work/abby`. Les textes d'interface sont cités tels qu'écrits dans le code.

Légende : [V] vu dans le code, [?] non trouvé ou à vérifier.

---

## 0. Repères

- Web v2 = `apps/webapp/app/pages/...`. `apps/app/pages/...` est l'ancienne app : elle redirige vers la v2 (`useRedirectToWebappV2()` dans `apps/app/pages/settings/index/accounting/v2/banks.vue`).
- Menu latéral v2 : `apps/webapp/app/components/abby/drawer/AbbySidebarFeaturesMenu.vue`. Comptabilité : Livres comptables (`/accounting/books`), Transactions (`/accounting/v2/operations`), Justificatifs en attente (`/accounting/attachments`), Déclarations (`/accounting/declarations`), Fournisseurs (`/accounting/providers`), Attestations fiscales (`/accounting/certificates`). Facturation : Factures (`/billing/documents/invoices`, onglets Émises / Reçues), Devis, Bons de commande, Avoirs (`/billing/documents/assets`), Articles, Clients. Plus : Exports (`/more/exports`), API et intégrations, Parrainage.
- Outils (`apps/webapp/app/components/abby/drawer/AbbySidebarToolsMenu.vue`) : « Facturation électronique » mène à `/settings/billing/e-invoicing` si un enregistrement existe ou si le mandat PDP est signé, sinon à `/electronic-billing`.
- Mobile : navigation banque dans `apps/mobile/src/navigation/navigators/BankNavigator.tsx` ; déclarations dans `DeclarationNavigator.tsx`.

---

## 1. Comptes et transactions

### 1.1 Comptes bancaires (listing)

**Web v2**
- Page principale : `apps/webapp/app/pages/accounting/v2/operations.vue`, titre HeadPage « Transactions ». Si aucun compte synchronisé : carte d'accueil « Un suivi simple et efficace de la trésorerie » avec « Connecter mon compte » (vers `/settings/accounting/v2/banks`) et « Comment ça marche ? ». Si le compte est bloqué ou que l'accès manque : overlay « Reprenez votre compta ! » ou « Connectez plusieurs comptes bancaire » (sic), CTA `MarketingPlanButton` sur ACCOUNTING_BANKING_SYNCHRONIZATION.
- Sélecteur de compte : `apps/webapp/app/components/accounting/bank/cards/BankAccountSelector.vue` et `lists/BankAccountSelectorLine.vue` (logo banque ou carré gris, nom du compte, solde via `AbbyAmountLabel`).
- Réglages banques : `apps/webapp/app/pages/settings/accounting/v2/banks.vue` (titre « Banques », bouton « Ajouter un compte », aide « Historique des transactions », « Pourquoi je dois reconnecter ma banque ? », « Comment supprimer mon compte bancaire ? »). Une carte `BankConnector` par banque (`cards/BankConnector.vue`, `lists/BankConnectorLine.vue`).
- Actions sur une banque : « Archiver cette banque » (confirmation : la banque est déconnectée, les transactions ne seront plus mises à jour, archivage non réversible), suppression via `useRemoveBankItem`.
- Ajout de compte : `openBankConnect()` vérifie la feature. Si un compte non archivé existe : ACCOUNTING_UNLIMITED_BANKING_SYNCHRONIZATION, sinon ACCOUNTING_BANKING_SYNCHRONIZATION. Sans accès, modale plans. Sinon `guideStore.openBankSynchroModal()` (`components/accounting/bank/modals/BankSynchronizeAccountModal.vue`).
- Galerie de banques : `components/accounting/settings/lists/AccountingBankGallery.vue`.
- Fournisseur : Bridge (API : `apps/api/src/module/contexts/bank/infrastructure/adapter/bridgeBank.adapter.ts`, webhooks `bankWebhook.controller.ts`).
- Pas de carte « Compte pro » ni de mention Swan trouvée dans `apps/webapp/app` [?]. Le compte pro n'existe donc pas encore côté web v2.

**Mobile**
- Écran Compte (`apps/mobile/src/screens/bankScreen/`) : sous-dossiers `list/`, `management/`, `connection/`, `detail/`, `association/`, `categorization/`, `accountPresentation/`.
- Gestion : `management/BankManagementScreen.tsx`, titre « Mes banques », action « Ajouter une banque », suppression « Supprimer {{bankName}} ? » (les transactions importées depuis cette banque seront supprimées de la comptabilité).
- Connexion : `connection/` : `BankListModal`, `PopularBanksGrid` (« Populaires »), « Comptes disponibles », `ConnectedAccountsList`, `SyncDatePickerModal` (« Importer les transactions depuis », conseil « Pour une comptabilité complète, importez depuis le 1er janvier »), `SyncSuccessModal` (« Compte synchronisé ! »), `SecurityInfoModal` (lecture seule, DSP2).
- Sélecteur de compte : « Sélectionner un compte », « Rechercher un compte... », lien « Gérer mes comptes bancaires ».

### 1.2 Onglets par type de compte

- Il n'y a pas d'onglets par type de compte. Le type se gère par filtre (Pro / Perso).
- Mobile : `apps/mobile/src/screens/bankScreen/list/components/BankTabView.tsx` affiche deux onglets : « Transactions » (par défaut) et « Compte pro » (présentation). Titres de l'écran : « Compte ».
- Web v2 : aucun onglet sur la page Transactions. Les onglets « Émises / Reçues » concernent les factures (voir section 2).

### 1.3 Liste des transactions

**Web v2** (`apps/webapp/app/components/accounting/transactions/`)
- Liste : `lists/TransactionList.vue`, groupes par jour (`lists/TransactionsGroup.vue`), chaque ligne est `cards/InlineTransaction.vue`. Ce n'est pas un tableau : une ligne affiche le libellé, le montant, et les indicateurs (catégorie, TVA, justificatif).
- Recherche : `inputs/TransactionSearchInput.vue`. Filtres : `inputs/TransactionFilterSection.vue` et `panels/TransactionFilterSidePanel.vue` : intervalle de dates, montant minimum / maximum, Pro / Perso (« Tous », « Pro », « Perso »), justificatif (« Tous », « Avec », « Sans »).
- Annotation : carte « TransactionAnnotateAccountCard » (compteur de transactions à annoter, bascule `toAnnotate`).
- Fin de liste : « Tout y est 👌 ».
- Vide : `cards/TransactionAbbyBot.vue` (mascotte Abby, animation de chargement uniquement : pas de catégorisation IA ici).

**Détail** (`modals/TransactionDetailedModal.vue`) : champs « Libellé », « Date », « Montant TTC », « Moyen de paiement », « Type », « Fournisseur », « Justificatif » (bouton pièce jointe), « Document(s) associé(s) » (numéros de factures). Verrou : tooltip « Transaction verrouillée ». Ventilation : `forms/TransactionVentilationForm.vue` ; si la somme diffère : « Différence entre le montant de la transaction et la ventilation ».

**Mobile** (`apps/mobile/src/screens/bankScreen/detail/`)
- Détail : `components/BankDetailContent.tsx`, `BankDetailInformation.tsx`, `BankDetailFooter.tsx`, `BankVentilation.tsx`, `OperationTypeSection.tsx`, `PaymentMethodSection.tsx`, `ModalTransactionTax.tsx`, `ModalTransactionImport.tsx`, `ModalTransactionVentilationZero.tsx`.
- Sur la transaction : « Ajouter une ventilation », « Enregistrer la ventilation », « Transaction mise à jour », « Mode de paiement », « Fournisseur » (« Nouveau fournisseur »), « Remboursement », « Vente », « Achat », « Avoir ».
- Liste vide : « Aucune transaction », « Les transactions apparaissent ici. » ; filtres : « Effacer les filtres » ; recherche : « Libellé ou montant... ».
- Ligne livre : « La transaction sera ajoutée au livre des achats » / « Informations manquantes pour ajout au livre des achats ».

### 1.4 Catégorisation

- Qui propose : aucune proposition automatique visible dans le code v2 [?]. Le marketing parle de « Catégorisation (avec IA) des dépenses et revenus » (`operations.vue`) et « Catégorisation automatique des transactions » (aide), mais le code d'affectation n'a pas été localisé. Le choix est manuel : modale `components/accounting/_common/modals/AccountingAccountSelectionModal.vue`, menu `AccountingAccountListMenu.vue`.
- Règles de catégorisation (feature TRANSACTIONS_MANAGE_CATEGORIZATION_RULES, plan Business) : `apps/webapp/app/components/accounting/categorizationRule/` (`CategorizationRuleTable.vue`, `CategorizationRuleModal.vue`). Titres : « Ajouter une règle de catégorisation » / « Modifier la règle de catégorisation ». Flux « Catégoriser une transaction » : `pages/accounting/...` via `composables/accounting/bank/action/useOpenTransactionSelectionCategoryModal.ts`.
- Mobile : `categorization/BankToCategorized.tsx` (par catégorie), `BankToSubCategorized.tsx` (sous-catégories). Textes : « Catégories », « Organisez vos transactions », « Sous-catégories », « Choisissez la catégorie la plus adaptée », « Catégories manquantes », « Plusieurs catégories », « À catégoriser », « Classé ! ». Descriptions : `subcategoryDescriptions.ts` (ex. « Ressources Humaines » : Salaires, charges sociales, rémunérations ; « Déplacements » : Transports, repas, hébergement pro ; « Frais fixes » : Loyer, assurances, abonnements pro).
- Liste des catégories : `apps/mobile/src/constants/category.ts`, `apps/webapp/app/components/accounting/_common/icons/CategoryIcon.vue`. Source des comptes comptables : `AccountingAccountListMenu`, `getAccountingAccounts` (mobile).

### 1.5 TVA sur une transaction

- Web : `apps/webapp/app/components/accounting/transactions/lists/TransactionVATList.vue` (groupes de taux, lignes « 20% », « 10% »), `components/accounting/_common/buttons/AccountingVatButton.vue`.
- Mobile : `ModalTransactionTax.tsx` (« À choisir » = valeur par défaut, « TVA »), `getVatLabel.ts`.
- Plan : feature BILLING_VAT (Pro) et ACCOUNTING_TVA_DECLARATION (Pro) pour les déclarations (voir section 4).

### 1.6 Justificatifs

- Ajout / rattachement : depuis le détail (`modals/AttachmentTransactionModal.vue`, bouton `buttons/TransactionAttachmentButton.vue`, `AbbyAttachmentButton`).
- Page « Justificatifs en attente » (web) : `apps/webapp/app/pages/accounting/attachments.vue`. Titre « Vos justificatifs en attente », vide « Vous n'avez aucun justificatif en attente », CTA « Ajouter un justificatif ». Liste `components/accounting/bankAttachment/lists/BankAttachmentTable.vue` ; actions `menus/BankAttachmentActionMenu.vue` ; modales `modals/BankAttachmentFormModal.vue`, `BankAttachmentDeleteModal.vue`. Filtres `inputs/BankAttachmentsFilter.vue`.
- Cachet électronique : `components/accounting/_common/tooltips/AccountingAttachmentElectronicSealTooltip.vue` (feature ELECTRONIC_SEAL, Business).
- OCR : BILLING_BANK_ATTACHMENT_OCR (Business) ; modale OCR décrite dans le ticket D-3343 (fermé).
- Mobile : `screens/bankScreen/association/` (`ProofAssociationList.tsx`, `components/ProofCard.tsx`, `ProofFilters.tsx`, `ModalAddProofWithAssociation.tsx`). Textes : « Justificatifs manquants », « Ajouter un justificatif », « Prendre une photo », « Depuis la galerie », « Depuis mes fichiers », « Depuis mes justificatifs », « Justificatif ajouté », « Supprimer ce justificatif ? », « Conserver », « Choisir un justificatif ».
- État « manquant » : compteur « Justificatifs manquants » (mobile) et « Justificatifs en attente » (web, menu). Filtre « Avec / Sans » sur la liste web.

### 1.7 Actions (virement, RIB, cartes)

- Aucune action de virement, RIB ou carte trouvée dans les écrans compte web v2 et mobile banque [?]. Le compte pro (Swan) est censé porter ces actions, mais il n'est pas branché dans le web v2 et la mobile ne montre que la présentation (voir 1.8).
- Mobile : « Abby consulte vos transactions sans jamais pouvoir effectuer de virement. » (accès en lecture seule, `i18n/locales/fr/bank.ts`).

### 1.8 Compte pro (Swan) : états et emplacements

**Mobile** (`apps/mobile/src/screens/bankScreen/accountPresentation/`)

Carte de présentation (`hooks/useProAccountCardState.ts`, source waitlist + plan) :

| État | Badge / CTA affiché | Source |
|---|---|---|
| COMING_SOON | « Bientôt sur Abby » / « Bientôt disponible » (CTA désactivé) | défaut, statut SOON |
| WAITLIST | « Rejoindre la liste » | statut INVITED |
| ENROLLED | « Inscription confirmée » | ENROLLED + accès feature |
| UPGRADE_REQUIRED | « Obtenir » (passer à Abby Start) | inscrit ou accordé, sans accès BANKING_PRO_ACCOUNT |
| OPENING_AVAILABLE | « Ouvrir mon compte pro » | GRANTED + accès feature |

Statut Swan (`hooks/useProAccountStatus.ts`, appelle `resolveAccess` uniquement pour OPENING_AVAILABLE) :

| Statut | Badge | Titre | CTA |
|---|---|---|---|
| ACTIONS_REQUIRED (onboarding Valid/Invalid, ou finalisé avec vérif NotStarted / WaitingForInformation / inconnue) | « Actions requises » | « Votre compte n'est pas encore activé » | « Finaliser l'ouverture du compte » |
| VERIFICATION_IN_PROGRESS (finalisé, vérif Pending) | « En cours de vérification » | idem | « Suivre ma demande » (délai indiqué : moins de 72h ouvrées) |
| REFUSED (vérif Refused) | « Demande refusée » | « Votre demande n'a pas pu aboutir » | « Contacter le support » |
| ACTIVE (vérif Verified) | « Compte actif » | « Votre compte pro est actif » | « Compte pro actif » (désactivé) |
| NONE | carte de présentation | | |

Redirection : « Redirection vers Swan » / « Votre compte pro est géré par Swan, établissement de monnaie électronique agréé. » Textes : `apps/mobile/src/i18n/locales/fr/accountPresentation.ts`. Titre d'écran : « Un compte pro qui parle à votre compta ».

**Web v2** : aucune trace (pas de « Swan », « compte pro » ou KYC dans `apps/webapp/app`) [V négatif]. Le sujet est dans `apps/app` (legacy) : `components/accounting/bank/cards/BankHomeCard.vue`, `composables/accounting/bank/action/useHasAccessToBankSynchronization.ts` (synchronisation, pas Swan).

**Waitlist** : statut waitlist via `GET /v2/waitlist/pro-account/status` (commentaire `useProAccountCardState.ts`). Admin : ticket D-12986 (dashboard-v2 waitlist Compte Pro).

---

## 2. Documents

### 2.1 Livres

- Livre des recettes : `apps/webapp/app/pages/accounting/books/index/incomes.vue`, composants `components/accounting/incomeBook/` (`IncomeBookItemModal.vue` : « Nouvelle recette », « Enregistrer et ajouter une autre entrée », « Enregistrer » / « Éditer » ; champs obligatoires « Type de vente », « Mode de paiement » ; `IncomeBookImportModal.vue` : « Importer des factures », lignes ajoutées au livre des recettes ; `IncomeBookFilters.vue`). Textes d'aide : « Le livre des recettes se remplit généralement automatiquement avec le logiciel de facturation lorsque vos factures sont marquées comme payées ». Entrées : manuelles (saisie) et automatiques (facture payée, réconciliation API `ReconciliateInvoiceUseCase`). Export : « Livre de recettes.{format} ».
- Livre des achats : `pages/accounting/books/index/expenses.vue`, composants `components/accounting/purchaseRegister/` (`PurchaseRegisterModal.vue`, `AttachmentPurchaseRegisterModal.vue`, `PurchaseRegisterTable.vue`, `PurchaseRegisterFilterSidePanel.vue`). Alimenté par les transactions (mobile : « La transaction sera ajoutée au livre des achats ») et par saisie. Export : « Livre des achats.{format} ».
- Ancien livre des achats : `pages/accounting/books/index/expense-old.vue` (titre « Ancien livre des achats »). Export « Ancien livre des achats.{format} ».
- Résultats : `pages/accounting/books/index/results.vue` ; compte de résultat : `pages/accounting/books/index/income-statement.vue` (`components/accounting/incomeStatement/`). Features : ACCOUNTING_RESULT, ACCOUNTING_INCOME_STATEMENT (Pro).
- Onglets du menu Livres : « Livre des recettes », « Livre des achats », « Ancien livre des achats », « Résultats », « Compte de résultat ».
- Aucun « registre » (registre des recettes, registre des achats) identifié comme écran distinct [?].

### 2.2 Déclarations (générées)

- URSSAF : `apps/webapp/app/pages/accounting/declarations/` : `index/urssaf/index.vue` (v2), `urssaf-declaration/` (current, next), `urssaf-history.vue`, `urssaf-old/` (ancienne version). Composants `components/accounting/urssafv2/` : `UrssafV2CurrentDeclarationCard.vue`, `UrssafV2NextDeclarationCard.vue`, `UrssafV2DeclarationStepper.vue`, `UrssafV2PaymentForm.vue`, `UrssafV2DeclarationTableHistory.vue`, `UrssafV2CalendaryDeclaration.vue`.
- TVA : `index/vat.vue`, `index/vat-onboarding.vue`, `components/accounting/vat/` (`VatDeclarationList.vue`, `VatDeclarationModal.vue`, étapes « VatVerificationStep », « VatTransactionCategorizationStep », « VatValidationStep », « VatRefundStep ») ; seuil « VatThresholdWarning ».
- Revenus : `index/income-statement/` ; EMA : `index/EMA-declarations.vue`.
- Mobile : `apps/mobile/src/api/urssaf/` (`postDeclaration.ts`, `payment.ts`, mandats SEPA `createMandatSepa.ts`), maestro `apps/mobile/.maestro/declaration/declare-and-pay.yaml`.
- Mandat SEPA : `components/accounting/urssaf/forms/UrssafCreateMandatSepaForm.vue`.

### 2.3 Attestations

- `apps/webapp/app/pages/accounting/certificates.vue` : « Attestations fiscales », « Téléchargez vos attestations fiscales », vide « Générez vos attestations fiscales » (CTA « Découvrir »). Table `components/client/sap/lists/CustomerCertificateTable.vue`. Feature : BILLING_TAX_RETURN_DOCUMENT (Business) pour les attestations à destination des clients (libellé à confirmer [?]).

### 2.4 Factures reçues (facturation électronique)

- Pages : `apps/webapp/app/pages/billing/documents/index.vue` (onglets « Émises » `/billing/documents/invoices`, « Reçues » `/billing/documents/received-invoices`, « Émis » et « Reçus » pour les avoirs). Onglets « Reçues » dépendent d'un flag (`hasReceivedInvoicesTab`), sinon UI legacy.
- Liste : `components/billing/received-invoices/ReceivedInvoicesList.vue` (colonnes : Date, Fournisseur, N° de facture, Statut, Montant TTC). Vide : « Aucune facture reçue » (`components/billing/documents/cards/BillingReceivedEmptyState.vue`).
- Détail : `ReceivedInvoiceDetailDrawer.vue`, `ReceivedInvoiceDetailInfo.vue`, `ReceivedInvoiceDetailKeyData.vue`, `ReceivedInvoiceDetailPreview.vue`, `ReceivedInvoiceDetailTimeline.vue`.
- Refus : `ReceivedInvoiceRefuseModal.vue`, `ReceivedInvoiceRefuseExplanationModal.vue`, enum `ReceivedInvoiceRefusalReason` (`apps/webapp/app/services/billing/e-invoicing/enums/`). Avoirs : `components/billing/received-credit-notes/ReceivedCreditNotesList.vue`.
- Statuts (chip `ReceivedInvoiceStatusChip.vue`, textes officiels dans `app/services/billing/e-invoicing/receivedDocumentStatus.constants.ts`) :
  - Reçue / Reçu : « Cette facture est à votre disposition. Vous n'avez aucune action à faire pour l'accepter. » (acceptation tacite, seul le refus est un geste)
  - Encaissée / Encaissé : « Votre fournisseur a bien encaissé votre règlement. »
  - Refusée / Refusé : « Vous avez refusé cette facture pour un motif sérieux (doublon, fournisseur inconnu, montant manifestement erroné). Elle est définitivement annulée. »
  - Non délivrée / Non délivré : « n'a pas été validée pour un motif technique ... Votre fournisseur doit la corriger, puis la renvoyer. » (ambre, blocage plateforme)
- Chronologie : `ReceivedInvoiceDetailTimeline.vue` (icônes : Reçue = cloche bleue, Encaissée = coche verte, Refusée = alerte rouge, Non délivrée = triangle ambre).
- Mandat et PDP : `apps/webapp/app/pages/electronic-billing/index.vue` et `mandate.vue`, `components/billing/electronic-billing/cards/ElectronicBillingPDP.vue` (« Plateforme Agréée certifiée par l'État », « Conformité native avec le format Factur-X »). Réglages : `pages/settings/billing/e-invoicing.vue`. Statut mandat : PdpMandateStatus.SIGNED.
- Mobile : contestation (D-3844, en production), réception documentée (D-10168 / D-10278, en production).

### 2.5 Factures émises, devis, avoirs (contexte)

- `pages/billing/documents/index/[type].vue` : Factures, Devis (`estimates`), Bons de commande (`purchase-orders`), Avoirs (`assets`). Actions : envoi par e-mail (`send-invoice-by-email`), signature de devis en ligne, relances.

### 2.6 Exports et envois

- Exports : `apps/webapp/app/pages/more/exports.vue` (« Tous vos exports réunis au même endroit ») et `components/more/exports/` (`lists/ExportItems.vue`, `modals/ExportModal.vue`). Types : Factures, Devis, Bons de commande, Avoirs, Contacts, Organisations, Fournisseurs, Produits, Livre de recettes, Livre des achats, Ancien livre des achats, Compte de résultat. Formats vus dans le code : csv, xlsx (PDF cité pour le livre dans D-4612). Plan : ACCOUNTING_CSV_EXCEL_EXPORT (Pro), EXPORT_ALL_OPTIONS (Pro). D-4612 signale que l'export Excel est devenu payant.
- Envoi à l'expert-comptable : pas d'écran dédié trouvé [?]. Accès accountant : feature USERS_ADD_ACCOUNTANT (Business) ; collaborateurs : USERS_ADD_COLLABORATOR (Business).

### 2.7 Imports

- Factures vers le livre des recettes : `IncomeBookImportModal.vue`.
- Imports génériques : `apps/webapp/app/components/abby/modals/ImportModal.vue`, `client/import/` (clients), `providers/modals/ProviderImportModal.vue` (fournisseurs), `product/_common/modals/ProductImportModal.vue` (articles).

### 2.8 Dossiers / Fournisseurs

- Pas de dossiers (folders) de documents identifiés [?]. Page « Fournisseurs » : `pages/accounting/providers/index.vue` (302 lignes). Les fournisseurs servent de champ dans les transactions (« Fournisseur ») et les livres.

### 2.9 Généré vs téléversé (synthèse)

- Généré par Abby : factures, devis, avoirs (PDF), livres des recettes et des achats (export), compte de résultat, déclarations URSSAF / TVA, attestations fiscales, exports CSV / XLSX.
- Téléversé ou importé par l'utilisateur : justificatifs (fichier, photo, galerie), imports CSV / XLSX (clients, fournisseurs, produits, factures pour le livre des recettes), mandats SEPA.
- Reçu d'un tiers : factures et avoirs fournisseurs via la facturation électronique (PDP), statuts gérés par la plateforme.

---

## 3. Notifications, boîte de réception, activité

### 3.1 Centre de notifications

- Web v2 : pas de centre de notifications ni de boîte de réception trouvés [V négatif]. Aucun composant « notification » ou « inbox » dans `apps/webapp/app` hors toasts.
- Toasts : `components/abby/messaging/AbbyToaster.vue`, `toasterManager.success(...)`.
- Tâches : `components/abby/drawer/AbbySidebarTodoTask.vue` (liste de tâches dans la sidebar, le titre de l'onglet navigateur alterne avec le nombre de tâches) ; `components/guide/cards/GuideTodoTaskCard.vue`, `lists/GuideTodoTaskListItem.vue`, `panels/GuideTodoTaskMediaPanel.vue` ; type `services/abby/types/OnboardingTodoTaskItem.ts`. Ce sont des tâches d'onboarding, pas une file « À traiter ».
- Mobile : pas de centre de notifications. Paramètres : `apps/mobile/src/i18n/locales/fr/notifications.ts` (minimal : « Ouvrir les réglages ») ; `hooks/useNotificationPermissions.ts`, `usePushNotificationSetup.ts`, `useNotificationNavigationHandler.ts`.
- Mobile : « À traiter » sur l'Accueil : ticket D-11664 (« Section « À traiter » sur l'écran Accueil », En production, 2026-09-11). Lignes : « {{count}} facture(s) en retard » (vers Factures, filtre en retard) et « {{count}} transaction(s) à catégoriser » (vers Banque, filtre catégories manquantes), section masquée si les deux compteurs sont à zéro, requête limitée à ACCOUNTING_BANKING_SYNCHRONIZATION. Fichier prévu : `apps/mobile/src/screens/analysisScreen/components/sections/ToDoSection.tsx` : absent de la copie locale [?]. Présents : `OnboardingChecklistSection.tsx`, `BannerSection.tsx`, `TransactionsSection.tsx`.
- Web : pas de bloc « À traiter » équivalent trouvé [?].

### 3.2 Push (mobile)

- Types côté API : `apps/api/src/module/contexts/notification/domain/enum/pushNotificationType.enum.ts` : `billingPaidOnline` (facture payée en ligne), `billingSignedOnline` (devis signé), `urssafReminder` (rappel de déclaration URSSAF).
- Enregistrement et préférences côté mobile : `apps/mobile/src/api/notifications/mutations/registerPushToken.ts`, `updatePushPreferences.ts`, `useRevokePushToken.ts`. Côté API : `infrastructure/adapter/expoPushNotification.adapter.ts`, `controller/notification.controller.ts`, `consumer/billingPaidOnlineNotification.consumer.ts`, `billingSignedOnlineNotification.consumer.ts`, `urssafDeclarationDone.consumer.ts`.
- Cron : `infrastructure/cron/notification.cron.ts` : `send-notifications` (D-13728 : toutes les 30 minutes, 08:00 à 18:30 UTC) et `check-push-notifications-delivery-status`.
- Pas encore de push pour les documents reçus : D-14032 (En cours, Hugo Hardier, mis à jour 2026-10-27) « Planifier une notification push par document électronique reçu », sous-ticket de D-10150 (push à chaque facture ou avoir reçu, y compris la première). D-14287 (En revue, Julien Queffelec, 2026-10-27) : routage du tap vers le détail reçu et suivi d'ouverture, côté mobile.

### 3.3 E-mails

- D-10337 « Notifier l'utilisateur de la réception de sa première facture » (En production, 2026-09-14, Urgent) : e-mail lors de la première facture électronique reçue.
- Relances et e-mails récurrents : D-3622 (e-mails de récurrence en spam, Ready to dev). D-4709 (mails devis en spam, annulé) et D-4266 (copie en spam, doublon).
- Digest : aucun e-mail récapitulatif (digest) identifié dans le code ; `sendFrequencyNotificationEmail` (`apps/api/.../billing/useCase/frequency/`) concerne les relances de fréquence de facturation [?].

### 3.4 Événements de facturation électronique (reçu)

- Côté API : tables `einvoicing_income_flow`, `einvoicing_income_flow_life_cycle` (migrations 2026-07-17 à 2026-07-31), `einvoicing_income_flow_file`, `einvoicing_income_flow_poll_failure` (`apps/api/src/legacyModule/database/migrations/`). Les statuts de cycle de vie sont dérivés du code (migration 2026-07-31).
- Codes côté réception : `EMITTED` (201, émise par la plateforme), `RECEIVED` (202, reçue par la plateforme) : `apps/webapp/app/services/billing/e-invoicing/receivedInvoice.types.ts`.
- Événements affichés : Reçue, Encaissée (paiement encaissé par le fournisseur), Refusée (refus par l'utilisateur), Non délivrée (rejet technique de la plateforme). « Payée » côté utilisateur : D-12347 « Indiquer une facture reçue comme payée » (Backlog, Jalon 2).
- Pas de statut « Nouvelle / Consultée » trouvé dans le code (ils apparaissent dans D-4168, backlog) [?].

### 3.5 Préférences de notification

- Réception : D-4135 (web) et D-4136 (mobile), « Gérer les préférences de notification de réception », annulés le 2026-08-06. Pas de réglage par canal pour les factures reçues.
- Centre de notifications unique : D-11810 (Under specs, Grégoire Charles, 2026-09-08) : regrouper e-mail et push avec un contrôle par événement.

### 3.6 Boîte de réception

- Aucun ticket « boîte de réception » dans l'espace Linear pour la facturation. La seule occurrence est D-10771 (module Signatures, « Boîte de réception » dans le CDC §7.B1, nouvelle page hors menu, URL directe). Périmètre distinct (devis signés).

---

## 4. Plans et gating

### 4.1 Plans (PlanType)

`apps/api/src/module/contexts/subscription/domain/enum/planType.enum.ts` : `abby_free`, `abby_start`, `abby_creation_start`, `abby_creation_start_premium`, `abby_creation_start_business`, `abby_pro`, `abby_business`, `abby_ce`. Noms commerciaux utilisés dans l'UI : Abby Start, Abby Pro, Abby Business.

### 4.2 Features liées aux comptes et documents (`featuresByPlan.constant.ts`)

- **Abby Free** : ACCOUNTING_INCOMES_BOOK, ACCOUNTING_EXPENSES_BOOK, ACCOUNTING_URSSAF_CFE_IMPOTS_REMINDERS, BILLING_CUSTOMERS_DIRECTORY, BILLING_ARTICLES_LIBRARY, BILLING_INVOICES__PURCHASE_ORDER__ASSETS, PRODUCTIVITY_TASKS, PRODUCTIVITY_INTEGRATIONS, SUPPORT_TICKET.
- **Abby Start** : BANKING_PRO_ACCOUNT, ACCOUNTING_URSSAF_DECLARATION, BILLING_ARCHIVE_DOCUMENTS, BILLING_ONLINE_PAYMENT, BILLING_SEND_BY_EMAIL, BILLING_ADVANCE_CREATION, BILLING_WATERMARK_REMOVAL, BILLING_TEMPLATE_CUSTOMISATION, BILLING_TITLE, BILLING_DISPLAY_TITLE, BILLING_QUOTE_ADVANCE, BILLING_DISPLAY_ESTIMATE_NUMBER, BILLING_CUSTOMER_NOTE, CREATION_*, ADMINISTRATION_CFE_ACRE, SUPPORT_CHAT.
- **Abby Pro** : ACCOUNTING_BANKING_SYNCHRONIZATION, ACCOUNTING_CSV_EXCEL_EXPORT, ACCOUNTING_INCOME_STATEMENT, ACCOUNTING_RESULT, ACCOUNTING_ACCOUNTING_ACCOUNT_CUSTOMISATION, ACCOUNTING_TVA_DECLARATION, EXPORT_ALL_OPTIONS, BILLING_VAT, BILLING_ATTACHMENT, BILLING_REMINDER, BILLING_FREQUENCY, BILLING_API_TIERS_PRESTATION, BILLING_ESTIMATE_ONLINE_SIGNATURE, BILLING_EMAIL_CUSTOMISATION, BILLING_MULTI_THEMES, BILLING_LOGOS_FOOTER, PRODUCTIVITY_OPPORTUNITY_BOARD, PRODUCTIVITY_TIME_TRACKING, STATISTICS_4_MONTHS_HISTORY, SUPPORT_CHAT_PRIORITY, SUPPORT_PHONE.
- **Abby Business** : ACCOUNTING_UNLIMITED_BANKING_SYNCHRONIZATION, ACCOUNTING_2042_C_PRO_DECLARATION, BILLING_TAX_RETURN_DOCUMENT, BILLING_NOVA_EMA, BILLING_MULTI_CURRENCY, BILLING_LOCALE, BILLING_BANK_ATTACHMENT_OCR, ELECTRONIC_SEAL, TRANSACTIONS_MANAGE_CATEGORIZATION_RULES, USERS_ADD_COLLABORATOR, USERS_ADD_ACCOUNTANT, STOCK_MANAGEMENT, ABBY_EDITOR_AI, BILLING_FILE_ATTACHMENT, BILLING_EMAIL_TRACKING, BILLING_NOTES, BILLING_SET_EMAIL_SIGNATURE, CLIENT_SAP_FORM, EMAIL_CONNECT_PROVIDER, BILLING_SET_PROFITABILITY.

Remarque : BANKING_PRO_ACCOUNT n'apparaît que dans le bloc Start. Les blocs Pro et Business ne le listent pas. L'héritage entre plans n'a pas été vérifié [?]. Le ticket D-13843 indique que le compte pro est accessible dès Start, alors que les fonctions comptables (catégorisation, ventilation, justificatifs) restent réservées à Pro et Business.

### 4.3 Exceptions historiques et quotas

- `exceptionFeatures.constant.ts` : ACCOUNTING_BANKING_SYNCHRONIZATION accordée à Abby Start depuis le 2022-09-07, et à Abby Pro depuis le 2024-08-29. Idem pour BILLING_ADVANCE_CREATION, ACCOUNTING_URSSAF_DECLARATION (2024-01-01), BILLING_VAT (2024-01-01).
- `quotaFeatures.constant.ts` : ACCOUNTING_BANKING_SYNCHRONIZATION a un quota de 1 compte bancaire, sauf Abby Business (skipPlan). Opportunités : 5 (hors Start, Pro, Business). Suivi du temps : 20.

### 4.4 Gating côté écran

- Web : `pages/settings/accounting/v2/banks.vue` (ajout de compte) : ACCOUNTING_BANKING_SYNCHRONIZATION ou ACCOUNTING_UNLIMITED_BANKING_SYNCHRONIZATION, modale plans sinon.
- Web : `operations.vue` : MarketingPlanButton sur ACCOUNTING_BANKING_SYNCHRONIZATION (plan cible Abby Pro, ou Abby Business si compte bloqué).
- Mobile : `apps/mobile/src/api/useHasAccessToFeature/useHasAccessToFeature` et `hooks/useCanOpenProAccount.ts`, `useProAccountCardState.ts` (BANKING_PRO_ACCOUNT).
- Mobile : `apps/mobile/src/navigation/utils/canShowDeclarationTab.ts` (affichage de l'onglet déclarations).
- Facturation électronique : le gating est une feature flag (company flag `e-invoicing`, flags de surface réception à retirer : D-12628, D-12633), pas un plan.

---

## 5. Tickets Linear pertinents (10 à 15 retenus)

Statuts relevés au 2026-10-27.

1. **D-1918** : Réception de factures électroniques. In Production (terminé 2026-08-13). Epic. Audit du 2026-08-03 : le code parle de « flux » (`income-flow`), pas de « received-invoices ».
2. **D-4317** : Exposer l'endpoint de liste des factures reçues. In Production. Route réelle : `GET /v2/e-invoicing/income-flow`.
3. **D-3844** : Contester une facture ou un avoir reçu (mobile). In Production (2026-10-09). Wizard plein écran, motif + type de correction + commentaire, sans clore le document.
4. **D-10337** : Notifier par e-mail la première facture reçue. In Production (2026-09-14). Urgent.
5. **D-14032** : Planifier une push par document électronique reçu. In Progress (Hugo Hardier). Sous-ticket de D-10150.
6. **D-14287** : Router les notifications de documents reçus et tracker l'ouverture (mobile). In Review (Julien Queffelec, 2026-10-27).
7. **D-4135 / D-4136** : Préférences de notification de réception (web / mobile). Canceled (2026-08-06).
8. **D-11810** : Centre de notifications (e-mail + push, contrôle par événement). Under specs (Grégoire Charles).
9. **D-11664** : Section « À traiter » sur l'Accueil (mobile). In Production (2026-09-11). Fichier `ToDoSection.tsx` non trouvé dans la copie locale.
10. **D-13861 / D-13850** : Gérer le compte pro depuis les paramètres (remplace la redirection vers Swan Web Banking). Under specs (Grégoire Charles, 2026-10-20).
11. **D-13851 / D-13862** : Permettre de clôturer son compte pro (bottom sheet ou modale de confirmation). Under specs.
12. **D-13843 / D-13854** : Transactions du compte pro en lecture seule si plan inférieur à Pro. Under specs.
13. **D-13436** : Parité v1 / v2 : Justificatifs (`/accounting/attachments`, flag kill-switch). In Review (Abderrahmen Hadjadj-Aoul, sous-ticket de D-13398).
14. **D-11495** : Upload de justificatif cassé en webapp v2 (CORS des en-têtes Sentry). In Production (2026-10-02).
15. **D-12347** : Indiquer une facture reçue comme payée (menu « Marquer comme payé »). Backlog (Jalon 2). Lié : D-4168 (badge de compteur sur l'onglet Reçues, Backlog).

Autres à garder en tête :
- **D-6374** : Finaliser et réconcilier la facture (numérotation + livre des recettes). Backlog. Décision produit ouverte côté URSSAF sur la réconciliation automatique.
- **D-13733** : Bouton « Forcer la synchro bancaire » Bridge du dashboard (In Review). **T-4657** : connexion Caisse d'épargne et PayPal cassée après une modification de Bridge (Under specs, équipe TECH).
- **D-14269** : Refonte des sheets de synchronisation bancaire mobile (Backlog, 2026-10-26).
- **D-3096** : Épic visibilité facturation électronique (In Progress) : échéances légales citées, réception en septembre 2026, émission en septembre 2027.
- **D-13728** : Auditer le cron send-notifications (Backlog).
- **D-12628 / D-12633** : Retirer les flags de surface réception (API et mobile). Under specs.

---

## 6. Points ouverts et vérifications à faire

- Catégorisation automatique (IA) : marketing « avec IA » présent, code d'affectation non trouvé. À vérifier côté API (`apps/api/src/module/contexts/accounting/`).
- Compte pro sur le web v2 : absent. Vérifier si `apps/app` (legacy) le porte, ou si la page est prévue dans les tickets Compte pro.
- `ToDoSection.tsx` (D-11664) : absent de la copie locale. Vérifier la branche.
- Héritage des features entre plans (BANKING_PRO_ACCOUNT présent seulement dans Start).
- Envoi à l'expert-comptable : pas d'écran identifié.
- Attestations fiscales : destinataire exact (clients SAP ou attestations de l'utilisateur) à confirmer.
- Le projet « Facturation électronique » contient aussi les flags, à retirer après rollout (D-12628, D-12633).
