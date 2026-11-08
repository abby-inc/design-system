# Inventaire fonctionnel de l'Abby actuel (pour le revamp)

Objectif : lister tout ce que le produit sait faire aujourd'hui (web v2, mobile, API), pour ne rien perdre dans la nouvelle navigation. La section « Productivité » (tâches, suivi du temps, opportunités / CRM) est volontairement exclue. Relevé du 2026-11-08, en lecture seule.

## Comment lire ce document

**Sources** (colonne « Source ») :
- **EX** : `docs/sujets/revamp/boite-documents-comptes/sources/existant-app.md` (relevé dans la vraie codebase : web v2, mobile, API, matrice des plans `featuresByPlan`). Source la plus fiable.
- **D-xxxxx / T-xxxx** : tickets Linear. Les tickets **D-133xx / D-134xx** sont les sous-tickets de la campagne « Parité v1/v2 » (D-13398) : chacun liste, point par point, ce que fait l'écran actuel. **P-x-xx** : projets Linear.
- **site** : https://www.abby.fr/tarifs/ (consulté le 2026-11-08), seulement quand rien d'autre ne le confirme.
- **SPEC**, **CP-virements / CP-cartes / CP-RIB** : `docs/sujets/nouvelle-nav/SPEC.md` et `compte-pro-*.md`.

**Plan requis** : Free (appelé « Basique » sur le site), Start, Pro, Business. « tous » = aucun verrou relevé. « ? » = inconnu. Le plan vient de la matrice `featuresByPlan` (EX §4.2) quand elle cite la fonction, sinon du site. Les plans s'héritent (Pro inclut Start…) d'après le site ; l'héritage n'est pas vérifié dans le code (EX §4.2).

**Couverture dans le proto** (`src/app/(protos)/nouvelle-nav/`) :
- **Fait** : l'écran ou le comportement existe et se joue dans le proto.
- **Partiel** : présent en version réduite, ou seulement un bouton qui affiche « arrive dans une prochaine version », ou repensé autrement.
- **Absent** : aucune trace.
Deux autres protos du revamp existent à côté : `revamp/onboarding/` (inscription) et `revamp/accueil/` (accueil bento). Quand ils couvrent une fonction, la remarque le dit, et la couverture reste notée pour **nouvelle-nav**.

---

## Synthèse

| Domaine | Fonctions | Fait | Partiel | Absent |
|---|---|---|---|---|
| 1. Facturation | 88 | 10 | 26 | 52 |
| 2. Facturation électronique | 17 | 0 | 3 | 14 |
| 3. Comptabilité | 58 | 15 | 12 | 31 |
| 4. Banque | 33 | 20 | 4 | 9 |
| 5. Documents et exports | 11 | 1 | 5 | 5 |
| 6. Notifications et boîte de réception | 10 | 1 | 2 | 7 |
| 7. Accueil et analyse | 17 | 0 | 4 | 13 |
| 8. Onboarding et profil entreprise | 21 | 0 | 2 | 19 |
| 9. Paramètres | 39 | 0 | 2 | 37 |
| 10. Mobile (spécifique) | 17 | 0 | 0 | 17 |
| **Total** | **311** | **47** | **60** | **204** |

Lecture : le proto couvre bien le cœur « Comptes » (transactions, compte pro : virements, cartes, RIB) et le cycle de vie d'une facture avec la facturation électronique. Il ne couvre presque pas le reste de la facturation (devis, acomptes, avoirs, relances, récurrence, paiement en ligne, personnalisation), les déclarations, la facture reçue, les paramètres et l'accueil analytique.

**Les plus gros trous du proto**
1. **Déclarations** (URSSAF, TVA, 2042-C-PRO, EMA/NOVA) : rien dans le proto, alors que le principe produit du revamp repose sur « Abby prépare, l'utilisateur valide » une déclaration.
2. **Factures reçues** (facturation électronique, réception obligatoire depuis sept. 2026) : ni liste, ni refus, ni contestation ; et le mandat PDP / l'inscription à l'annuaire n'existent pas.
3. **Facturation au-delà de la facture simple** : devis et signature, acomptes, avoirs, bons de commande, encaissement manuel et rapprochement, relances, récurrence, paiement en ligne (Stripe), portail client.
4. **Paramètres** : page vide (« Bientôt disponible ») ; tout est à reprendre (entreprise, mentions et numérotation, e-mails, thèmes, TVA, cotisations, plan comptable, utilisateurs, abonnement, API, intégrations, compte pro).
5. **Accueil et analyses** : accueil réduit à 4 cartes, page Analyses vide ; manquent le graphique recettes / dépenses, plafonds de CA et de TVA, cotisations, tops clients / produits.

---

## 1. Facturation

### 1.1 Documents et éditeur

