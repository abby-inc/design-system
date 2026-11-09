# Plan du revamp : tout couvrir sans rien perdre

Établi le 2026-11-08 à partir de [`inventaire-fonctionnel.md`](inventaire-fonctionnel.md) (311 fonctions : 47 faites dans le proto nouvelle-nav, 60 partielles, 204 absentes). La section Productivité est exclue.

## Comment l'ordre est choisi

1. **L'obligation légale d'abord.** Réception des factures électroniques obligatoire depuis septembre 2026, numérotation et mentions TVA au 1er janvier 2027 (P-D-96), émission obligatoire en septembre 2027.
2. **Ce que l'utilisateur fait chaque semaine avant ce qu'il fait une fois par an.** Facturer et encaisser avant déclarer, déclarer avant analyser.
3. **Les fondations avant ce qui s'appuie dessus.** Le profil entreprise et les réglages de facturation conditionnent la facture réelle ; la facture reçue alimente la compta ; les cartes de l'accueil reprennent des données construites ailleurs.
4. **Les fonctions Business et de niche en dernier.** Elles touchent peu d'utilisateurs et réutilisent les écrans des étapes précédentes.

Chaque étape se termine par un proto jouable de bout en bout, vérifié à l'écran, puis par les specs et tickets Linear de l'étape.

## Règles communes (valables à chaque étape)

- **Navigation** : un titre, une seule rangée de sections ou d'onglets, un seul bouton principal en haut à droite. Pas de sous-menu dans le menu latéral. Les vues secondaires d'un onglet sont des filtres en pastilles.
- **Détail** : panneau latéral par-dessus la liste, avec précédente / suivante dans la liste filtrée. La création et l'édition lourdes passent en plein écran (comme l'éditeur de facture et les tunnels du compte pro).
- **Verrous de plan** : chaque fonction payante affiche le même encart « Disponible en … » et l'invitation au bon plan, déjà en place dans Comptes.
- **Données de démo** : chaque étape ajoute ce qu'il faut aux scénarios, et le panneau de démo permet de déclencher les événements extérieurs (paiement, refus, URSSAF…).

---

## Étape 1 · Facturation complète (cœur)

**But** : une facture, un devis et un avoir se font entièrement dans le nouveau produit, sans retour à l'ancien.

| Bloc | Contenu | Inventaire |
|---|---|---|
| Éditeur | Unité et description par ligne, TVA par ligne (2,1 à 20 %, UE, hors UE), remises par ligne et globale, débours, livraison de biens, réordonner et dupliquer les lignes, mentions légales complètes, date et adresse de livraison, titre du document | 1.1 |
| Articles dans l'éditeur | Sélecteur qui reprend prix, unité, TVA, description ; créer un article depuis la ligne | 1.1 |
| Actions sur un document | Dupliquer, supprimer, archiver, télécharger le PDF, modifier une facture finalisée (avec avertissement) | 1.1 |
| Avoirs | Créer depuis une facture (annulation totale ou partielle), depuis un acompte, ou à partir de rien ; liés à la facture dans la liste | 1.1 |
| Encaissement | Encaisser à la main (moyen, montant, date, compte), paiements multiples, reste dû, marquer non payé, rapprochement avec une transaction suggérée | 1.2 |
| Envoi par e-mail | Écran d'envoi : destinataires, copie, objet, message, pièces jointes, aperçu | 1.2 |
| Devis | Éditeur (validité, bon pour accord), statut signé / refusé, signature en ligne, conversion en facture | 1.1 |
| Acomptes | Facture d'acompte (montant ou %), reste à facturer, déduction sur la facture finale | 1.1 |
| Clients | Fiche client (CA, retards, documents), entreprises avec contacts rattachés, recherche SIRENE, IBAN et préférences, créer un document depuis un client, archiver, importer | 1.3 |
| Articles | Créer, modifier, dupliquer, supprimer, types (prestation, marchandise, débours), import / export | 1.3 |

**Décision déjà prise** : les bons de commande sont retirés (8 nov.). À confirmer côté produit : que deviennent les bons de commande existants des utilisateurs (lecture seule ? export ?).

## Étape 2 · Factures reçues et facturation électronique

**But** : couvrir l'obligation déjà en vigueur, et finir le cycle de la facture émise.

| Bloc | Contenu | Inventaire |
|---|---|---|
| Mandat et adhésion | Page de présentation de la réforme, choix d'Abby comme plateforme agréée, mandat en 3 étapes avec signature et vérification d'identité, inscription à l'annuaire | 2 |
| Factures reçues | Liste (fournisseur, numéro, statut, montant), avoirs reçus, détail avec aperçu PDF et chronologie, statuts officiels (Reçue, Encaissée, Refusée, Non délivrée) | 2 |
| Agir sur une facture reçue | Refuser (motif AFNOR), contester (correction demandée), marquer comme payée | 2 |
| Lien avec la compta | La facture reçue devient le justificatif de la transaction qui la paie (ou une transaction « en attente ») | 2, 3 |
| Fiabilité | Bandeau quand la plateforme est indisponible ; événements dans la boîte de réception (document reçu, première facture reçue) | 2, 6 |

