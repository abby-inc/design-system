# Swan : contraintes pour les écrans « Compte pro » d'Abby

Recherche en lecture seule sur docs.swan.io, faite le 2026-10-27. Les points marqués « (extrait de recherche) » viennent des résumés de recherche et n'ont pas été vérifiés sur la page elle-même. Les points marqués « non trouvé » n'ont pas été trouvés dans la documentation consultée : à vérifier dans la référence API (https://api-reference.swan.io) ou auprès de Swan.

## 1. Onboarding et statuts de compte

**Parcours particulier**
- Abby crée un lien d'onboarding (`createIndividualAccountHolderOnboarding`). L'utilisateur confirme ou saisit ses infos : e-mail, pays, adresse de résidence, situation pro et financière. Source : https://docs.swan.io/topics/onboarding/individual/
- Identité : Swan doit vérifier chaque utilisateur. Niveau recommandé selon le pays : en France, PVID (autres options : Expert + premier virement, QES).
- L'API d'onboarding v1 est dépréciée : aucun nouvel onboarding v1 après le 30/09/2026, lecture et mutations v1 jusqu'au 31/12/2026. `onboardIndividualAccountHolder` est dépréciée.

**Statuts de vérification (KYC) du titulaire**
- Valeurs : `NotStarted`, `Pending`, `WaitingForInformation`, `Verified`, `Refused`. Source : https://docs.swan.io/topics/onboarding/account-holders/ (extrait de recherche)
- `WaitingForInformation` expose `verificationRequirements` (`id`, `type`). Types cités : `FirstTransferRequired`, `LegalRepresentativeDetailsRequired`, et (extrait de recherche) `SupportingDocumentsRequired`, `TaxIdRequired`, `UboDetailsRequired`. Source : https://docs.swan.io/topics/onboarding/account-holders/guide-get-status/
- Re-KYC : renouvellement tous les 1, 3 ou 5 ans, ou dès qu'un changement est détecté. L'utilisateur doit confirmer ses infos sous 90 jours (extrait de recherche).

**Statuts d'onboarding** : `Ongoing (Invalid)`, `Ongoing (Valid)`, `Finalized` (extrait de recherche). Noms exacts des enums à confirmer dans la référence.

**Statuts de compte** (https://docs.swan.io/topics/accounts/)
- `Opened` : compte utilisable.
- `Suspended` : revue conformité, KYC, réglementaire ou autre. Raisons (`suspensionReasons`) : `ComplianceReview`, `KYCReview` (le titulaire n'a pas répondu à une demande KYC, donc action requise), `RegulatoryRequirement`, `Other`. Pendant la suspension : cartes rejetées, virements SEPA sortants rejetés, entrants acceptés, prélèvements entrants comptabilisés.
- `Closing` : cartes, IBAN virtuels et virements permanents annulés immédiatement. Reste `Closing` tant que le solde comptable n'est pas à zéro, que le dernier virement entrant date de plus de 30 jours et le dernier sortant de plus de 5 jours. Les prélèvements sortants doivent être annulés par le titulaire.
- `Closed` : accès et relevés disponibles 1 an via API ou Web Banking. Après 10 ans, fonds transférés à la Caisse des dépôts.

**Niveaux de paiement**
- `PaymentLevel` : `Limited` puis `Unlimited`, passage à `Unlimited` quand la vérification devient `Verified`.
- `PaymentAccountType` : `EMoney` puis `PaymentService` (IBAN principal disponible).
- En `Limited` + `PaymentService` : IBAN affiché, dépôts possibles, pas de paiement, virements entrants de plus de 50 € rejetés, solde cumulé plafonné à 150 €.

**Pièces demandées** : collections de documents (`Waiting for document`, `Pending review`, `Approved`, `Rejected`, `Canceled`), formats PDF, PNG, JPG. Motifs de refus : `ExpiredDocument` (moins de 3 mois), `BadDocumentQuality`, `MissingSignature`, `FullDocumentRequired`. Source : https://docs.swan.io/topics/accounts/documents/. Types de pièces : `ProofOfAddress`, `ProofOfIncome`, `CompanyRegistration`, `ProofOfBusinessActivity`, `Other`.

**Délais typiques** : non trouvé.

## 2. Transactions

**Champs confirmés** (https://docs.swan.io/topics/payments/overview/guide-get-transaction-info/)
- `id`, `updatedAt`, `amount` (`value`, `currency`), `type`, `statementCanBeGenerated`, `statusInfo`.
- `statusInfo.status` et sous-types : `BookedTransactionStatusInfo` (`bookingDate`, `valueDate`, `balanceAfter.sequenceNumber`), `UpcomingTransactionStatusInfo` (`executionDate`), `PaymentConsentPending` (non lié à une transaction).
- Requête unique : `account.IBAN`, `counterparty`, `label`, `reference`.
- SEPA credit transfer : `creditor` (`IBAN`, `BIC`, `maskedIBAN`).
- Valeurs `type` vues : `SepaInstantCreditTransferOut`, `SepaCreditTransferIn`, `SepaDirectDebitIn`. Autres types (carte, prélèvement sortant, frais) : non confirmés dans les pages lues.
- `side` : valeur `Credit` vue sur une requête de transactions à venir. Valeur `Debit` non vérifiée sur la page.

**Statuts** : `Booked`, `Pending` (virement sortant en attente du lot, autorisation carte), `Released` (carte), `Rejected`, `Upcoming` (programmée), `Canceled` (programmée annulée). Source : webhooks https://docs.swan.io/developers/using-api/webhooks/

**Non trouvé dans la documentation consultée** : catégorie (pas de champ `category` vu), TVA, justificatif attaché à une transaction. Les pièces justificatives existent au niveau d'une collection de documents (vérification de transaction, `supportingDocumentPurpose`), mais la doc ne décrit pas comment rattacher un justificatif à un objet transaction précis.

**Relevés** : Swan génère chaque mois un relevé de compte (transactions `Booked` du mois précédent), disponible via API, Dashboard et Web Banking. Le relevé Swan fait foi en cas d'audit. Source : https://docs.swan.io/topics/accounts/ (extrait de recherche). Les relevés de transactions sont générés à la demande (`TransactionStatement.Generated`, lien valable 7 jours).

## 3. Virements

**Virement SEPA sortant** (https://docs.swan.io/topics/payments/credit-transfers/sepa/guide-initiate-ct/)
- Mutation `initiateCreditTransfers` avec `accountId`, `consentRedirectUrl`, `idempotencyKey`, `creditTransfers`.
- `mode` : `Regular` (SEPA standard) ou `InstantWithFallback` (instantané, repli sur standard). Virement interne Swan sans `mode`.
- Bénéficiaires : `sepaBeneficiary` (`iban`, `name`, `isMyOwnIban`, `save`) ou `swanAccountBeneficiary`.
- Statut initial `ConsentPending`, avec `consentUrl` à envoyer à l'utilisateur. Un seul `consentUrl` couvre plusieurs virements. Statuts cités : `ConsentPending`, `Initiated`, `Rejected` (cause dans `rejectedReasonCode`). `Processing`, `Pending`, `Canceled` non décrits sur cette page.
- Prérequis : membre du compte avec la permission `canInitiatePayments`, token utilisateur.
- Jusqu'à 2 500 virements par appel.
- Vérification du bénéficiaire (VoP) : incluse pour un virement unique. `verifyBeneficiary` recommandé pour l'UX.
- Authentification forte (SCA) : la page ne la détaille pas. Le consentement se fait via l'URL.
- Non trouvé : limites de montant, délais d'exécution instant vs standard.

**Bénéficiaires** : ajout de bénéficiaire de confiance en `ConsentPending` jusqu'à consentement SCA par un membre ayant `canManageBeneficiaries` (extrait de recherche, https://docs.swan.io/topics/payments/credit-transfers/sepa/).

**Virements permanents** (`StandingOrder`) : statuts `ConsentPending`, `Enabled`, `Canceled`. Le consentement n'est requis que pour la mise en place, les échéances suivantes partent sans consentement (extrait de recherche, https://docs.swan.io/topics/payments/credit-transfers/sepa/guide-schedule-so/). Verification of Payee au moment de la programmation, pour les ordres créés après le 09/10/2025.

**Consentement** (https://docs.swan.io/topics/users/consent/) : `Accepted`, `CustomerRefused`, `Expired`. Fenêtre de 20 minutes après ouverture du lien. Événements `Consent.Created`, `.Started`, `.Granted`, `.Refused`, `.Canceled`, `.Expired`.

**Virement entrant** : déclenche `Transaction.Booked`, type `SepaCreditTransferIn`.

## 4. Cartes

Source principale : https://docs.swan.io/topics/cards/virtual/ et https://docs.swan.io/topics/cards/
- Carte virtuelle, statuts : `ConsentPending`, `Processing` (ajout multiple uniquement, `addCards`), `Enabled`, `Canceling`, `Canceled` (définitif). Pas de `Suspended` sur cette page. Blocage définitif possible par le titulaire dans Web Banking, sans passer par l'API.
- Cartes physiques : étapes `ToActivate`, `Activated`. Une carte physique suspendue peut être restaurée via l'API (extrait de recherche).
- Ajout : consentement obligatoire (`ConsentPending`). L'annulation n'en demande pas. Le consentement est aussi requis pour voir le numéro et le CVC, masqués par défaut. Consentement obligatoire aussi pour modifier une carte, imprimer ou activer une carte physique.
- Plafonds : glissants sur 1 mois. Le titulaire peut baisser les plafonds, pas les dépasser. Plafonds par défaut par carte (extrait de recherche, non vérifié sur la page) : 10 000 € pour une carte entreprise, 5 000 € pour un particulier, retrait 3 000 € (entreprise) et 1 500 € (particulier). Au-delà, ticket dans le Dashboard.
- Gel : suspendre un produit carte empêche d'en ajouter, réactivation via le support Swan. Suspension possible à la demande du partenaire ou du titulaire, ou par Swan après activité suspecte.
- Cartes virtuelles à usage unique : plafond obligatoire, expiration 30 jours après création. Pas de PIN sur les cartes virtuelles.
- Cycle d'un paiement carte : autorisation (`Transaction.Pending`), débit (`Transaction.Booked`), libération (`Transaction.Released`). Ordre non garanti. Environ 1 % des débits arrivent sans autorisation préalable.

## 5. RIB et IBAN

- Chaque compte a un IBAN principal. Des IBAN virtuels illimités peuvent être ajoutés, liés à l'IBAN principal. Ils reçoivent des paiements mais n'en émettent pas. Prérequis : `PaymentService` et `Unlimited`. Source : https://docs.swan.io/topics/accounts/ibans/
- RIB en PDF, pour l'IBAN principal, la liste des IBAN virtuels ou un IBAN virtuel précis, via API ou Dashboard. Source : https://docs.swan.io/topics/accounts/overview/guide-get-bank-details/ (extrait de recherche).

## 6. Notifications (webhooks)

Source : https://docs.swan.io/developers/using-api/webhooks/
- Livraison au moins une fois : un `eventId` peut arriver plusieurs fois, traitement idempotent requis. Ordre non garanti.
- Réponse 200 OK sous 10 secondes. Retries toutes les 30 secondes, jusqu'à 7 fois. Rejeu manuel possible (`replayWebhookEvent`). Rétention 90 jours.
- Contenu limité : `eventType`, `eventId`, `eventDate`, `projectId`, `resourceId`. Le détail s'obtient par requête API. Secret dans l'en-tête `x-swan-secret`.
- Événements utiles pour une inbox : `Transaction.Booked` (tous types, dont virement entrant, paiement carte), `Transaction.Pending`, `Transaction.Rejected`, `Transaction.Released`, `Transaction.Upcoming`, `Transaction.Canceled`, `Transaction.Enriched` (données marchand enrichies d'une transaction carte), `TransactionStatement.Generated`, `AccountStatement.Generated`, `AccountHolder.Updated` (statut KYC), `Account.Closing` et `Account.Closed`, `Card.Updated`, `DigitalCard.Updated`, `Consent.*`, `SupportingDocument.Updated`, `StandingOrder.Scheduled` et `.Canceled`.

## Points à retenir pour le design

1. Le statut du compte (`Opened`, `Suspended`, `Closing`, `Closed`) et le niveau (`Limited`, `Unlimited`) conditionnent ce que l'utilisateur peut faire : prévoir des états bloqués explicites.
2. `WaitingForInformation` et `KYCReview` appellent une action utilisateur, avec une liste de pièces à fournir.
3. Un virement SEPA sortant passe par un consentement (URL externe, 20 minutes), donc un parcours de sortie de l'app.
4. Une carte ajoutée ou un numéro de carte affiché demande un consentement distinct.
5. Les transactions n'ont ni catégorie ni justificatif dans les champs consultés : catégorisation et pièces jointes sont à concevoir côté Abby.
6. Les notifications ne contiennent que des identifiants : l'inbox doit requêter l'API pour afficher le détail.
7. Les virements sont annulables, les prélèvements sortants restent à gérer par le titulaire lors d'une clôture.

## Sources consultées

- https://docs.swan.io/topics/onboarding/individual/
- https://docs.swan.io/topics/onboarding/account-holders/guide-get-status/
- https://docs.swan.io/topics/onboarding/account-holders/
- https://docs.swan.io/topics/accounts/
- https://docs.swan.io/topics/accounts/documents/
- https://docs.swan.io/topics/accounts/ibans/
- https://docs.swan.io/topics/accounts/overview/guide-get-bank-details/
- https://docs.swan.io/topics/payments/overview/guide-get-transaction-info/
- https://docs.swan.io/topics/payments/overview/guide-get-transaction-list/
- https://docs.swan.io/topics/payments/credit-transfers/sepa/guide-initiate-ct/
- https://docs.swan.io/topics/payments/credit-transfers/sepa/guide-schedule-so/
- https://docs.swan.io/topics/payments/credit-transfers/sepa/
- https://docs.swan.io/topics/users/consent/
- https://docs.swan.io/topics/cards/virtual/
- https://docs.swan.io/topics/cards/
- https://docs.swan.io/developers/using-api/webhooks/