| Fonctionnalité | Ce que ça fait | Plan requis | Source | Proto | Remarque |
|---|---|---|---|---|---|
| Liste des factures | Tableau numéro, client, dates, HT/TTC, statut ; recherche, tri, pagination | tous | D-13403 | Fait | Proto : numéro, client, date, montant, statut |
| Filtres par statut (cartes compteurs) | Cartes « en attente / en retard / payées / brouillons » avec montants, filtrage en un clic | tous | D-13403 | Fait | Proto : filtres Envoyées / En retard / Encaissées / Brouillons |
| Filtre par période | Mois, trimestre, année ou plage libre | tous | D-13403 | Partiel | Proto : 30 j, trimestre, année ; pas de plage libre |
| Onglets par type de document | Factures, Devis, Bons de commande, Avoirs, Acomptes | tous | EX §0, D-13403 | Partiel | Proto : onglets présents, seules les factures sont fonctionnelles |
| Documents archivés | Archiver, afficher et désarchiver des documents | Start | EX §4.2, D-13403 | Absent | BILLING_ARCHIVE_DOCUMENTS |
| Menu d'actions rapides | Ouvrir, envoyer, encaisser, télécharger, dupliquer, annuler, supprimer | tous (certaines selon plan) | D-13403 | Absent | |
| Panneau de détail d'un document | Panneau latéral : en-tête, historique, paiements, lignes, documents liés, pièces jointes | tous | D-13408 | Partiel | Proto : panneau avec frise du cycle de vie et compte de réception, précédente / suivante |
| Historique du document | Création, finalisation, envoi, ouverture, relance, paiement, signature, annulation | tous | D-13408 | Partiel | Proto : frise Créée → Envoyée → Acceptée → Paiement en cours → Payée / Refusée |
| Notes internes sur un document | Note privée en texte riche dans le panneau | Business | EX §4.2 (BILLING_NOTES), D-13408 | Absent | |
| Dupliquer un document | Copie en brouillon datée du jour | tous | D-13408 | Absent | |
| Modifier un document finalisé | Repasse en brouillon avec avertissement | tous | D-13408 | Absent | |
| Supprimer un document | Avec confirmation | tous | D-13408 | Absent | |
| Changer le titre du document | Titre affiché sur le document | Start | EX §4.2 (BILLING_TITLE), D-13408 | Absent | |
| Création en étapes | Choix du type, du client, puis de l'opportunité ; lien vers un document existant | tous | D-13400 | Partiel | Proto : création directe d'une facture, pas de choix du type |
| Sélecteur de client avec création | Recherche (nom, raison sociale, e-mail), création d'un client depuis la liste | tous | D-13400 | Fait | Proto : recherche et création (particulier / entreprise, adresse obligatoire) |
| Lignes de document | Libellé, description, quantité, unité, prix HT ou TTC, TVA, type ; glisser-déposer, dupliquer | tous | D-13399 | Partiel | Proto : désignation, quantité, prix ; pas d'unité, de description ni de réordonnancement |
| Sélecteur d'article dans les lignes | Reprend prix, unité, TVA, description ; création d'article depuis la ligne | tous | D-13399 | Absent | |
| TVA par ligne | 2,1 / 5,5 / 8,5 / 10 / 20 %, HT, UE, hors UE ; TVA par défaut selon l'assujettissement | Pro (BILLING_VAT) | EX §4.2, D-13399 | Partiel | Proto : un seul taux par facture, ou franchise « art. 293 B » |
| Remises | Remise par ligne et remise globale, en % ou en montant | tous | D-13399 | Absent | |
| Débours | Ligne hors TVA, règles de remise propres | tous | D-13399 | Absent | |
| Livraison de biens | Oui / non par ligne, mention obligatoire, prise en compte URSSAF | tous | D-13399 | Absent | |
| Totaux | HT, TVA par taux, TTC, acomptes déduits, reste à payer | tous | D-13399 | Partiel | Proto : HT, TVA, TTC |
| Multi-devises | Devise étrangère, taux de change, date de référence | Business | EX §4.2, site | Absent | BILLING_MULTI_CURRENCY |
| Langue du document | Document dans une autre langue | Business | EX §4.2 (BILLING_LOCALE), site | Absent | |
| Dates et échéance | Émission, délai de paiement (liste ou date libre), échéance calculée | tous | D-13405 | Partiel | Proto : délai de paiement, échéance calculée à l'envoi |
| Adresse et date de livraison | Adresse de livraison copiable depuis le client, date de livraison | tous | D-13400, D-13405 | Absent | |
| Mentions et conditions | Pénalités de retard, indemnité 40 €, escompte, CGV, médiateur, AGA, mention TVA | tous | D-13405 | Partiel | Proto : seule la mention de franchise TVA |
| Note d'en-tête et pied de page | Texte libre en tête, 4 modèles de mentions de pied de page | tous | D-13405 | Partiel | Proto : « Message sur la facture » |
| Pièces jointes au document | Joindre des fichiers au document envoyé | Business (?) | EX §4.2 (BILLING_ATTACHMENT Pro, BILLING_FILE_ATTACHMENT Business), D-13405 | Absent | Deux features proches dans deux plans [?] |
| Sauvegarde automatique et raccourci réduit | Brouillon enregistré à chaque saisie ; document réductible en bouton flottant | tous | D-13400 | Partiel | Proto : brouillon enregistré dès le choix du client |
| Aperçu du document | Aperçu HTML / PDF fidèle | tous | D-13400, D-13402 | Fait | Proto : aperçu « papier » dans l'éditeur |
| Téléchargement PDF | PDF avec date du dernier téléchargement | tous | D-13402 | Partiel | Proto : bouton, toast « Le PDF arrive… » |
| Devis | Éditeur de devis : validité, « bon pour accord », numéro affichable, acomptes prévus | tous | D-13401 | Partiel | Proto : liste simple et état vide ; création « arrive dans une prochaine version » |
| Statut du devis | Marquer signé, non signé, refusé | tous | D-13401 | Partiel | Proto : statut « signed » dans les données, sans action |
| Signature électronique de devis | Le client signe en ligne ; crédits de signature, preuve téléchargeable | Pro (2 / mois), Business (illimitée) | EX §4.2, D-13401, D-13411, site | Absent | Proto : promesse sur l'état vide des devis |
| Bon de commande depuis un devis | Générer un bon de commande | Free | EX §4.2, D-13401 | Partiel | Proto : onglet et état vide seulement |
| Facture finale depuis un devis | Convertir un devis en facture, acomptes déduits | tous | D-13408, D-13404 | Absent | |
| Factures d'acompte | Acompte en montant ou en % d'un devis, reste à facturer, déduit de la facture finale | Start (BILLING_ADVANCE_CREATION, BILLING_QUOTE_ADVANCE) | EX §4.2, D-13404 | Absent | Non inclus sur Free ni en essai (D-13404) |
| Avoirs | Création depuis une facture ou un acompte, ou à partir de rien ; lignes, mentions, finalisation | Free | EX §4.2, D-13420 | Partiel | Proto : liste simple et état vide |
| Annuler une facture | Annulation totale ou partielle qui génère un avoir lié | tous | D-13408, D-13420 | Absent | |
| Thème choisi depuis l'éditeur | Choisir ou créer un thème sans quitter le document | Pro (plusieurs thèmes) | D-13423 | Absent | |
| Lier des temps passés | Facturer des relevés de temps | Pro | D-13400, D-13408 | Absent | Lié au suivi du temps (Productivité, exclue) |

### 1.2 Envoi, encaissement, relances, récurrence, paiement en ligne

| Fonctionnalité | Ce que ça fait | Plan requis | Source | Proto | Remarque |
|---|---|---|---|---|---|
| Finaliser | Attribue le numéro et rend le document définitif ; contrôles préalables (TVA, mentions) | tous | D-13402 | Fait | Proto : « Finaliser et envoyer », numéro attribué à la finalisation |
| Envoi par e-mail | Destinataires, copie, objet et texte modifiables, pièces jointes, aperçu, e-mail de test | Start | EX §4.2 (BILLING_SEND_BY_EMAIL), D-13402, site | Partiel | Proto : « Envoyer » change le statut, sans écran d'e-mail |
| Suivi d'ouverture des e-mails | Savoir si le client a ouvert l'e-mail | Business | EX §4.2 (BILLING_EMAIL_TRACKING) | Absent | |
| Envoi depuis Gmail | Envoyer les documents depuis sa boîte Gmail connectée | Business | EX §4.2 (EMAIL_CONNECT_PROVIDER), D-13415 | Absent | |
| Encaisser une facture | Paiement manuel (moyen, montant, date, compte), paiements multiples, reste dû | tous | D-13409 | Absent | Proto : le paiement n'arrive que par la facturation électronique simulée |
| Rapprochement avec une transaction | Virements suggérés, ajustement du montant, un virement pour plusieurs factures, régularisations | Pro (suggestions) | D-13409, D-11619 | Partiel | Proto : la transaction « à venir » passe en « payée » et se lie à la facture, automatiquement |
| Marquer comme non payé | Retire les paiements, libère la transaction | tous | D-13408, D-13409 | Absent | |
| Relances automatiques | Relances d'impayés planifiées (fréquence, nombre, destinataires, modèles) | Pro | EX §4.2 (BILLING_REMINDER), D-13410, site | Partiel | Proto : bouton « Relancer » → toast « prochaine version » |
| Page Relances et historique | Liste des factures relancées, historique par facture | Pro | D-13410, D-13403 | Absent | |
| Factures récurrentes | Fréquence, dates de début et de fin, envoi et finalisation automatiques | Pro | EX §4.2 (BILLING_FREQUENCY), D-13406 | Absent | |
| Page Récurrences | Liste des récurrences, prochaine date, statut | Pro | D-13406 | Absent | |
| Paiement en ligne (Stripe) | Lien de paiement par carte dans la facture ; connexion et statut du compte Stripe | Start | EX §4.2 (BILLING_ONLINE_PAYMENT), D-13411, site | Absent | Commission selon le plan (site) ; projet P-D-98 sur les frais |
| Page Paiements en ligne | Liste des documents payables en ligne | Start | D-13411 | Absent | |
| Portail client | Page publique : le client voit, paie et signe ses documents | tous | D-13407 | Absent | |
| Lien du portail à copier | Copier le lien de paiement ou de signature | tous | D-13408 | Absent | |
| Statut piloté par la facturation électronique | Acceptée, refusée (motif), paiement en cours, payée : sans saisie manuelle | tous | SPEC §8.4, P-T-50 | Fait | Nouveauté du revamp (émission obligatoire en sept. 2027) |
| Facture refusée : corriger et renvoyer | Le motif du client s'affiche, la facture repasse en brouillon | tous | SPEC §9 | Fait | Nouveauté du revamp |
| Compte de réception sur la facture | Le RIB imprimé détermine le compte où l'argent arrive | tous | SPEC §8.4, CP-RIB §3 | Fait | |
| Stripe App (facturer depuis Stripe) | Créer des factures Abby depuis Stripe (manuel ou automatique au paiement) | ? | P-D-69 | Absent | En cours ; surface dans Stripe, mais réglage / suivi à prévoir dans Abby |