**À trancher** : où vivent les factures reçues dans la navigation. Proposition : une section « Achats » à côté de Factures et Devis dans Facturation, ou dans Comptes à côté des transactions qu'elles justifient.

## Étape 3 · Profil entreprise, réglages de facturation et onboarding facturation

**But** : passer en facturation réelle avec un profil conforme, avant l'échéance du 1er janvier 2027.

| Bloc | Contenu | Inventaire |
|---|---|---|
| Profil entreprise | Recherche de l'entreprise, saisie manuelle conditionnelle, cas « en cours d'immatriculation » (D-2423, D-2440) ; fiche entreprise dans les paramètres | 8 |
| Mode test → réel | Choix « Comment souhaites-tu facturer ? », clients et articles de test, bascule définitive avec numérotation, écran de succès (D-2441 à D-2446) | 1.3, 8 |
| Numérotation | Préfixe, compteur, format d'année, remise à zéro, nouvelles règles 2027 (P-D-96) | 1.3 |
| Mentions et conditions par défaut | Mention TVA, CGV, médiateur, pénalités, escompte, moyens de paiement acceptés, conformité TVA 2027 | 1.3, 3 |
| Apparence | Thèmes (logo, couleurs, typo, mise en page), choix depuis l'éditeur, retrait du filigrane, logos de pied de page (P-D-93) | 1.3 |
| E-mails | Modèles d'e-mail par type de document, signature, expéditeur (Abby ou Gmail) | 9 |

## Étape 4 · Se faire payer plus vite

| Bloc | Contenu | Inventaire |
|---|---|---|
| Relances | Relances automatiques d'impayés (fréquence, nombre, modèles), historique par facture, réglages par défaut | 1.2, 9 |
| Récurrence | Factures récurrentes (fréquence, début, fin, envoi automatique), liste des récurrences | 1.2 |
| Paiement en ligne | Connexion Stripe, lien de paiement dans la facture, liste des documents payables en ligne, réglages et frais (P-D-98) | 1.2, 9 |
| Portail client | Page publique où le client voit, paie et signe ; lien à copier | 1.2 |
| Stripe App | Suivi et réglage des factures créées depuis Stripe (P-D-69) | 1.2 |

## Étape 5 · Comptabilité et déclarations

**But** : le principe du revamp, « Abby prépare, tu valides », appliqué aux déclarations.

| Bloc | Contenu | Inventaire |
|---|---|---|
| URSSAF | Connexion du compte, estimation des cotisations, déclaration et paiement par mandat SEPA, déclaration à 0 €, « j'ai déclaré ailleurs », calendrier et rappels, historique | 3 |
| TVA | Onboarding TVA (régime, périodicité, méthode), parcours de déclaration, seuils de franchise et de plafond micro, montants à copier sur impots.gouv, guide de transition | 3 |
| Impôt sur le revenu | 2042-C-PRO, résultat fiscal | 3 |
| Résultats | Résultats et compte de résultat sur une période, export | 3 |
| Fournisseurs | Liste, fiche, création (avec recherche), import | 3 |
| Justificatifs | Page des justificatifs en attente, dépôt en vrac, associer un justificatif existant, cachet électronique (Business) | 3 |
| Transactions | Filtres complets (dates, montants, Pro / Perso, catégories), type d'opération, règles de catégorisation, comptes comptables personnalisés, catégories favorites | 3 |
| Réglages | Cotisations (régime, ACRE, versement libératoire), source du CA, plan comptable | 3, 9 |

**À trancher** : reprise de l'ancien livre des achats ; existence du FEC ; bilan et liasse pour les sociétés (rien dans l'existant).

## Étape 6 · Accueil, analyses et recherche

| Bloc | Contenu | Inventaire |
|---|---|---|
| Accueil | Reprendre le bento de `revamp/accueil` dans nouvelle-nav : recettes et dépenses, factures en attente et en retard avec actions, prochaines déclarations, TVA de la période, soldes | 7 |
| Analyses | Période, graphique recettes / dépenses, tops clients, produits, dépenses, plafonds de CA, historique limité selon le plan | 7 |
| Recherche globale | ⌘K : clients, documents, pages, actions rapides | 7 |
| Boîte de réception | Préférences de notification, bandeaux d'alerte (impayé d'abonnement, carte expirée, maintenance), nouveautés produit | 6 |

## Étape 7 · Compte, abonnement et paramètres

| Bloc | Contenu | Inventaire |
|---|---|---|
| Compte personnel | Profil, e-mail et mot de passe, journal d'activité, suppression du compte, double authentification (P-D-85) | 8 |
| Abonnement | Grille des offres, conseiller de plan, essai Business, paiement, gestion (prorata), moyens de paiement, résiliation et pause, modules complémentaires | 9 |
| Équipe | Collaborateurs, accès expert-comptable, envoi des documents au comptable | 5, 9 |
| Banques connectées | Page de gestion, reconnexion, synchronisation forcée, archivage | 4 |
| Compte pro | Suivi de la demande d'ouverture, onboarding intégré et KYC (P-D-57), paramètres (langue, conditions Swan), clôture | 4 |
| Exports et imports | Page Exports (documents, contacts, livres, compte de résultat), imports génériques | 5 |
| Écosystème | Clés API, intégrations, catalogue MCP et connexion des applis tierces, parrainage, aide et support, centre de ressources, Abby CE, fonctionnalités expérimentales | 9 |

