# Wireframes Abby : résumé détaillé par écran

Source : artifact https://claude.ai/artifact/9mxyaPSDLCmxt9FuzAmtA6 (version 1793087887-ef75), fichiers `project/*.dc.html`.
Toutes les maquettes font 1280 x 800 px, police IBM Plex Sans, fond #F6F5F1, bleu d'action #2F55C4, bordures #D6D3CB, texte secondaire #5C5A54.
Les montants et dates sont des placeholders (`X XXX,XX €`, `[date]`, `[Client A]`).

Remarques de périmètre :
- Aucune annotation de type post-it dans les fichiers. Les seules « notes » sont des textes d'interface (encadré d'aide, bandeau).
- `V2-Facturation.dc.html` est lié depuis la nav V2 mais n'est pas dans l'artifact : aucune maquette V2 de Facturation.
- Les liens `Inbox.dc.html`, `Facturation.dc.html`, `Comptes.dc.html`, `Analyses.dc.html` du Main (V1) pointent vers des fichiers absents de l'artifact.
- Le contexte de `canvas.json` (notes V3) n'a pas été lu ici : le résumé se base uniquement sur les fichiers HTML.

---

## 1. Navigation globale

### 1.1 Sidebar (identique sur toutes les frames V2 et V3 avec app, largeur 232 px)
Ordre des entrées, de haut en bas :
1. Logo Abby (carré gris + texte « Abby »)
2. **Accueil** (icône maison)
3. **Boîte de réception** (icône tiroir) avec pastille bleue « 4 » à droite
4. **Facturation** (icône document)
5. **Comptes** (icône banque / colonnes)
6. **Documents** (icône dossier)
7. **Analyses** (icône barres) : lien `#`, aucune maquette
8. Bas de sidebar (poussé en bas par `margin-top: auto`) :
   - **Paramètres** (icône engrenage)
   - Bloc utilisateur : avatar rond, « [Nom entreprise] » (13 px, medium), « [Prénom Nom] » (12 px, gris)

États : entrée active = fond #E6ECFA, texte bleu #2F55C4, gras 600. Dans `V3-Test-comptes`, l'active est #CFE7DD (teinte verte du mode test).
Dans `V3-Comptes-depart`, aucune entrée n'est active.

### 1.2 Où sont les comptes
- **Pas dans la sidebar globale.** Ils apparaissent dans une seconde colonne « Mes comptes » (220 px, séparée par un filet) à l'intérieur de la page Comptes (voir section 4).
- En V2, les comptes sont au contraire des cartes en haut de la page Comptes, avec une carte « Tous les comptes » (voir section 7).

### 1.3 Accueil (`Main.dc.html`, V1 « nav + bento »)
Non repris dans V2/V3 : c'est le tableau de bord actuel.
- Header 64 px : titre « Accueil », recherche (280 px, placeholder « Rechercher… ⌘K »), bouton primaire « + Créer », cloche (Notifications).
- Titre de page : « Bonjour [Prénom] » (24 px) + « Voici où en est ton activité ».
- Grille bento 4 colonnes x 2 lignes, gap 16 px :
  - **Chiffre d'affaires** (2 colonnes) : « X XXX,XX € » (28 px), mini barres (12 barres, la dernière en bleu), lien « Analyses → ».
  - **Solde** : « X XXX,XX € », sous-texte « Compte pro · [Banque connectée] », boutons « Virement » et « RIB », lien « Comptes → ».
  - **À faire** (2 lignes de haut) : cases à cocher, lien « Tout voir → ». Items :
    - « Déclaration TVA prête à valider » + pastille ambre « Échéance [date] »
    - « 3 transactions sans justificatif » + pastille grise « Comptes »
    - « Relancer facture F-[n°] » + pastille « Facturation »
    - « Renseigner mon SIRET » + pastille bleue « Profil »
  - **Factures en attente** (2 colonnes) : tableau Facture / Client / Échéance / Statut. Lignes : F-[n°] [Client A] « En retard » (ambre) ; [Client B] « Envoyée » (bleu) ; [Client C] « Brouillon » (gris). Lien « Facturation → ».
  - **Dernières transactions** : [Client A] + X XXX €, [Fournisseur B] - XXX €, [Abonnement] - XX € (pas de lien).
  - **Documents récents** : « Déclaration TVA - [période] », « Livre des recettes - [année] », « Attestation fiscale ». Lien « Documents → ».