### 1.3 Clients, articles, réglages de facturation, mode test, services à la personne

| Fonctionnalité | Ce que ça fait | Plan requis | Source | Proto | Remarque |
|---|---|---|---|---|---|
| Liste des clients particuliers | Tableau, recherche, tri, contacts archivés | Free | EX §4.2, D-13419 | Partiel | Proto : liste simple dans l'onglet Clients |
| Organisations (entreprises) | Liste, contacts rattachés, contact principal, SIRET, TVA intracom. | Free | D-13427 | Absent | Proto : un client est « particulier » ou « entreprise », sans contacts rattachés |
| Fiche client | Analyse (CA, retards), documents, informations, notes | Free / Business (notes) | D-13419, D-13427 | Absent | |
| Recherche d'entreprise (SIRENE) | Préremplit raison sociale, SIRET, TVA, adresse | tous | D-13427 | Absent | |
| Coordonnées bancaires et préférences du client | IBAN client, devise et options d'envoi par défaut | tous | D-13419 | Absent | |
| Créer un document depuis un client | Facture, devis, avoir avec client prérempli | tous | D-13419 | Absent | |
| Archiver / supprimer un client | Suppression bloquée si le client a des documents | tous | D-13419 | Absent | |
| Import de clients | CSV / Excel, correspondance des colonnes, rapport d'erreurs | tous | EX §2.7, D-13428 | Absent | |
| Catalogue d'articles | Liste, création, duplication, suppression ; types (marchandise, prestation, débours…) | Free | EX §4.2, D-13425 | Partiel | Proto : liste simple, création « prochaine version » |
| Import / export d'articles | CSV / Excel, avec stock | tous | D-13425 | Absent | |
| Marge et rentabilité | Prix d'achat, taux de marge, frais généraux | Business | EX §4.2 (BILLING_SET_PROFITABILITY), D-13425 | Absent | |
| Gestion de stock | Stock par article, mouvements automatiques (facture, devis signé) | Business | EX §4.2, D-13425, site | Absent | |
| Mentions légales par défaut | Mention TVA, CGV, médiateur, notes d'en-tête et de pied de page | tous | D-13421 | Absent | |
| Numérotation | Préfixe par type, compteur, format d'année, numéro initial, remise à zéro annuelle | tous | D-13421, D-13457, P-D-96 | Partiel | Proto : menu « La numérotation arrive… » ; projet 1er janvier 2027 (remise à zéro mensuelle prévue) |
| Conditions de paiement par défaut | Délai, pénalités, indemnité, escompte, moyens de paiement acceptés | tous | D-13421 | Absent | |
| RIB affiché sur les factures | Coordonnées bancaires des paramètres de paiement | tous | D-13421, CP-RIB §3 | Fait | Proto : incitation « appliquer le RIB du compte pro » |
| Thèmes de documents | Éditeur de thème : logo, couleurs, typo, tableau, décoration, liens, marges | Start (1 thème), Pro (5 et avancé), Business (thèmes par type) | EX §4.2, D-13423, P-D-93, site | Partiel | Proto : menu « La personnalisation arrive… » |
| Retrait du logo « Généré avec Abby » | Masquer le filigrane Abby | Start | EX §4.2 (BILLING_WATERMARK_REMOVAL) | Absent | |
| Logos de pied de page | Logos additionnels en pied de document | Pro | EX §4.2 (BILLING_LOGOS_FOOTER), P-D-93 | Absent | |
| Mode test | Documents fictifs badgés « Test », sans envoi réel ; bascule en réel définitive | tous | D-13414, P-D-64 | Fait | Proto : bandeau mode test, « Facture test finalisée » ; bascule réelle « arrive avec le nouveau flux » |
| Bascule en facturation réelle | Conditionnée au profil complet, flux de numérotation, factures test supprimées | tous | P-D-64, D-13414 | Partiel | Proto : toast seulement |
| Articles de démonstration | Articles d'exemple selon l'activité | tous | D-13414 | Absent | |
| Avance immédiate URSSAF (SAP) | Client inscrit à l'URSSAF, facture payée par l'URSSAF, suivi des demandes | module SAP / Pro (BILLING_API_TIERS_PRESTATION) | EX §4.2, D-13413, site | Absent | Module complémentaire (site) |
| Formulaire SAP envoyé au client | Le client remplit son inscription en ligne | Business | EX §4.2 (CLIENT_SAP_FORM), D-13413 | Absent | |
| Attestations fiscales SAP | Attestations annuelles pour les clients particuliers | Business | EX §2.3, §4.2 (BILLING_TAX_RETURN_DOCUMENT), D-13413 | Partiel | Proto : document « attestation » dans Documents, sans lien SAP [?] |
| Déclarations EMA / NOVA | Détail et totaux par période pour l'activité SAP | Business | EX §2.2, §4.2 (BILLING_NOVA_EMA) | Absent | |
| Éditeur IA dans les documents | Aide à la rédaction (raccourcir…) dans les textes riches | Business (ABBY_EDITOR_AI) | EX §4.2, D-9534 | Absent | « Raccourcir » inclus dans le gratuit (D-9534) |

---

## 2. Facturation électronique