## Étape 8 · Fonctions Business et cas particuliers

| Bloc | Contenu | Inventaire |
|---|---|---|
| Services à la personne | Avance immédiate URSSAF, formulaire SAP envoyé au client, attestations fiscales SAP, EMA / NOVA | 1.3 |
| International | Multi-devises, langue du document, devise des comptes | 1.1, 4, 9 |
| Gestion | Stock, marge et rentabilité, notes internes sur un document, pièces jointes, suivi d'ouverture des e-mails, éditeur IA | 1 |
| Partenaires | Parcours CMA, création d'entreprise (LegalPlace) | 8 |
| Abby Intelligence | Assistant IA (liste d'attente, P-D-84) | 7 |

## Étape 9 · Mobile

Le proto nouvelle-nav est desktop. Le mobile reprend chaque étape une fois validée sur le web, avec ce qui n'existe que là : barre de 5 onglets (contrat accueil), notifications push et ouverture du bon écran, justificatif en photo, déclaration URSSAF mobile, Face ID, widget iOS, contestation plein écran (inventaire § 10).

---

## Décisions à prendre (par ordre d'urgence)

1. **Factures reçues** : dans Facturation (section Achats) ou dans Comptes ? (étape 2)
2. **Bons de commande existants** : que voient les utilisateurs qui en ont ? (étape 1)
3. **Premiers pas** : où vit le guide de démarrage dans la nouvelle navigation ? (étape 3 ou 6)
4. **Ancien livre des achats, FEC, bilan des sociétés** : à reprendre ou non ? (étape 5)
5. **Règles de catégorisation et transactions similaires** : retirées du proto le 6 nov. ; les remettre ? (étape 5)
6. **Les 16 points incertains** de l'inventaire, à confirmer avec l'équipe tech.

---

## État du proto au 8 novembre 2026 (soir)

Décisions prises avec Grégoire : voir `~/.claude-abby/CLAUDE.md` (navigation, vouvoiement, factures reçues, catégorisation, premiers pas, périmètre).

| Étape | Livré dans le proto | Reste simulé ou à reprendre |
|---|---|---|
| 1. Facturation complète | Devis, acomptes, avoirs, factures dans un seul modèle ; éditeur (TVA, unité, remise, débours par ligne, remise globale, titre, livraison, e-mail d'envoi) ; encaissement avec rapprochement, non payée, corriger, dupliquer, archiver ; devis signé / refusé, acompte, facture finale ; clients (fiche, recherche d'entreprise, contacts, import) ; articles | PDF réel ; texte riche des descriptions ; bons de commande retirés |
| 2. Facturation électronique | Mandat (entreprise, signataire, signature), annuaire, factures reçues jointes à leur paiement ou rangées dans Documents › Factures reçues, refus (motifs AFNOR), contestation, marquer payée, panne de plateforme | E-reporting ; révocation du mandat |
| 3. Onboarding et réglages | Personnalisation, profil d'entreprise (recherche, saisie, immatriculation en cours), choix test / réel, blocage profil incomplet, numérotation, bascule test → réel ; Paramètres › Entreprise, Facturation (numérotation, conditions, mentions, apparence, e-mails), Facturation électronique | Logo réel (fichier) |
| 4. Se faire payer | Relances manuelles et automatiques, factures récurrentes, paiement en ligne Stripe, portail client (payer, signer) | Paiement Stripe réel (simulé) |
| 5. Compta et déclarations | Déclarations URSSAF / TVA / revenus / NOVA préparées par Abby, proposées dans la Boîte de réception quand elles sont prêtes et rangées dans Documents › Déclarations une fois déposées (pas de section dédiée, décision du 9 nov.), connexion URSSAF et mandat SEPA, réglages comptables et plan comptable, préférences de catégorie retenues et appliquées aux semblables, justificatifs en vrac et en attente, fournisseurs, compte de résultat, FEC | Calculs indicatifs (taux 2026 et plafonds 2025 à vérifier) |
| 6. Accueil et analyses | Accueil en tableau de bord, Analyses (graphique, tops, seuils), recherche ⌘K, premiers pas dans la boîte | — |
| 7. Compte et paramètres | Profil, sécurité, notifications, abonnement (grille, pause, résiliation, modules), équipe et comptable, banques et compte pro, intégrations, API, MCP, parrainage, aide, avant-première | Beaucoup d'actions sont des toasts de démo |
| 8. Business | Abby Intelligence (réponses et actions confirmées), stock, devise et langue, services à la personne (avance immédiate, attestations, NOVA) | — |
| 9. Mobile | Hors périmètre (décision du 8 nov.) | — |