- Bouton flottant bas-droite : pilule noire #1F1F1C, icône étoile, texte « Abby IA », aria « Ouvrir l'assistant IA ».

---

## 2. Boîte de réception

Deux familles de frames : V2 (`V2-Inbox`) et V3 (`V3-Inbox-facture`, `V3-Inbox-digest`). Les deux ont une sidebar globale.

### 2.1 V2 · `V2-Inbox.dc.html` (liste + digest)
- **Header 64 px** : titre h1 « Boîte de réception » (20 px), recherche 280 px, bouton « Fréquence des digests » (contour), cloche.
- **Colonne gauche** (410 px, filet droit) :
  - Onglets : **Tout** (actif) / À faire / Facturation / Activité.
  - Groupe « Cette semaine » :
    1. Fond bleu clair #E6ECFA (sélectionné). Pastille « Digest ». « [n] transactions pré-catégorisées ». « Abby a proposé une catégorie pour chacune. »
    2. Pastille ambre « À faire ». « [n] justificatifs manquants ». « Dépose-les en vrac, Abby les rattache. »
    3. Pastille verte « Facturation ». « F-[n°] acceptée par [Client A] ». « Paiement attendu le [date] sur le compte pro. »
    4. Pastille ambre « Facturation ». « F-[n°] refusée par [Client C] ». « Motif : [motif]. Corriger ou créer un avoir ? »
  - Groupe « Plus tôt » :
    5. Pastille ambre « Déclaration ». « TVA [période] prête à valider ». « Pré-remplie depuis tes transactions. »
    6. Pastille bleue « Profil ». « Ton entreprise est immatriculée ? ». « Ajoute ton SIRET pour finaliser ton profil. »
  - Icônes : carré 32 px à gauche de chaque item (sparkle pour le digest, flèche d'upload, document, crayon pour le profil).
- **Colonne droite** (détail du digest, padding 24 px) :
  - Pastilles « Digest » (bleu) et « [mois] » (gris).
  - Titre h2 20 px : « [n] transactions pré-catégorisées ».
  - Texte : « Vérifie les propositions, décoche celles à revoir, puis valide. Elles seront reportées dans tes livres comptables. »
  - Tableau : colonne case à cocher, Transaction, Catégorie proposée (pastille), Montant.
    - CB [Marchand], Logiciels, - XX,XX € (coché)
    - PRLV [Assurance], Assurance, - XX,XX € (coché)
    - VIR [Client B], Prestation, + XXX,XX € (coché)
    - CB [Restaurant], pastille ambre « À préciser », - XX,XX € (non coché)
  - Zone de dépôt pointillée : « Et tes justificatifs ? Dépose-les ici en vrac ».
  - Pied : bouton contour « Ouvrir dans Comptes », bouton primaire « Valider la sélection ».

### 2.2 V3 · `V3-Inbox-facture.dc.html` (événement facture)
- **Pas de header** de page. Sidebar globale, puis deux colonnes.
- **Colonne gauche** (400 px, filet droit, fond blanc) :
  - Titre h2 20 px « Boîte de réception » en haut. **Pas d'onglets ni de recherche, pas de groupes par date.**
  - 4 items (même ordre que le badge « 4 ») :
    1. **Actif** (fond #E6ECFA) : « Facturation · il y a 2 h » / « F-[n°] refusée par [Client C] » / « Motif à consulter ».
    2. « Comptes · cette semaine » / « [n] transactions à confirmer » / « Catégories déjà proposées ».
    3. « Facturation · hier » / « F-[n°] acceptée par [Client B] » / « Paiement attendu le [date] ».
    4. « Comptes · lundi » / « [n] justificatifs manquants » / « Dépose-les en vrac ».
  - Chaque item : carré 32 px à icône (document pour Facturation, banque pour Comptes, upload pour justificatifs), eyebrow gris 12 px, titre 14 px medium, sous-texte gris 12 px.
- **Colonne droite** (padding 32 px / 40 px) :
  - Eyebrow gris « Facturation ».
  - Titre h2 22 px : « [Client C] a refusé la facture F-[n°] ».
  - Carte blanche : ligne « F-[n°] · [Client C] » à gauche, « XXX,XX € » en gras à droite ; libellé gris « Motif du refus indiqué par le client » ; citation dans un encadré #F6F5F1 : « [Motif du refus] ».
  - Paragraphe gris : « Tu peux corriger la facture et la renvoyer, ou l'annuler avec un avoir. »
  - Boutons : **Corriger et renvoyer** (primaire), **Créer un avoir** (contour), **Voir la facture** (contour).
- Pas de frame pour l'événement « acceptée » ni pour « justificatifs manquants » : seuls les items de liste existent.

### 2.3 V3 · `V3-Inbox-digest.dc.html` (transactions à confirmer)
- Même structure de colonnes que 2.2. C'est l'item 2 (« Comptes · cette semaine ») qui est actif.
- Colonne droite :
  - Eyebrow gris « Comptes ».
  - Titre h2 22 px : « [n] transactions à confirmer cette semaine ».
  - Paragraphe : « Abby a proposé une catégorie pour chacune. Décoche celles à revoir, puis confirme. »
  - Tableau (5 colonnes : case 7 %, Transaction 33 %, Compte 20 %, Catégorie proposée 22 %, Montant 18 %) :
    - [x] CB [Marchand] / Compte pro / pastille bleue « Logiciels » / - XX,XX €
    - [x] PRLV [Assurance] / Compte pro / « Assurance » / - XX,XX €
    - [x] VIR [Client B] / [Banque] / « Prestation » / + XXX,XX €
    - [ ] CB [Restaurant] / Compte pro / pastille ambre « À préciser » / - XX,XX € (non coché)
  - Boutons : **Confirmer la sélection** (primaire), **Ouvrir dans Comptes** (contour).
- Différence avec V2 : pas de pastille « Digest », pas de mois, bouton « Confirmer » au lieu de « Valider ».

---

## 3. Documents

### 3.1 V2 · `V2-Documents.dc.html` (dossiers + tableau)
- Header : titre « Documents », recherche, bouton contour **Importer** (+), cloche.
- **Sous-nav dossiers** (220 px, carte blanche) :
  - Section « Générés par Abby » (icône cadenas) : **Livre des recettes** (actif), Livre des achats, Déclarations, Factures émises, Factures reçues, Attestations.
  - Section « Mes dossiers » : Contrats, Juridique, bouton pointillé « + Nouveau dossier ».
- **Contenu** :
  - Titre h2 18 px « Livre des recettes - [année] », pastille grise « Lecture seule », boutons « Année : [année] » et « Télécharger ».
  - Bandeau bleu clair : « Généré automatiquement à partir de [n] transactions entrantes ventilées. Pour corriger une ligne, modifie la transaction dans Comptes. »
  - Tableau : Date, Libellé, Client, Mode, Montant, Origine (lien « Compte pro → », « Manuel → », « [Banque] → » vers la page Comptes V2).
  - Deux cartes en bas : « Total recettes » (XX XXX,XX €) et « Transactions entrantes non ventilées » ([n], lien « Les ventiler → » vers Comptes).

### 3.2 V3 · `V3-Documents.dc.html` (grille de cartes)
- Sidebar globale (Documents actif). **Pas de sous-nav dossiers.**
- Header de contenu : titre h2 22 px « Documents », bouton contour **Année : [année]** à droite.
- Paragraphe : « Abby génère tes documents à partir de tes transactions et de tes factures. Ouvre-les pour les consulter, les télécharger ou les transmettre. »
- Grille 3 colonnes, 6 cartes (vignette 120 px grise avec icône document + titre 15 px medium + méta 12 px gris) :
  1. **Livre des recettes** : « [année] · à jour »
  2. **Livre des achats** : « [année] · à jour »
  3. **Déclaration de TVA** : « [période] · prête »
  4. **Attestation URSSAF** : « [période] »
  5. **Récapitulatif annuel** : « [année] » (icône barres)
  6. **Factures émises** : « [n] fichiers »
- Pas de bouton Importer.

### 3.3 V3 · `V3-Document-consulte.dc.html` (consultation)
- Sidebar globale (Documents actif). Fond de zone de contenu #F6F5F1.
- Lien retour « ← Documents » en haut à gauche.
- **Aperçu** centré, carte blanche 560 px, ombre légère, padding 36 px :
  - Titre 18 px gras « Livre des recettes [année] ».
  - « [Nom entreprise] · SIRET [n°] ».
  - 6 lignes (date 80 px / libellé / montant) : Prestation [Client A] ; Vente marché ; Prestation [Client B] ; F-[n°] [Client D] ; Vente marché ; Prestation [Client A]. Filets entre lignes.
- **Panneau droit** (300 px, filet gauche, fond blanc) :
  - Titre h2 18 px « Livre des recettes ».
  - « Généré le [date] · [n] lignes ».
  - Actions empilées : **Télécharger en PDF** (primaire), **Exporter en CSV** (contour), **Envoyer à mon comptable** (contour).
  - Encadré en bas : « Une ligne à corriger ? Elle vient d'une transaction : modifie-la dans Comptes, le document se met à jour. »

---

## 4. Comptes

Règle V3 : un compte à la fois, pas de vue « tous les comptes ». Seul le compte en saisie manuelle peut recevoir une transaction ajoutée à la main.

### 4.1 Structure commune V3 (comptes manuel et pro)
- Sidebar globale (Comptes actif).
- **Sous-nav « Mes comptes »** (220 px, fond blanc, filet droit) :
  - Eyebrow gris « Mes comptes ».
  - Entrées (icône + nom 14 px + sous-texte 12 px gris) :
    1. **Saisie manuelle** / « Ajout à la main » (actif : fond #E9E7E1, gras)
    2. **Compte pro** / « Abby × Swan »
    3. **[Banque]** / « Connectée via Bridge »
  - Bouton pointillé « + Ajouter un compte » (en bas de liste).
- **Contenu** (padding 28 px / 32 px) : ligne d'en-tête (titre h2 24 px, sous-titre gris, « Solde » + « X XXX,XX € » 22 px), onglets (filet bas, onglet actif souligné bleu 2 px), puis section tableau.

### 4.2 Compte en saisie manuelle · `V3-Compte-manuel.dc.html`
- Titre « Saisie manuelle », sous-titre « Tu ajoutes toi-même tes entrées et sorties ».
- Solde « X XXX,XX € ».
- Bouton primaire **+ Ajouter une transaction** (icône plus), à droite de l'en-tête.
- Onglets : **Transactions** seul (pas d'autres onglets).
- Tableau 4 colonnes : Date (16 %), Libellé (44 %), Catégorie (22 %), Montant (18 %). Pas de colonne justificatif.
  1. [date] / Vente marché du samedi / Ventes / + XXX,XX €
  2. [date] / Achat fournitures / Fournitures / - XX,XX €
  3. [date] / Paiement [Client A] / Prestation / + X XXX,XX €
  4. [date] / Abonnement [logiciel] / pastille ambre « À catégoriser » / - XX,XX €
  5. [date] / Repas client / Restauration / - XX,XX €

### 4.3 Ajout d'une transaction · `V3-Compte-manuel-ajout.dc.html`
- Même écran que 4.2 avec un voile sombre rgba(31,31,28,.45) par-dessus.
- Modale 520 px, radius 14 px, titre 20 px **Ajouter une transaction**.
- Segmenté type : **Entrée d'argent** (sélectionné, fond blanc + ombre) / Sortie d'argent.
- Ligne 2 champs : **Montant** (valeur « 0,00 € ») et **Date** (valeur « [jj/mm/aaaa] »).
- Champ **Libellé** (placeholder « Ex. Vente marché du samedi »).
- Segmenté **Catégorie** : **Ventes** (sélectionné) / Prestation / Autre…
- Zone pointillée : « Ajouter un justificatif (facultatif) » (icône upload).
- Pied : **Annuler** (contour) et **Ajouter** (primaire), alignés à droite.
- Pas de champ compte, pas de champ TVA.

### 4.4 Compte pro · `V3-Compte-pro.dc.html`
- Sous-nav : Compte pro actif. En-tête : titre « Compte pro », sous-titre « FR76 •••• [IBAN] · Abby × Swan », « Solde X XXX,XX € ».
- Bouton contour **Faire un virement** (icône avion en papier), à droite.
- Onglets : **Transactions** (actif) / Virements / Cartes / RIB.
- **Bandeau** bleu clair #E6ECFA (icône étoile) : « [n] catégories proposées par Abby, à confirmer » + bouton contour **Tout revoir** à droite.
- Tableau 5 colonnes : Date (14 %), Libellé (34 %), Catégorie (20 %), Justificatif (16 %), Montant (16 %).
  1. [date] / VIR [Client A] / Prestation / pastille verte « Joint » / + X XXX,XX €
  2. [date] / CB [Marchand] / pastille bleue « Logiciels ? » / pastille ambre « Manquant » / - XX,XX €
  3. [date] / PRLV [Assurance] / pastille bleue « Assurance ? » / « Joint » / - XX,XX €
  4. [date] / CB [Restaurant] / pastille ambre « À catégoriser » / pastille ambre « Manquant » / - XX,XX €
  5. [date] / VIR [Client B] / Prestation / « Joint » / + XXX,XX €
- Pas de bouton « Ajouter une transaction » (compte bancaire, saisie impossible).

### 4.5 Premier accès aux comptes · `V3-Comptes-depart.dc.html`
- **Pas de sous-nav Mes comptes**, pas d'élément actif dans la sidebar. Contenu centré (colonne 600 px, vertical centré).
- Titre h2 26 px : « Ta compta part de tes transactions ».
- Paragraphe : « Chaque entrée ou sortie d'argent devient une transaction. Tu la catégorises, Abby génère tes documents comptables. Choisis d'où viennent tes transactions : »
- 3 cartes-boutons (icône carré 44 px à gauche, titre 16 px gras, pastille, sous-texte 13 px) :
  1. **Ouvrir un compte pro Abby** (bordure bleue 2 px, sélectionnée par défaut) / pastille bleue « Recommandé » / « Tes transactions arrivent toutes seules. » / flèche à droite.
  2. **Connecter ma banque** / pastille grise « Pro » / « Synchronisation automatique de tes comptes existants. »
  3. **Saisir mes transactions à la main** / pastille grise « Gratuit » / « Sans connecter de banque. Ton compte en saisie manuelle est déjà prêt. »
- Pas de bouton Continuer ni de lien Plus tard : le choix est un clic direct sur la carte (à confirmer, voir section 7).

---

## 5. Facturation (lien depuis la nav)

Seule la version V3 existe (`V3-Facturation.dc.html`). Pas de frame V2.
- Sidebar globale (Facturation actif). Pas de header.
- Titre h2 22 px « Factures », bouton primaire **+ Nouvelle facture** (icône plus) à droite.
- Onglets : **Factures** (actif) / Devis / Avoirs.
- Bandeau gris #F6F5F1 (icône horloge) : « Les statuts se mettent à jour tout seuls via la facturation électronique : tu n'as plus à les changer. »
- Tableau 5 colonnes : N° (14 %), Client (30 %), Date (18 %), Montant TTC (20 %), Statut (18 %).
  1. F-[n°] / [Client A] / [date] / X XXX,XX € / pastille verte « Payée »
  2. F-[n°] / [Client B] / [date] / X XXX,XX € / pastille bleue « Acceptée »
  3. F-[n°] / [Client C] / [date] / XXX,XX € / pastille ambre « Refusée » + point ambre (indicateur d'attention)
  4. F-[n°] / [Client D] / [date] / XXX,XX € / pastille grise « Envoyée »
  5. (sans numéro) / [Client E] / (sans date) / XXX,XX € / pastille grise « Brouillon »
- Statuts visibles : Payée, Acceptée, Refusée, Envoyée, Brouillon. Pas de statut « En retard » (présent dans l'accueil V1).
- Le point ambre sur « Refusée » n'est pas expliqué dans la maquette.

---

## 6. Bienvenue et mode test

### 6.1 Arrivée · `V3-Bienvenue.dc.html`
- **Pas de sidebar ni de header** : écran plein, fond #F6F5F1.
- Barre haut : logo Abby + « Abby », lien à droite **Aller directement au produit**.
- Au centre (colonne 720 px) :
  - Mascotte : cercle 64 px en pointillé, légende « [Mascotte] ».
  - Titre h2 28 px centré : « Ton espace est prêt, [Prénom]. » puis retour à la ligne « Par quoi on commence ? ».
  - **Champ de saisie** arrondi 16 px (hauteur 64 px) : placeholder « Dis-moi ce que tu veux faire », bouton carré bleu 44 px « Envoyer » à droite.
  - Chips de suggestions (pilules 36 px, bordure grise) : **Créer ma première facture**, **Connecter ma banque**, **Ajouter une dépense**, **Compléter mon profil**.
  - Lien-bouton vert pâle (#E8F3EF, texte #1E5C4B) : **Explorer toute l'app en mode test →**.

### 6.2 Mode test (Comptes) · `V3-Test-comptes.dc.html`
- Fond général teinté #E8F3EF. **Bandeau haut 40 px** vert foncé #1E5C4B, texte blanc centré : gras « Mode test » + « Toute l'app avec des données d'exemple · tout est débloqué · rien n'est réellement envoyé » + bouton contour blanc **Quitter le mode test**.
- Sidebar teintée verte (#F7FCFA), entrée Comptes active en #CFE7DD.
- Sous-nav « Mes comptes » : **Saisie manuelle** / « Ajout à la main » ; **Compte pro** (actif, fond #D4EAE2) / « Exemple » ; **Banque Démo** / « Exemple » ; bouton « + Ajouter un compte ».
- En-tête : « Compte pro », « Compte d'exemple · Abby × Swan », **Solde 12 480,00 €**, bouton « Faire un virement ».
- Onglets : Transactions / Virements / **Cartes** (actif) / RIB.
- Deux cartes bancaires côte à côte (110 px de haut) :
  - Carte noire « Carte physique » / « •••• 4821 » / sous-texte « Plafond 2 500 € / mois » / bouton « Gérer ».
  - Carte bleue « Carte virtuelle » / « •••• 9930 » / sous-texte « Abonnements » / bouton « Gérer ».
- Paragraphe bas : « En mode test, tu découvres tout ce que permet le compte pro, sans l'ouvrir pour de vrai. »
- Dans cette frame, le compte « Saisie manuelle » est listé mais la vue active est le compte pro.

---

## 7. Questions ouvertes et contradictions V2 / V3

### 7.1 Contradictions directes
1. **Vue « tous les comptes »** : V2 `V2-Comptes` affiche une carte « Tous les comptes » (X XXX,XX €, « 3 comptes ») et un bouton « Saisir une transaction » global. V3 interdit cette vue (« un compte à la fois »). Ce qui est retenu : V3.
2. **Ajout de transaction** : V2 le bouton « Saisir une transaction » est sur la page globale. V3 n'existe que sur le compte manuel. Ce qui est retenu : V3.
3. **Onglets des comptes** : V2 a les mêmes 4 onglets (Transactions, RIB, Virements, Cartes) partout. V3 adapte selon le type (pro : Transactions, Virements, Cartes, RIB ; manuel : Transactions seul). Ce qui est retenu : V3.
4. **Filtres de la liste de transactions** : V2 a « À valider (n) », « Sans justificatif (n) », « Entrées / Sorties », « Tout valider ». V3 n'en a aucun (seul le bandeau « Tout revoir » sur compte pro).
5. **Panneau de détail d'une transaction** : V2 `V2-Comptes-…` (page transactions) a un panneau droit (300 px) avec statut, catégorie suggérée, TVA (20 / 10 / 5,5 / 0 %), zone de dépôt du justificatif, boutons Ignorer / Valider. V3 n'a aucun panneau de détail. TVA absente de la modale V3.
6. **Section « À venir »** : V2 liste les factures acceptées à venir sur le compte (date prévue, « → Compte pro »). V3 `V3-Compte-pro` n'a pas cette section, alors que les notes V3 disent que l'acceptation arrive dans la boîte de réception.
7. **Boîte de réception** : V2 a des onglets (Tout / À faire / Facturation / Activité), des groupes « Cette semaine » et « Plus tôt », une pastille « Digest » et un bouton « Fréquence des digests ». V3 n'a ni onglets, ni groupes, ni bouton de fréquence (à confirmer, voir 7.2).
8. **Items de la boîte de réception** : V2 contient « TVA prête à valider » et « Renseigner mon SIRET ». V3 ne contient que 4 types d'événements (facture refusée, transactions à confirmer, facture acceptée, justificatifs manquants).
9. **Libellés** : V2 « Valider la sélection » / V3 « Confirmer la sélection ». V2 « Virement » (header Comptes) / V3 « Faire un virement ».
10. **Documents** : V2 a une sous-nav de dossiers (Livre des recettes, Livre des achats, Déclarations, Factures émises, Factures reçues, Attestations, Contrats, Juridique) et un bouton Importer. V3 a une grille de 6 cartes, sans import. V2 indique « Lecture seule », V3 propose « Envoyer à mon comptable ».
11. **Attestation** : V2 Main affiche « Attestation fiscale » ; V2 Documents a un dossier « Attestations » ; V3 affiche « Attestation URSSAF ».
12. **Onboarding comptes** : V2 `V2-Comptes-setup` a un titre « Comment veux-tu suivre ton argent ? », un bouton « Continuer » et un lien « Plus tard ». V3 `V3-Comptes-depart` a un titre différent (« Ta compta part de tes transactions »), pas de bouton Continuer ni Plus tard, et le clic sur une carte décide directement. V2 propose « Continuer en saisie manuelle », V3 « Saisir mes transactions à la main ».
13. **Textes des cartes d'onboarding** : V2 « Ouvrir un compte pro Abby » décrit « avec cartes, virements et RIB » ; V3 dit « Tes transactions arrivent toutes seules ».
14. **Factures** : V1 Accueil a le statut « En retard » ; V3 Facturation n'en a pas.
15. **Accueil** : V1 a le bouton flottant « Abby IA ». Absent de V2 et V3.
16. **Header** : V2 et V1 ont un header 64 px (titre, recherche, cloche). V3 n'a aucun header de page : titre directement dans le contenu, eyebrow gris au-dessus.

### 7.2 Questions ouvertes (à trancher)
1. **Où vit la TVA** dans la V3 (modale d'ajout, détail) ? La V2 a un champ TVA sur la transaction.
2. **Où vit le justificatif** en V3 : colonne Justificatif (compte pro), champ facultatif dans la modale (manuel). Quelle action le pill « Joint » / « Manquant » permet-il ? Que signifie « Joint » (justificatif rattaché) ?
3. **Catégories** : la modale V3 propose Ventes / Prestation / Autre…, alors que les tableaux affichent Fournitures, Restauration, Abonnement, Assurance, Logiciels. Quelle est la liste canonique ?
4. **Bouton « Tout revoir »** (compte pro) et **digest « à confirmer »** (boîte de réception) : même action ou deux parcours ? Le bandeau renvoie-t-il vers la boîte ?
5. **Fréquence des digests** : bouton présent en V2, absent en V3. Le réglage existe-t-il encore ?
6. **Section « À venir »** : supprimée en V3 ou seulement non dessinée ? Où apparaît une facture acceptée en attente de paiement ?
7. **Frames manquantes en V3** : événement « facture acceptée », événement « justificatifs manquants », et la version « facture envoyée puis payée » ne sont pas dessinés. Seul le refus a un détail (`V3-Inbox-facture`).
8. **Statut « En retard »** : présent en V1 Accueil, absent du tableau Facturation V3. Le point ambre sur « Refusée » n'est pas expliqué.
9. **Compte en saisie manuelle et TVA** : sans TVA, comment un livre des recettes V3 sera-t-il conforme pour un auto-entrepreneur ?
10. **Mode test** : la sous-nav montre « Saisie manuelle » sans l'afficher sélectionnée ; vérifier que le bouton « Ajouter une transaction » est bien désactivé ou factice hors compte manuel.
11. **Accueil V3** : l'écran « Bienvenue » remplace-t-il l'Accueil V1 au premier accès seulement ? L'Accueil V1 (bento) reste-t-il le point d'entrée ensuite ? Le champ de saisie IA est-il le même que « Abby IA » ?
12. **Onboarding** : sans bouton Continuer, la carte « Ouvrir un compte pro » est-elle un choix immédiat (irréversible au clic) ou une sélection préalable ?
13. **Analyses** : entrée de nav présente partout, aucune maquette.
14. **Documents** : V3 n'a plus de dossiers « Déclarations », « Factures reçues », « Contrats », « Juridique ». Ces documents sont-ils ailleurs ou abandonnés ?