| Fonctionnalité | Ce que ça fait | Plan requis | Source | Proto | Remarque |
|---|---|---|---|---|---|
| Page de présentation de la réforme | Obligations, vidéo, FAQ, webinaire | tous | D-13417 | Absent | |
| Choix d'Abby comme plateforme agréée (PDP) | Désigner Abby comme plateforme de réception / émission | tous | EX §2.4, D-13417 | Absent | |
| Mandat PDP en 3 étapes | Entreprise, signataire, signature électronique (Yousign), PDF du mandat | tous | EX §2.4, D-13417 | Absent | |
| Vérification d'identité du signataire | Dépôt de pièce d'identité, motifs de refus expliqués | tous | D-13417, D-12575 | Absent | |
| Inscription à l'annuaire | Confirmer, refuser ou reporter ; statut d'inscription et identifiant d'adressage | tous | D-13417, P-T-50 | Absent | |
| Entrée « Facturation électronique » du menu outils | Mène au mandat ou aux réglages selon l'état | tous | EX §0 | Absent | |
| Factures reçues : liste | Date, fournisseur, numéro, statut, TTC ; recherche, filtres statut et dates | tous (flag) | EX §2.4, D-13412 | Absent | |
| Avoirs reçus | Onglet dédié | tous (flag) | EX §2.4, D-13412 | Absent | |
| Détail d'une facture reçue | Informations, montants, aperçu PDF, téléchargement, chronologie des statuts | tous | EX §2.4, D-13412 | Absent | |
| Statuts de réception | Reçue, Encaissée, Refusée, Non délivrée, avec textes officiels | tous | EX §2.4 | Absent | |
| Refuser une facture reçue | Motif AFNOR, saisie « REFUSER », commentaire | tous | EX §2.4, D-13412 | Absent | |
| Contester une facture reçue | Motif, correction demandée (avoir, rectificative), commentaire | tous | D-13412, D-3844 | Absent | |
| Marquer une facture reçue comme payée | Menu « Marquer comme payé » | ? | D-12347 (backlog) | Absent | |
| Facture reçue en comptabilité | Entrée en compta et association des paiements | ? | P-T-50 jalon « Rapprochement compta » (2027-01) | Partiel | SPEC : « plus tard : facture électronique reçue » comme justificatif |
| Statuts de la facture émise | Acceptée, refusée, paiement en cours, payée, remontés par la plateforme | tous | P-T-50 (émission sept. 2027), SPEC §9 | Partiel | Simulés par le panneau de démo |
| Bandeau d'indisponibilité de la plateforme | Message quand Docoon / la PDP est indisponible | tous | D-13412, D-13417 | Absent | |
| E-reporting | Transmission des données de transaction (B2C, international) | ? | P-T-50 jalons E-reporting (2027) | Partiel | Hors périmètre de la V1 du proto (SPEC §1) : à prévoir |

---

## 3. Comptabilité

| Fonctionnalité | Ce que ça fait | Plan requis | Source | Proto | Remarque |
|---|---|---|---|---|---|
| Liste des transactions | Groupée par jour, libellé, montant, catégorie, TVA, justificatif ; « Tout y est » | Pro (banque) / tous (manuel) | EX §1.3, D-13429 | Fait | |
| Transactions à venir | Section des opérations futures en tête | ? | D-13429, D-5626 | Fait | |
| Recherche de transactions | Par libellé ou montant, avec suggestions | tous | EX §1.3, D-13429 | Fait | Proto : libellé, tiers ou montant |
| Filtres de transactions | Dates, montant min / max, Pro / Perso, avec / sans justificatif, catégories | tous | EX §1.3, D-13429 | Partiel | Proto : Toutes, À catégoriser, Sans justificatif ; pas de dates ni montants |
| Carte « à annoter » | Compteur de transactions à traiter, active le filtre | tous | EX §1.3, D-13429 | Partiel | Proto : compteur sur le filtre « À catégoriser » et digest dans la boîte |
| Catégorisation manuelle | Choisir le compte comptable / la catégorie, aussi dans la liste | Pro (banque) | EX §1.4, D-13429 | Fait | |
| Catégorisation automatique (IA) | Abby propose ou pose la catégorie et la TVA | ? | EX §1.4 [?], D-13429 (suggestions) | Fait | Proto : Abby remplit sans confirmation, tag « Suggérée » ; moteur réel non confirmé |
| Annotation en chaîne | Passer à la transaction suivante sans quitter | tous | D-13429 | Fait | |
| Ventilation | Répartir une transaction sur plusieurs lignes (montant, compte, TVA), écart signalé | Pro | EX §1.3, D-13429 | Fait | |
| TVA sur une transaction | Taux par ligne, masquée si non assujetti | Pro | EX §1.5, D-13429 | Fait | Masquage si franchise : question ouverte du proto |
| Fournisseur ou client d'une transaction | Tiers associé, création d'un nouveau fournisseur | tous | EX §1.3, D-3154 | Fait | |
| Moyen de paiement et type d'opération | Espèces, carte… ; recette, dépense, remboursement, avoir | tous | EX §1.3, D-13429 | Partiel | Proto : moyen de paiement affiché, pas de type d'opération |
| Transaction verrouillée | Libellé, date, montant bancaires non modifiables | tous | EX §1.3 | Fait | |
| Factures associées à une transaction | Numéros de factures liées | tous | EX §1.3 | Fait | |
| Opération personnelle | Exclure une transaction de la compta pro | tous | EX §1.3 | Partiel | Proto : via les catégories personnelles, plus de case à part |
| Règles de catégorisation | Créer des règles (libellé → compte, TVA) appliquées automatiquement | Business | EX §1.4, D-13429 | Absent | Question ouverte dans `transactions.md` |
| Comptes comptables personnalisés | Créer, modifier, supprimer avec réaffectation | Pro (ACCOUNTING_ACCOUNTING_ACCOUNT_CUSTOMISATION) | EX §4.2, D-13416, D-13429 | Absent | |
| Plan comptable | Comptes par catégorie, recherche, niveaux | Pro | D-13416 | Partiel | Proto : familles Professionnelles / Personnelles, sous-catégories approchées |
| Justificatif sur une transaction | Déposer, voir, retirer un fichier | Pro | EX §1.6, D-13429 | Fait | |
| Lecture du justificatif (OCR) | Nom, montant, date, catégorie lus dans le fichier | Business | EX §1.6, §4.2 (BILLING_BANK_ATTACHMENT_OCR), D-13436 | Fait | Proto : préremplit fournisseur, lignes et TVA (simulé) |
| Page « Justificatifs en attente » | Justificatifs déposés non rattachés : liste, recherche, filtres, actions | Pro (?) | EX §1.6, D-13436 | Absent | Proto : événement « Justificatifs manquants » dans la boîte |
| Dépôt de justificatifs en vrac | Déposer plusieurs fichiers, rattachement ensuite | ? | D-13436, contrat boîte | Absent | |
| Associer un justificatif existant | Joindre un justificatif en attente à une transaction | tous | D-13436 | Absent | |
| Cachet électronique | Justificatif certifié (valeur probante) | Business | EX §1.6, §4.2 (ELECTRONIC_SEAL) | Absent | |
| Saisie manuelle de transactions | Compte « saisie manuelle » : ajouter, modifier, supprimer | tous | SPEC §8.3 | Fait | Nouveauté du revamp (remplace la saisie directe dans les livres) |
| Livre des recettes | Liste des recettes, totaux par période, filtres, remplissage auto par les factures payées | Free | EX §2.1, D-13431 | Partiel | Proto : document calculé dans Documents, non éditable |
| Saisie manuelle d'une recette | Ajouter, modifier, supprimer une recette | Free | EX §2.1, D-13431 | Partiel | Proto : via le compte en saisie manuelle |
| Import de recettes | Importer des factures / recettes depuis un fichier | Free | EX §2.7, D-13431 | Absent | |
| Registre des achats | Dépenses (HT, TVA, TTC, fournisseur, pièces), multi-lignes, remboursements | Free | EX §2.1, D-13435, P-D-66 | Partiel | Proto : document calculé depuis les transactions |
| Saisie manuelle d'une dépense | Ajouter une dépense, y compris depuis un justificatif | Free | D-3119, D-3150, D-13435 | Partiel | Proto : via le compte en saisie manuelle |
| Ancien livre des achats | Consultation et migration des anciennes lignes | Free | EX §2.1, D-13435 | Absent | À décider : à reprendre ou non |
| Résultats | Synthèse recettes / dépenses | Pro (ACCOUNTING_RESULT) | EX §2.1, D-13426 | Absent | |
| Compte de résultat | Totaux recettes, dépenses, résultat sur une période, export | Pro | EX §2.1, §4.2, D-13426 | Absent | Proto : « récapitulatif annuel » s'en approche [?] |
| Fournisseurs | Liste, fiche, création (dont par recherche), modification, suppression, import | tous | EX §2.8, D-13422, P-D-66 | Absent | Proto : contacts « fournisseur » sans écran |
| Déclaration URSSAF | Calcul des cotisations, déclaration et paiement depuis Abby, déclaration à 0 € | Start | EX §2.2, §4.2, D-13441, site | Absent | |
| Calendrier et rappels URSSAF | Prochaine échéance, rappels (e-mail, push) | Free (rappels) | EX §4.2 (ACCOUNTING_URSSAF_CFE_IMPOTS_REMINDERS), D-13441 | Absent | |
| Historique des déclarations URSSAF | 25 dernières déclarations, détail, téléchargement | Start | EX §2.2, D-13441 | Absent | |
| Paiement par mandat SEPA | Créer, révoquer un mandat ; paiement des cotisations | Start | EX §2.2, D-13441 | Absent | |
| Connexion du compte URSSAF | SIRET, date de naissance, CIPAV ; réparation automatique | Start | D-13441, D-13437 | Absent | |
| « J'ai déclaré ailleurs » | Marquer une déclaration faite hors Abby | Start | D-13441 | Absent | |
| Estimation des cotisations | Cotisations estimées selon le CA (ACRE comprise) | Free | site, D-13449, D-13416 | Absent | |
| Déclaration de TVA | Parcours vérification, catégorisation, validation, remboursement de crédit | Pro | EX §2.2, §4.2, D-13430 | Partiel | Proto : document « TVA » calculé, sans parcours de déclaration |
| Onboarding TVA | Régime, périodicité, méthode (encaissements / débits) | Pro | EX §2.2, D-13430 | Absent | |
| Seuils de TVA et de CA | Alerte de dépassement de franchise et de plafond micro | Free | site, D-13430, D-13449 | Absent | |
| Conformité TVA 2027 | Nouvelles mentions CIBS, fin du régime réel simplifié, profil fiscal | tous | P-D-96 | Absent | Échéance 1er janvier 2027 |
| Déclaration de résultat / 2042-C-PRO | Cases fiscales, résultat fiscal, déclaration d'impôts | Business | EX §4.2 (ACCOUNTING_2042_C_PRO_DECLARATION), D-13426, site | Absent | |
| Paramètres de cotisations | Régime, taux, versement libératoire, ACRE | tous | D-13416 | Absent | |
| Source du chiffre d'affaires | Calcul du CA depuis les factures ou le compte bancaire | tous | D-13416 | Absent | |
| Comptabilité avancée | Activer la compta d'engagement / avancée | Pro | site, D-13416 | Absent | Contenu exact [?] |
| Attestations fiscales | Télécharger les attestations | Business | EX §2.3 | Partiel | Proto : carte « attestation » dans Documents ; destinataire à confirmer [?] |
| Bilan / liasse pour les sociétés | Documents de fin d'exercice selon le statut | ? | aucune | Absent | Rien trouvé dans l'existant [?] |
| Transactions similaires / rapprochement auto | Appliquer un choix aux transactions semblables | ? | D-13429, SPEC §9.13 | Absent | Retiré du proto le 6 nov., « plus tard » |
| Comptes multiples Pro / Perso | Filtre Pro / Perso sur les transactions | tous | EX §1.3 | Partiel | Proto : remplacé par les catégories personnelles |
| Compta en lecture seule sous Pro | Transactions du compte pro visibles, compta verrouillée sous Pro | Start | D-13843 | Fait | |
| Catégories favorites, personnaliser les catégories | Favoris et catégories personnelles | ? | transactions.md | Absent | Noté « pas encore » dans le proto |
| Montant encaissé modifiable au rapprochement | Ajuster le montant lors du rapprochement | tous | D-11619 | Absent | |
| Copie des montants de déclaration | Copier les montants à reporter sur impots.gouv | ? | D-13430 | Absent | |
| Guide de transition TVA | Tâches, progression, vidéo | ? | D-13430 | Absent | |

---

## 4. Banque

| Fonctionnalité | Ce que ça fait | Plan requis | Source | Proto | Remarque |
|---|---|---|---|---|---|
| Connexion bancaire Bridge | Connecter une banque, choisir la date de début d'import | Pro (1 banque) | EX §1.1, D-13432, site | Fait | Simulée |
| Plusieurs banques | Synchroniser plusieurs banques | Business | EX §4.2, §4.3 | Fait | |
| Gestion des banques connectées | Liste des banques, état, dernier rafraîchissement | Pro | EX §1.1, D-13432 | Partiel | Proto : sélecteur de compte avec heure de mise à jour ; pas de page de gestion |
| Reconnecter une banque | Reconnexion quand l'accès expire ou est en erreur | Pro | EX §1.1, D-13432, D-1433 | Absent | |
| Archiver / supprimer une banque | Archiver (non réversible) ou supprimer avec ses transactions | Pro | EX §1.1, D-13432 | Partiel | Proto : « Déconnecter cette banque » |
| Forcer la synchronisation | Relancer une synchro | ? | D-13733 (dashboard), D-13432 | Absent | |
| Sélecteur de compte avec solde | Comptes, logo, solde, date de mise à jour | tous | EX §1.1, D-13432 | Fait | Proto : vue « Tous les comptes » et renommage en plus |
| Devise étrangère sur les comptes | Soldes et transactions en devise | ? | D-13432 | Absent | |
| Compte pro : présentation et éligibilité | Bientôt / liste d'attente / mise à niveau / ouverture | Start | EX §1.8, D-13424 | Partiel | Proto : point de départ avec trois choix et invitation au bon plan ; pas de liste d'attente |
| Compte pro : ouverture | Redirection vers Swan, modale explicite | Start | EX §1.8, P-D-57 WebBanking | Partiel | Proto : compte pro ouvert directement |
| Compte pro : suivi de la demande | Actions requises, vérification (< 72 h), refusée, active | Start | EX §1.8 | Absent | |
| Compte pro : onboarding intégré | Formulaire d'ouverture dans Abby (entreprise, activité, représentants), reprise | Start | P-D-57 jalon Onboarding | Absent | Jalon à venir |
| Transactions du compte pro | Même rendu et mêmes actions de compta que Bridge | Start (lecture), Pro (compta) | D-4810, D-13843 | Fait | |
| Virements : historique | Liste et détail des virements passés | Start | CP-virements, D-11848 | Fait | |
| Virements : à venir | Programmés et récurrents, annulation | Start | CP-virements, D-11851, D-11852 | Fait | |
| Nouveau virement | Instantané, standard, programmé, récurrent ; validation forte Swan | Start | CP-virements, D-11847 | Fait | SCA simulée |
| Bénéficiaires | Liste, création avec vérification nom / IBAN (VoP), virement depuis un bénéficiaire | Start | CP-virements, D-11854, D-11855 | Fait | |
| Virements international et groupé | Collecte de l'intérêt, « Bientôt disponible » | Start | CP-virements, D-11853 | Fait | |
| Cartes : commande | Formule Standard / Premium, virtuelle ou virtuelle + physique | Start | CP-cartes, D-9859 | Fait | |
| Cartes : activation et détail | Activer la physique, voir numéros et code PIN | Start | CP-cartes | Fait | |
| Cartes : limite de dépenses | Plafond glissant ou calendaire | Start | CP-cartes, D-9863 | Fait | |
| Cartes : paramètres de paiement | En ligne, retrait, international, hors euro | Start | CP-cartes, D-9865 | Fait | |
| Cartes : blocage et déblocage | Blocage temporaire, blocage après 3 PIN | Start | CP-cartes | Fait | |
| Cartes : opposition et résiliation | Opposition virtuelle / physique, résiliation du contrat | Start | CP-cartes, D-9876 | Fait | |
| Cartes : blocages par Swan | Fraude, non-livraison, annulation du contrat | Start | CP-cartes, D-10224 | Fait | Déclenchés depuis le panneau de démo |
| Cartes bloquées au plan Free | Bandeau et commande bloquée après un downgrade | Free | CP-cartes §14, P-D-57 SAV | Fait | |
| RIB du compte pro | Consulter, copier, télécharger | Start | CP-RIB, D-13424 | Fait | |
| Appliquer le RIB pro aux factures | Incitation dans RIB, transactions vides, paramètres, éditeur | Start | CP-RIB §3 | Fait | |
| RIB d'une banque connectée | Onglet RIB d'une banque Bridge | Pro | SPEC §8.3 | Fait | |
| Paramètres du compte pro | Langue des documents officiels, conditions Swan, clôture du compte (SCA) | Start | P-D-57 SAV, D-13861, D-13851 | Absent | |
| Bandeau de clôture en cours | Rappel de ce qu'il reste à faire pendant la clôture | Start | P-D-57 SAV | Absent | |
| Relances d'ouverture du compte pro | E-mails si l'ouverture n'avance pas | Start | D-12006 | Absent | Hors écran, mais dépend de l'état du compte |
| Vérification d'identité (KYC) | Pièce d'identité, documents demandés par Swan | Start | P-D-57 Onboarding, D-12575 | Absent | |

---

## 5. Documents et exports

| Fonctionnalité | Ce que ça fait | Plan requis | Source | Proto | Remarque |
|---|---|---|---|---|---|
| Page Exports | Tous les exports au même endroit | Pro (CSV / Excel) | EX §2.6, D-13448 | Partiel | Proto : boutons « Exporter » simulés |
| Export des documents de vente | Factures, devis, bons de commande, avoirs | Pro | EX §2.6 | Partiel | Proto : menu « L'export arrive… » |
| Export des contacts, organisations, fournisseurs, articles | CSV / Excel | Pro | EX §2.6 | Absent | |
| Export des livres et du compte de résultat | PDF, CSV, XLSX sur une période | Pro | EX §2.6, D-13431, D-13426 | Partiel | Proto : Télécharger et Exporter (CSV, FEC) simulés |
| Export FEC | Fichier des écritures comptables | ? | SPEC (proto) | Partiel | Mentionné seulement par le proto ; existence dans Abby non confirmée [?] |
| Documents générés consultables | Livres, TVA, attestation, récapitulatif annuel, par année | tous | SPEC §8.6 | Fait | Nouveauté du revamp ; chaque ligne renvoie à sa transaction |
| Envoi à l'expert-comptable | Transmettre les documents au comptable | Business (accès comptable) | EX §2.6 [?] | Partiel | Proto : bouton simulé ; pas d'écran dans l'existant |
| Accès de l'expert-comptable | Invité qui consulte le compte | Business | EX §4.2 (USERS_ADD_ACCOUNTANT) | Absent | |
| Imports génériques | Clients, fournisseurs, articles, recettes | tous | EX §2.7 | Absent | |
| Dossiers personnels et upload | Ranger ses propres documents | ? | contrat boîte (V2 wireframes) | Absent | Hors périmètre V1 du proto |
| Mandats et documents officiels | Mandat PDP signé, mandats SEPA, conditions Swan | tous | D-13417, EX §2.2, P-D-57 | Absent | À ranger quelque part (Documents ?) |

---

## 6. Notifications et boîte de réception

| Fonctionnalité | Ce que ça fait | Plan requis | Source | Proto | Remarque |
|---|---|---|---|---|---|
| Boîte de réception | Événements à traiter, détail et action | tous | SPEC §8.5, contrat boîte | Fait | N'existe pas aujourd'hui (EX §3.1) |
| Push facture payée en ligne | Notification mobile | ? | EX §3.2 | Partiel | Proto : événement « Facture payée » |
| Push devis signé | Notification mobile | ? | EX §3.2 | Absent | |
| Rappel de déclaration URSSAF | Push et e-mail | Free | EX §3.2, D-13146 | Absent | |
| Push par document électronique reçu | Une notification par facture ou avoir reçu | tous | EX §3.2, D-14032, D-10150 | Absent | |
| E-mail première facture reçue | Prévenir de la première facture électronique | tous | EX §3.3, D-10337 | Absent | |
| Préférences de notification | Réglage par événement et par canal | ? | D-11810 (en specs) | Absent | |
| Tâches d'onboarding (barre latérale) | Liste de tâches, compteur dans l'onglet du navigateur | tous | EX §3.1 | Absent | |
| Bandeaux d'alerte | Impayé d'abonnement, carte expirée, TVA, maintenance | tous | D-13458, D-13446 | Partiel | Proto : bandeau mode test seulement |
| Nouveautés produit | Featurebase : nouveautés et idées | tous | D-13458, D-5088 | Absent | |

---

## 7. Accueil et analyse

| Fonctionnalité | Ce que ça fait | Plan requis | Source | Proto | Remarque |
|---|---|---|---|---|---|
| Message d'accueil | Salutation selon l'heure | tous | D-13449 | Partiel | Proto : « Bonjour Camille » |
| Cartes de résumé par section | Boîte, factures en attente, soldes, derniers documents | tous | SPEC §8.2 | Partiel | Proto : 4 cartes ; bento plus complet dans `revamp/accueil` |
| Période analysée | Mois, trimestre, année, tout | tous | D-13449 | Absent | |
| Recettes et dépenses | Totaux encaissés et dépensés | tous | D-13449 | Absent | |
| Graphique recettes / dépenses | Barres, empilé ou courbe | tous | D-13449 | Absent | Analyses : « Bientôt disponible » |
| Historique limité selon le plan | 90 jours en Start, 4 mois en Pro (?), au-delà verrouillé | Start / Pro | EX §4.2 (STATISTICS_4_MONTHS_HISTORY), D-13449, D-12221 | Absent | Règle exacte à confirmer [?] |
| Top revenus et dépenses | Principaux postes | tous | D-13449 | Absent | |
| Top clients | Meilleurs clients, montants en attente et en retard | tous | D-13449 | Absent | |
| Top produits | Produits les plus vendus | tous | D-13449 | Absent | |
| Carte factures en attente ou en retard | 5 lignes avec actions | tous | D-13449 | Partiel | Proto : nombre et montant en attente |
| Plafond de CA micro | Suivi des seuils, modale des seuils | tous | D-13449 | Absent | |
| Carte TVA | TVA de la période, détail | Pro | D-13449 | Absent | |
| Carte déclarations URSSAF | Prochaines déclarations et cotisations | tous | D-13449 | Absent | |
| Carte comptes bancaires | Soldes des comptes synchronisés | Pro | D-13449 | Partiel | Proto : solde de tous les comptes |
| Cartes promotionnelles | Webinaire, facturation électronique | tous | D-13449 | Absent | |
| Recherche globale (⌘K) | Clients, documents, pages, actions rapides, calculatrice, IA | tous | D-13452 | Absent | Proto : champ de recherche non fonctionnel (SPEC §8.1) |
| Assistant IA Abby Intelligence | Chat qui répond et agit (documents, déclarations, relances) | liste d'attente | D-13438, P-D-84 | Absent | Hors périmètre V1 du proto |

---

## 8. Onboarding et profil entreprise

| Fonctionnalité | Ce que ça fait | Plan requis | Source | Proto | Remarque |
|---|---|---|---|---|---|
| Inscription e-mail / mot de passe | Créer son compte | tous | D-13439 | Absent | Fait dans `revamp/onboarding` |
| Connexion Google et Apple | Inscription et connexion sociales | tous | D-13439 | Absent | Fait dans `revamp/onboarding` |
| Mot de passe oublié | E-mail de réinitialisation | tous | D-13439 | Absent | Fait dans `revamp/onboarding` |
| Vérification de l'e-mail par code | Code à 6 chiffres, envoi de documents bloqué sans vérification | tous | D-13440, P-D-101 | Absent | Fait dans `revamp/onboarding` |
| Parcours d'onboarding | Activité, statut, TVA, fonctionnalité principale, bienvenue | tous | D-13454 | Absent | Repris et réordonné dans `revamp/onboarding` |
| Recherche de l'entreprise (SIRENE) | Retrouver son entreprise par nom ou SIRET | tous | D-13455 | Absent | Fait dans `revamp/onboarding` |
| Création d'entreprise | Parcours de création, offres, paiement, suivi du dossier (LegalPlace) | offres création | D-13442, site | Absent | Parcours D dans `revamp/onboarding` |
| Code de parrainage à l'inscription | Conservé jusqu'à la fin de l'onboarding | tous | D-13439, D-13454 | Absent | |
| Guide de démarrage | Étapes selon le persona, vidéos, webinaires | tous | D-13437, P-D-88 | Absent | Place des « premiers pas » ouverte (contrat accueil Q12) |
| Onboarding facturation | Premier choix test / réel, profil complété, numérotation | tous | P-D-64 | Partiel | Proto : `billingMode` test / réel, bandeau ; flux de bascule absent |
| Profil incomplet | Inviter à compléter (SIRET…) | tous | SPEC §8.5 | Partiel | Proto : événement « Profil incomplet » |
| Fiche entreprise | Identité, statut, régime fiscal, adresse, registres (RCS, RNA, NAF) | tous | D-13455 | Absent | |
| Changer d'entreprise | Rattacher une autre entreprise sans perdre ses documents | tous | D-13455 | Absent | |
| Profil personnel | Nom, civilité, naissance, téléphone, avatar | tous | D-13443 | Absent | |
| E-mail et mot de passe | Changer d'adresse, de mot de passe, de mode de connexion | tous | D-13443 | Absent | |
| Journal d'activité | Connexions avec IP, navigateur, date | tous | D-13443 | Absent | |
| Suppression du compte | Enquête, code de confirmation | tous | D-13443 | Absent | |
| Double authentification | Passkey ou application | tous | P-D-85 (backlog) | Absent | Projet à venir |
| Essai Business | 14 jours, carte dans le menu, fin d'essai, relance d'essai | tous | D-13444, P-D-89, site | Absent | Prévu dans le contrat accueil (carte menu) |
| Parcours CMA | Marque, connexion, onboarding, migration des données CMA | partenaire | D-13451, P-D-68 | Absent | |
| Connexion pour applis tierces (OAuth / MCP) | Autoriser une appli (Claude, ChatGPT, Stripe App) | ? | D-13439, P-T-100 | Absent | |

---

## 9. Paramètres

| Fonctionnalité | Ce que ça fait | Plan requis | Source | Proto | Remarque |
|---|---|---|---|---|---|
| Menu des paramètres | Sections selon plan et persona | tous | D-13456 | Partiel | Proto : page « Bientôt disponible » |
| Entreprise et informations légales | Voir domaine 8 | tous | D-13455 | Absent | |
| Administration URSSAF | Régime et périodicité URSSAF | tous | D-13455 | Absent | |
| Paramètres TVA | Régime, périodicité, méthode, mentions | Pro | D-13430 | Absent | |
| Paramètres de cotisations | Voir domaine 3 | tous | D-13416 | Absent | |
| Plan comptable | Voir domaine 3 | Pro | D-13416 | Absent | |
| Paramètres de facturation : apparence | Thèmes | Start / Pro / Business | D-13423 | Absent | |
| Paramètres de facturation : mentions et numérotation | Voir domaine 1.3 | tous | D-13421 | Absent | |
| Paramètres de paiement | RIB, moyens de paiement, délai, pénalités | tous | D-13421 | Absent | Le proto applique le RIB pro, sans écran de réglage |
| Internationalisation | Langue, pays, devise par défaut | Business | D-13421 | Absent | |
| Rentabilité et stock | Marge et frais par défaut, activation du stock | Business | D-13421 | Absent | |
| Fournisseur d'e-mail | Envoi par Abby ou Gmail, adresse d'envoi | Business (Gmail) | D-13415 | Absent | |
| Personnalisation des e-mails | Objet et corps avec variables, par type de document | Pro | EX §4.2 (BILLING_EMAIL_CUSTOMISATION), D-13415 | Absent | |
| Signature d'e-mail | Signature ajoutée aux envois | Business | EX §4.2 (BILLING_SET_EMAIL_SIGNATURE) | Absent | |
| Relances par défaut | Fréquence et nombre de relances | Pro | D-13415 | Absent | |
| Réglages du paiement en ligne | Stripe, moyens, activation globale | Start | D-13411 | Absent | |
| Avance immédiate (réglage) | Visible pour une activité SAP | module SAP | D-13413 | Absent | |
| Banques connectées | Voir domaine 4 | Pro | EX §1.1 | Absent | |
| Compte pro | Voir domaine 4 | Start | P-D-57 SAV | Absent | |
| Facturation électronique (réglages) | Statut, mandat, annuaire | tous | EX §0, D-13417 | Absent | |
| Collaborateurs | Ajouter, réinitialiser le mot de passe, supprimer | Business | EX §4.2, D-13455, site | Absent | |
| Expert-comptable | Ajouter son comptable | Business | EX §4.2 | Absent | |
| Grille des offres | Free, Start, Pro, Business, mensuel ou annuel | tous | D-13444, site | Absent | Proto : panneau de démo pour changer de plan |
| Verrous et écran d'offre | Badge de plan, modale d'offre, essai | tous | D-13444, P-D-87, P-D-90 | Partiel | Proto : « Disponible en Pro », invitations au bon plan |
| Conseiller de plan | Questionnaire de recommandation | tous | D-13444 | Absent | |
| Paiement de l'abonnement | Carte, PayPal, Apple Pay, Google Pay, 3D Secure, codes promo | tous | D-13446 | Absent | Le paiement est dans `revamp/onboarding` |
| Gestion de l'abonnement | Plan actif, prochain paiement, changement de plan avec prorata | tous | D-13446 | Absent | |
| Moyens de paiement enregistrés | Ajouter, modifier, supprimer une carte | tous | D-13446 | Absent | |
| Résiliation et pause | Enquête de départ, pause de 3 mois, réduction | tous | D-13446 | Absent | |
| Modules complémentaires | Ajouter des options (SAP, création) | ? | D-13446, site | Absent | |
| Clés API | Créer, lister, révoquer | ? | D-13456 | Absent | Plan non précisé [?] |
| Intégrations connectées | Liste et déconnexion (Make…) | Free (PRODUCTIVITY_INTEGRATIONS) | EX §4.2, D-13448, D-13456 | Absent | |
| Catalogue d'intégrations | Applis tierces, fiche, activation | tous | D-13448, D-13447 | Absent | Shopify en backlog (P-D-75) |
| Catalogue MCP | Connecter Abby à un assistant IA | ? | D-13447 | Absent | |
| Fonctionnalités expérimentales | Activer des fonctions en aperçu | tous | D-13456 | Absent | |
| Parrainage | Code, invitations, suivi des filleuls, gains et retrait | tous | D-13448, site | Absent | Gain selon le plan (site) |
| Centre de ressources | Assistance juridique Caarl, tutoriels IA, partenaires | Business (Caarl) | D-13447, site | Absent | |
| Communauté | Forum et événements | tous | D-13448 | Absent | |
| Aide et support | Centre d'aide, chat Intercom, ticket, rendez-vous ; prioritaire en Pro / Business | Free (ticket), Start (chat) | EX §4.2, D-13458, site | Absent | |
| Abby CE | Avantages salariés (HappyPal) par SSO | abby_ce | EX §4.1, D-13458 | Absent | |

---

## 10. Mobile (ce qui n'existe que sur mobile, ou mobile d'abord)

Le proto nouvelle-nav est desktop uniquement (SPEC §2) : tout ce qui suit est hors de son périmètre. Le contrat accueil prévoit une barre de 5 onglets sur mobile.

| Fonctionnalité | Ce que ça fait | Plan requis | Source | Proto | Remarque |
|---|---|---|---|---|---|
| Section « À traiter » de l'accueil | Factures en retard, transactions à catégoriser | Pro (banque) | EX §3.1, D-11664 | Absent | Ancêtre de la boîte de réception |
| Justificatif par photo | Prendre une photo, galerie, fichiers | Pro | EX §1.6 | Absent | |
| Notifications push | Facture payée, devis signé, URSSAF, document reçu, compte pro, cartes | ? | EX §3.2, D-11550, D-13678 | Absent | |
| Ouverture du bon écran depuis une push | Routage du tap | ? | D-14287, T-5707 | Absent | |
| Widget iOS | Widget d'écran d'accueil | ? | D-13514 (backlog) | Absent | |
| Déverrouillage Face ID | Biométrie à l'ouverture | ? | D-12928 (backlog) | Absent | |
| Vérification d'identité par photo | Pièce d'identité (Didit) | ? | D-12575 | Absent | |
| Onglet Compte : Transactions et Compte pro | Présentation et statuts Swan du compte pro | Start | EX §1.2, §1.8 | Absent | |
| Synchronisation bancaire mobile | Banques populaires, date d'import, succès | Pro | EX §1.1, D-14269 | Absent | |
| Catégorisation mobile | Catégories puis sous-catégories, « Classé ! » | Pro | EX §1.4 | Absent | |
| Déclaration et paiement URSSAF mobile | Déclarer et payer, contrôle de cohérence | Start | EX §2.2, D-5392, T-5598 | Absent | |
| Mandat URSSAF dans les réglages | Révoquer ou reconnecter le mandat | Start | D-11487, D-13920 | Absent | |
| Contester une facture reçue (mobile) | Assistant plein écran | tous | EX §2.4, D-3844 | Absent | |
| Abby Intelligence mobile | Chat avec cartes d'actions | liste d'attente | D-5063 à D-5080 | Absent | |
| Abonnement mobile | Paiement en WebView, page « Mes abonnements », paywall unique | tous | D-5959, D-14006 | Absent | |
| Nouveautés produit dans l'app | Featurebase | tous | D-5088 | Absent | |
| Raccourci Analyse → factures en retard | Lien direct depuis l'écran Analyse | tous | D-12443 | Absent | |

---

## Points incertains [?]

1. **Catégorisation automatique** : le marketing parle d'IA, D-13429 cite des « suggestions intelligentes », mais le code d'affectation n'a pas été trouvé (EX §1.4, §6). Le proto suppose un moteur qui pose catégorie, TVA, tiers et justificatif.
2. **Héritage des plans** : BANKING_PRO_ACCOUNT n'apparaît que dans Start (EX §4.2). Le site présente des plans cumulatifs ; non vérifié dans le code.
3. **Pièces jointes aux documents** : BILLING_ATTACHMENT (Pro) et BILLING_FILE_ATTACHMENT (Business) coexistent ; différence non établie.
4. **Historique des statistiques** : STATISTICS_4_MONTHS_HISTORY en Pro, mais D-13449 parle de 90 jours en Start. Règle exacte à confirmer.
5. **Attestations fiscales** : attestations pour les clients SAP ou pour l'utilisateur ? (EX §2.3, §6). Le proto en fait un document généré générique.
6. **Comptabilité avancée** (site, Pro) : contenu précis non documenté (comptes personnalisés ? résultats ?).
7. **Bilan et liasse fiscale pour les sociétés** : rien trouvé ; Abby semble centré micro / EI. À confirmer selon les statuts couverts.
8. **Export FEC** : seul le proto le mentionne ; formats confirmés : CSV, XLSX, PDF (EX §2.6, D-13431).
9. **Envoi à l'expert-comptable** : pas d'écran dans l'existant (EX §2.6) ; seul l'accès comptable (Business) existe.
10. **Compte pro sur le web v2** : EX dit « aucune trace » (relevé daté), alors que D-13424 décrit une page /banking, un RIB et des réglages compte pro en v2. Le relevé EX est probablement antérieur au déploiement du jalon WebBanking (79 %).
11. **Clés API et intégrations** : plan requis non trouvé (le site ne les mentionne pas dans la grille).
12. **Factures reçues et compta** : leur passage en écriture comptable (jalon « Rapprochement compta », 2027-01) et leur place dans le revamp (transaction « en attente » selon les wireframes) restent à trancher.
13. **Push « facture payée en ligne » et « devis signé »** : types existants côté API (EX §3.2), statut de déploiement non vérifié.
14. **Bons de commande** : présents dans la matrice Free et les onglets ; le modèle de données du proto ne les porte pas encore.
15. **D-3844 / D-10148** : même titre (contestation), l'un est probablement la version mobile ; non vérifié.
16. **Comptage de la synthèse** : une ligne de tableau = une fonction. Les lignes de Paramètres qui renvoient à un autre domaine (« Voir domaine 3 ») sont comptées dans les deux domaines : le total contient donc quelques doublons volontaires (l'écran de réglage et la fonction sont deux choses à reconstruire).
