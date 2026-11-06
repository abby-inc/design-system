# Compte pro — section RIB (web desktop)

Spécification fonctionnelle extraite du jalon **RIB Management** (projet Linear « Compte pro », P-D-57) et du Figma `25cD4iXFqob0y6RFF8Y2WJ` (« 🏦 Compte pro »). Périmètre : webapp desktop uniquement, le mobile est ignoré. Objectif : servir de base à un prototype fidèle.

Sources lues :

- Tickets « story » web : D-5620, D-5621, D-5622, D-5623, D-5624, D-5625.
- Sous-tickets web et domaine : D-12279, D-12281, D-12282, D-12289, D-12290, D-12306, D-12307, D-12325, D-12326, D-12327, D-12336, D-12337, D-12503, D-12893, D-12784, D-13079, D-13536, D-12804.
- Tickets API utiles au comportement : D-12197, D-12907, T-4871. Ticket d'URLs : D-11992 (hors jalon).
- Commentaires de D-5621, D-5622 et D-5624 (décisions). D-5620, D-5623 et D-5625 n'ont pas de commentaire.
- Document Linear « Restitution — RIB Management (dry run) », v10 (22/09/2026).
- Figma, nœuds desktop : 984:22767 (page RIB), 933:25044 (bandeau page RIB), 979:19954 (état vide Transactions), 933:26571 (paramètres de paiement), 937:25561 (flow de facturation), 933:24847 (navigation et Cartes). Le nœud du visuel d'erreur (2798:33612) n'existe plus dans Figma : on s'appuie sur la capture embarquée dans D-5621.

Tickets mobiles volontairement ignorés : D-5627, D-5628, D-5629, D-5630, D-5631, D-5632, D-5633, D-12641, D-13077, D-13537.

Données d'exemple des maquettes, réutilisables dans le prototype :

| Champ | Valeur maquette |
| -- | -- |
| Titulaire | CEJUDO PAULINE |
| IBAN | FR76 1741 8000 0100 0118 9338 377 |
| BIC | SNNNFR22XXX |
| Adresse | 3 Boulevard Michelet, Marseille, 13000, France |
| RIB actuel (autre banque) | BNP Paribas · FR76 0000 0000 0100 0000 0000 000 · BNPERFR22XXX |

---

## 1. Navigation : Transactions · Virements · Cartes · RIB

Réf. : D-5620 (Done), restitution § 3.1, D-11992 (URLs).

### Sidebar

- Sous l'entrée « Compte », 4 sous-sections, dans cet ordre : **Transactions**, **Virements**, **Cartes**, **RIB** (D-5620).
- L'ancienne sous-section « Cartes et RIB » (« Cartes & RIB ») disparaît, remplacée par « Cartes » ; « RIB » devient une page à part (D-5620).
- Sur la page RIB, l'entrée « RIB » est active (texte bleu `#0075eb`), Figma 984:22767.
- Ordre complet de la sidebar sur la maquette : Accueil · Facturation · Compte (Transactions, Virements, Cartes, RIB) · Comptabilité · Productivité · Plus · Paramètres ; en bas : Facturation électronique, Évenements live, Parrainage - Gagnez de l'argent, puis le profil.

### Feature flag (D-5620)

- Flag global `pro-account-rib-management`, désactivé par défaut, activé d'un coup pour toutes les entreprises (pas de cohorte).
- Flag désactivé : sidebar à 3 sous-sections, dans l'ordre Transactions, Cartes & RIB, Virements ; seule la page combinée « Cartes & RIB » existe.
- Flag activé : les 4 sous-sections ci-dessus, pages « Cartes » et « RIB » vivantes.
- Pour le prototype : simuler l'état « flag activé ».

### URLs et redirections

- D-5620 : `/account/cards` et `/account/rib` ; l'ancienne `/account/cards-iban` redirige vers `/account/cards` (flag activé). Flag désactivé : `/account/cards` et `/account/rib` redirigent vers `/account/cards-iban`. Redirection côté client, avec remplacement de l'entrée d'historique.
- D-11992 (statut Approved) renomme le préfixe : `/v2/banking/transactions`, `/v2/banking/transfers`, `/v2/banking/cards`, `/v2/banking/rib`. D-12282 confirme : `/account/rib` redirige vers `/banking/rib`. La page RIB vit donc à **`/v2/banking/rib`** (recette de D-5621).

### Page Cartes (vue mise à jour par D-5620)

- Titre de page : « Cartes » (avant : « Cartes et RIB »).
- État vide :
  - Badge au-dessus : « Bientôt sur Abby » (conservé).
  - Titre : « Vos cartes ».
  - Description : « Consultez vos cartes, ajustez vos plafonds et retrouvez toutes les options liées à vos moyens de paiements. »
  - Bouton (redirection vers le web banking Swan, icône lien externe) : « Gérer mes cartes ».
  - Message sous le bouton (icône info) : « Bientôt dans Abby. En attendant, accédez-y via l'espace sécurisé de notre partenaire Swan ».
- Note : le jalon « Cards » remplace depuis cet état vide par une vraie gestion de cartes ; hors périmètre de ce document.

### Transactions et plan (impact du jalon)

- D-12784 (Done) : la fonctionnalité Transactions (liste, recherche, filtres, tri, « À catégoriser », catégorisation, justificatifs) est ouverte au **compte pro Abby** dès le plan Start. Règle appliquée au **compte sélectionné** : un compte Bridge garde l'ancienne règle (page estompée + offre).
- D-13079 (Done) a ensuite ajouté un overlay + incitation au plan Start pour le compte pro en plan Free (texte d'overlay inchangé : « Reprenez votre compta ! » / « Vos transactions n'attendent que vous, alors pas une minute à perdre ! »).
- **D-13536 (Done, décision produit du 07/10) annule cet overlay** : un compte pro sélectionné s'affiche toujours en clair, sans flou ni offre, quel que soit le plan. Règle finale :
  - compte pro Abby : liste en clair, aucune offre ;
  - Bridge avec synchro : liste en clair ;
  - Bridge sans synchro, premier de la liste : liste floutée, offre Pro ;
  - Bridge sans synchro, pas premier : liste floutée, offre Business ;
  - plan en cours de chargement : skeletons, ni liste ni offre.
- D-12804 (Ready to Dev, non livré) : afficher le libellé complet des cartes de transactions du compte pro, sans troncature.

---

## 2. Page RIB

Réf. : D-5621 (Done), D-12282, D-12281, D-12503, commentaires de D-5621, restitution § 3.2 et § 4.2. Figma 984:22767 (desktop 1071:91156).

### Mise en page desktop (1280 px)

- En-tête de page : icône « landmark » (banque) + titre **« RIB »** (heading.md, 22/28 semibold).
- Contenu centré, marges latérales 40 px, carte de largeur 944 px, 24 px sous l'en-tête.
- Une **carte** blanche (bordure `#e7e7f3`, rayon 8, padding 24, espacement 16) contenant 4 lignes séparées par un trait :

| Libellé (gris, 14 regular) | Valeur (16 semibold) | Action |
| -- | -- | -- |
| Titulaire du compte | CEJUDO PAULINE | bouton icône « copier » |
| IBAN | FR76 1741 8000 0100 0118 9338 377 (affiché par blocs de 4) | bouton icône « copier » |
| BIC | SNNNFR22XXX | bouton icône « copier » |
| Adresse | 3 Boulevard Michelet, Marseille, 13000, France | bouton icône « copier » |

- Le libellé est bien « Adresse » et non « ADRESSE » (D-12503, correctif livré).
- Sous la valeur de l'adresse, texte d'aide (12 px) : « Cela correspond à l’adresse que vous avez renseigné lors de la création de votre compte. Pour la modifier veuillez **contacter le support** » ; « contacter le support » est un lien bleu souligné.
  - Cible du lien : `https://support.swan.io/hc/fr/requests/new` (constante `SWAN_SUPPORT_REQUEST_URL`, D-12195). L'URL anglaise citée dans D-5621 est fausse (commentaire de Samuel Gilles).
  - Ouverture dans un nouvel onglet : recommandée (Q6), marquée « À VALIDER » dans D-12282.
- Sous la carte, alignés à droite, 16 px d'écart :
  - bouton secondaire, icône copier : **« Copier l’ensemble »** ;
  - bouton primaire bleu, icône téléchargement : **« Télécharger le RIB »**.

### Actions

- **Copier une ligne** : copie la seule valeur de la ligne. IBAN copié **sans espaces** (D-12281, recette D-5621). Retour : toast info « Copié avec succès » (ajouté par Jonathan, commentaire du 22/09).
- **Copier l’ensemble** : copie un bloc de texte, une ligne par champ, au format `Libellé: valeur` (décision v5 de la restitution) :

  ```
  Titulaire: CEJUDO PAULINE
  IBAN: FR7617418000010001189338377
  BIC: SNNNFR22XXX
  Adresse: 3 Boulevard Michelet, Marseille, 13000, France
  ```

  Labels exacts du presse-papier marqués « À VALIDER » (P3) : D-12282 indique `Titulaire` / `IBAN` / `BIC` / `Adresse` ; la recette dit « les quatre lignes au format `Libellé: valeur` ». Seuls les champs présents sont copiés. Même toast « Copié avec succès ».
- **Télécharger le RIB** : télécharge le PDF stocké chez Swan (aucune génération côté Abby), via l'API Abby (`GET /v2/bank/bank-details/{id}/download`). Nom du fichier : celui de l'en-tête de la réponse, sinon `rib.pdf`. Bouton inactif pendant le téléchargement. Disponible pour le compte pro Swan uniquement : bouton **masqué** (pas grisé) sur une ligne Bridge ou saisie manuelle (« À VALIDER » dans D-12282).

### États

| État | Rendu | Source |
| -- | -- | -- |
| Chargement | Squelette aux proportions de la carte : 4 lignes et 2 boutons | D-12282, recette D-5621 |
| Nominal | Carte + boutons ; en pratique **un seul RIB**, celui du compte pro | recette D-5621 |
| Nominal + incitation | Bandeau d'incitation au-dessus de la carte (voir § 3.1) | D-5622 |
| Erreur | Écran d'erreur plein contenu (voir ci-dessous) | D-5621, D-12282 |
| Aucun RIB compte pro dans la réponse | Même écran d'erreur | recette D-5621 |

Écran d'erreur (capture Figma 2798:33612 dans D-5621) :

- Illustration : triangle d'alerte orange dans une tuile blanche, halo pointillé.
- Titre : **« Ce service est temporairement indisponible »**.
- Texte : « Nous ne parvenons pas à charger cette page pour le moment. Réessayez dans quelques instants. »
- Bouton primaire : **« Recharger la page »**, qui recharge la page entière (D-5621, recette).

### Données

- La page lit `GET /v2/bank/bank-details`, qui renvoie un tableau de RIB (Swan, Bridge, et une ligne `OTHER` pour le RIB saisi à la main dans les paramètres de facturation). Champs : `id`, `provider`, `iban`, `bic`, `holderName`, `address`, `isDefaultBilling` (restitution § 3.2 et § 3.3).
- D-12282 prévoit « une carte par ligne, dans l'ordre de l'API », mais la recette de D-5621 constate qu'**un seul RIB**, celui du compte pro, est affiché. Pour le prototype : une seule carte, celle du compte pro.

---

## 3. Pont avec la facturation : appliquer le RIB du compte pro aux informations de paiement

Quatre emplacements. Règle commune : le « RIB de facturation par défaut » est le RIB stocké dans les paramètres de paiement (`billingConfiguration.bankInformation`). Quand on applique le RIB du compte pro, le champ Banque vaut **« Compte pro Abby »**.

### Récapitulatif

| Emplacement | Composant | Condition d'affichage | CTA | Confirmation | Masquage (croix) | Écriture | Toast |
| -- | -- | -- | -- | -- | -- | -- | -- |
| Page RIB | Bandeau sombre | RIB pro pas défini comme RIB de facturation | « Ajouter mon RIB » | Modale « Utiliser ce RIB » | 30 j, clé `PRO_ACCOUNT_BANK_DETAILS` | `POST /v2/bank/bank-details/{id}/default-billing` | « Votre RIB a été ajouté » |
| Transactions, état vide | État vide illustré | Compte pro Swan vérifié + 0 transaction + RIB pro pas défini | « Ajouter mon RIB » (icône +) | Modale « Utiliser ce RIB » | Aucun (pas de croix) | idem page RIB | « Votre RIB a été ajouté » |
| Paramètres › Paiement, modale « Relevé d'identité bancaire » | Bandeau sombre compact | RIB pro pas défini comme RIB de facturation | « Remplir » / « Remplacer » | Aucune : préremplissage direct | 30 j, clé `PRO_ACCOUNT_PAYMENT_SETTINGS` | « Enregistrer » de la modale (route existante) | message actuel de la modale |
| Flow de facturation (édition de document) | Bandeau sombre compact | « Virement » coché + RIB du document ≠ RIB pro | « Remplir » / « Remplacer » | Modale « Utiliser ce RIB » (variante document) | 30 j, clé `PRO_ACCOUNT_BILLING_DOCUMENT` | `PATCH /v2/billing/:id/bank-information` | « Votre RIB a été ajouté » |

Masquage (restitution § 4.1, D-12079) :

- Une clé par écran, indépendante : masquer le bandeau à un endroit ne le masque pas ailleurs.
- Durée : 30 jours à partir du clic sur la croix. Stocké côté entreprise (partagé web et mobile), pas dans le navigateur.
- À l'échéance, le bandeau revient seulement si la condition est toujours (ou de nouveau) vraie. Si elle est fausse à ce moment-là, rien ne s'affiche ; il pourra revenir plus tard si elle redevient vraie (D-5622).

Erreurs (restitution § 4.2, D-12289, D-12290, D-12337) : en cas d'échec de l'enregistrement, pas de toast de succès ; affichage de l'encart d'erreur générique (le même écran « Ce service est temporairement indisponible »). Exception : l'état vide des Transactions affiche un **toast d'erreur** et garde l'état vide RIB (D-12307).

### 3.1 Page RIB : bandeau « Ajoutez votre RIB… »

Réf. : D-5622 (Done), D-12289, D-12290, D-12893, commentaire de D-5622. Figma 933:25044 (desktop 933:25242, modales 1071:76900 et 1071:77232, après confirmation 1071:77551).

**Condition d'affichage**

- Ticket : coordonnées des paramètres de paiement différentes de celles du compte pro, y compris vides.
- Règle implémentée (fait foi, D-12289) : aucune ligne Swan marquée `isDefaultBilling`. L'API la calcule par égalité d'IBAN normalisé entre les paramètres de facturation et le compte (D-12197).
- Et le bandeau n'est pas masqué (clé `PRO_ACCOUNT_BANK_DETAILS`).

**Contenu** (bandeau noir pleine largeur, au-dessus de la carte RIB, 24 px au-dessus d'elle)

- Vignette à gauche : miniature de facture.
- Titre : « Ajoutez votre RIB dans vos informations de paiements » (ticket D-5622 et D-12290). La maquette écrit « Ajoutez votre RIB **à** vos informations de paiements » (voir § 5).
- Description : « Ajoutez automatiquement les coordonnées de votre compte Abby sur vos factures et devis pour recevoir vos paiements par virement. »
- Bouton blanc à droite : **« Ajouter mon RIB »**.
- Croix de fermeture en haut à droite.

**Modale « Utiliser ce RIB »** (au clic sur « Ajouter mon RIB »)

- Titre : « Utiliser ce RIB » ; croix de fermeture ronde en haut à droite.
- Description : « Les coordonnées de votre compte pro Abby apparaîtront sur vos factures, devis, avoirs et bons de commande. »
- Encadré des coordonnées :
  - **Aucun RIB enregistré** : un seul bloc, pastille bleue « Nouveau RIB », puis « Compte Pro Abby », l'IBAN par blocs de 4, le BIC.
  - **Un RIB déjà enregistré** : bloc « RIB actuel » (pastille grise, banque, IBAN, BIC, en gris), séparateur « ↓ devient », puis le bloc « Nouveau RIB » mis en avant.
- Boutons : **« Annuler »** (secondaire) et **« Confirmer »** (primaire).
- Note : la maquette écrit « Compte Pro Abby » (P majuscule) dans la modale, alors que la valeur enregistrée est « Compte pro Abby ».

**Comportement**

- « Annuler » ou fermeture de la modale : rien n'est écrit, la modale se ferme, le bandeau reste.
- « Confirmer » : le RIB du compte pro devient le RIB de facturation par défaut. Il écrase le RIB existant (IBAN, BIC, Banque = « Compte pro Abby »). Toast **« Votre RIB a été ajouté »** (icône ✓ verte, en haut à droite). La modale se ferme et le bandeau disparaît, la condition n'étant plus remplie. La carte RIB remonte.
- Croix du bandeau : masqué 30 jours sur la page RIB seulement.
- Si l'utilisateur remplace ensuite ce RIB dans Paramètres › Paiement, le bandeau doit revenir à son retour sur la page RIB, sans recharger le navigateur (D-12893).
- Pas de badge « RIB de facturation » sur la carte (« À VALIDER » dans D-12290).

### 3.2 Transactions : état vide « Recevez vos premiers paiements »

Réf. : D-5623 (Done), D-12306, D-12307, D-12784. Figma 979:19954 (desktop 979:21625, modales 1071:78343 et 1071:78632, après confirmation 979:22297).

**Condition d'affichage** (les trois à la fois, D-12306)

1. Compte sélectionné = compte pro Swan au statut vérifié (`VERIFIED`), avec **zéro transaction**.
2. La lecture des RIB a répondu sans erreur.
3. Aucune ligne Swan marquée comme RIB de facturation par défaut.

Précisions :

- Le nombre de transactions est considéré comme inconnu pendant le chargement, ou si une recherche, un filtre ou « À catégoriser » est actif : dans ces cas, jamais l'état vide RIB.
- Pas de masquage sur cet écran : le masquage de la page RIB ne s'applique pas ici.
- Dès qu'une transaction existe, la liste remplace tout état vide, quel que soit l'état du RIB de facturation.

**Contenu de la page** (Figma 979:21625)

- En-tête : icône banque + « Transactions » ; à droite : « En savoir plus » (menu), « Réglages » (icône engrenage), bouton primaire « Accéder à mon compte pro » (icône lien externe).
- Carte du compte : logo, « Compte pro Abby », « Mis à jour à 11:13 », solde « 0,00€ », chevron.
- L'état vide RIB **remplace** le bandeau « À catégoriser », la recherche, la liste et « Tout y est » (D-12307).
- État vide, bloc centré de 680 px :
  - Illustration : carte « Votre RIB · FR76 •••• 1842 » posée sur une facture.
  - Titre (heading-lg) : **« Recevez vos premiers paiements »**.
  - Texte (body-lg, gris) : « Ajoutez le RIB de votre compte pro à vos factures : vos encaissements par virement apparaîtront ici automatiquement. »
  - Bouton primaire x-large (52 px), icône « + » : **« Ajouter mon RIB »**.
  - Espacements : 24 px illustration → texte, 16 px titre → texte, 40 px texte → bouton.
- Aucune croix.

**Comportement**

- Le bouton ouvre la même modale « Utiliser ce RIB » que la page RIB, avec les mêmes textes et les deux cas (première pose ou remplacement).
- « Annuler » : modale fermée, rien n'est écrit.
- « Confirmer » : le RIB du compte pro devient le RIB de facturation par défaut. Toast « Votre RIB a été ajouté ». Modale fermée. Sans rechargement, la page passe à l'**état vide standard** (Figma 979:22297) : bandeau « 0 À catégoriser → », champ « Rechercher par nom, montant... », boutons « Filtrer » et tri, texte « Tout y est ».
- Échec : toast d'erreur, l'état vide RIB reste affiché (D-12307).
- Anti double clic sur « Confirmer ».

### 3.3 Paramètres de paiement : modale « Relevé d'identité bancaire »

Réf. : D-5624 (Done), D-12326, D-12327, D-12893, commentaires de D-5624. Figma 933:26571 (page 942:44035, modale vide 942:44809, modale remplie 942:44891, après remplissage 933:27225, toast 942:47729).

**Point d'entrée** : Paramètres › Facturation › **Paiement**. Dans le bloc « Paiement », la ligne « Relevé d'Identité Bancaire » a un bouton « + Ajouter » s'il n'y a pas de RIB, ou « Modifier » s'il y en a un. Le bouton ouvre la modale existante.

**Modale** (Figma)

- Titre : « Relevé d'identité bancaire » ; croix ronde.
- Sous-titre existant : « Plus besoin de le rentrer sur chaque type de document. »
- Bandeau (noir, pleine largeur du contenu, 24 px au-dessus du premier champ) :
  - vignette RIB à gauche ;
  - titre : **« Utiliser le RIB de votre compte pro Abby »** ;
  - description : **« Vos coordonnées seront pré-remplies automatiquement »** ;
  - bouton blanc : **« Remplir »** si Banque, IBAN et BIC sont vides (après suppression des espaces), **« Remplacer »** sinon ;
  - croix de fermeture.
- Champs : « Banque » (placeholder « Banque »), « IBAN » (placeholder « IBAN »), « BIC » (placeholder « BIC »).
- Boutons : « Annuler » et **« Enregistrer »**. Le bouton s'appelait « Modifier » dans l'existant ; il passe à « Enregistrer » (D-12327).

**Condition d'affichage du bandeau** (D-12326)

- Modale ouverte, compte pro actif, RIB pro lu sans erreur.
- RIB pro pas défini comme RIB de facturation par défaut (même règle `isDefaultBilling` que la page RIB, pas de comparaison des champs du formulaire côté front).
- Clé `PRO_ACCOUNT_PAYMENT_SETTINGS` non masquée.

**Comportement**

- Clic sur « Remplir » ou « Remplacer » : **pas de modale de confirmation**. Le bandeau disparaît. Les champs prennent les valeurs du compte pro : Banque = « Compte pro Abby », IBAN, BIC. Ils restent modifiables (Figma 933:27225).
- « Annuler » après préremplissage : fermeture sans enregistrer. À la prochaine ouverture, le bandeau revient si la condition tient.
- « Enregistrer » : sauvegarde des valeurs présentes dans les champs, sur la route existante de configuration de facturation. La modale se ferme.
  - Toast : le ticket demande « Votre RIB a été ajouté ». **Décision du 22/09 (commentaire de Jonathan)** : on garde le message actuel de la modale, « Votre Relevé d'Identité Bancaire a bien été mis à jour », que les champs aient été préremplis ou saisis. La maquette 942:47729 montre pourtant un toast (voir § 5).
- Croix : masqué 30 jours dans cette modale seulement ; le bandeau de la page RIB reste visible.
- Après l'enregistrement, la page RIB et les Transactions relisent les RIB à leur prochain affichage (D-12893).

### 3.4 Flow de facturation : section Paiement d'un document

Réf. : D-5625 (Done), D-12325, D-12336, D-12337, D-12907, T-4871, restitution § 3.6. Figma 937:25561 (initial 937:25564, liste des moyens 937:26511, bandeau vide 942:44975, bandeau rempli 942:46134, modale vide 1071:91051, modale remplacement 1071:91080, après confirmation 937:28248).

**Contexte d'écran** (Figma)

- Plein écran « Édition de la facture » ; à côté : « Dernière sauvegarde il y a 2 minutes ». En haut à droite : « Apparence », réduire, fermer. En bas à droite : « Finaliser » et « Brouillon ». Aperçu du document à droite.
- Carte « PAIEMENT » : « Modifier les informations de paiement sur le document » / « Les paramètres par défaut peuvent être modifiés depuis les réglages » / lien « Faire payer votre client en plusieurs fois » / bouton « Masquer ».
- Champs : « Moyens de paiement » (multi-sélection : Virement, Prélèvement SEPA, Carte bancaire, Chèque, Chèque emploi service universel), « Délai de paiement » (ex. « 30 jours », « date d'échéance le 31/07/2026 »), « Pénalités de retard », « Escompte ».
- Documents concernés : facture, devis, acompte, avoir (D-12337). D-5625 cite aussi le bon de commande.

**Règle d'affichage**

- Dès que « Virement » est coché, les champs « Banque », « IBAN » et « BIC » s'affichent dans le panneau (IBAN et BIC sur la même ligne), entre « Délai de paiement » et « Pénalités de retard ».
- Le bandeau s'affiche au-dessus de ces champs si :
  - « Virement » est coché ;
  - le compte pro Swan est actif ;
  - le RIB **du document** est différent du RIB pro, vides compris. Comparaison sur IBAN + BIC normalisés (majuscules, sans espaces ni tirets) ; la banque n'entre pas en compte (D-12325, D-12336) ;
  - la clé `PRO_ACCOUNT_BILLING_DOCUMENT` n'est pas masquée.

**Bandeau** : même composant que dans les paramètres. Titre « Utiliser le RIB de votre compte pro Abby », description « Vos coordonnées seront pré-remplies automatiquement », bouton « Remplir » (champs du document vides) ou « Remplacer » (sinon), croix.

**Modale « Utiliser ce RIB »** (au clic sur « Remplir » ou « Remplacer »)

- Champs du document vides : description « Les coordonnées de votre compte pro Abby apparaîtront sur vos factures, devis, avoirs et bons de commande. », bloc « Nouveau RIB » seul.
- Champs déjà remplis : description « Les coordonnées de votre compte pro remplaceront le RIB actuellement renseigné sur vos factures, devis, avoirs et bons de commande. », bloc « RIB actuel » (les champs **du document**, pas ceux des paramètres) → « devient » → bloc « Nouveau RIB » mis en avant.
- Boutons « Annuler » / « Confirmer ».

**Comportement**

- « Annuler » : la modale se ferme, rien n'est modifié, le bandeau reste.
- « Confirmer » :
  - les champs du document prennent le RIB pro : Banque = « Compte pro Abby », IBAN, BIC (Figma 937:28248) ;
  - un seul enregistrement, sur la route du document (`PATCH /v2/billing/:id/bank-information`). Le backend promeut aussi ce RIB en RIB par défaut des paramètres de paiement, car l'IBAN correspond au compte pro (D-12907) ;
  - l'aperçu de la facture affiche le RIB ;
  - la modale se ferme, le bandeau disparaît ;
  - toast **« Votre RIB a été ajouté »**.
- Croix : masqué 30 jours dans le flow de facturation seulement ; la page RIB et les paramètres ne sont pas touchés.
- Si « Virement » n'est pas coché : ni champs ni bandeau.

**Effets côté données** (API, utiles pour simuler)

- Promotion en RIB par défaut seulement pour un document **brouillon**, et seulement si l'IBAN correspond à un compte pro Swan. Le défaut existant est écrasé, même s'il contenait un autre RIB. Si la promotion échoue, le document est quand même sauvegardé (D-12907).
- Les documents finalisés gardent leur RIB (D-12907).
- Rafraîchissement des brouillons (T-4871, Backlog, pas livré) : un brouillon qui suivait le RIB par défaut prendra le nouveau RIB par défaut à sa prochaine sauvegarde ; un brouillon avec un RIB saisi à la main le garde. La restitution v10 classe « brouillons mis à jour » en must have.

---

## 4. Ce que le prototype doit simuler (synthèse)

- État global « RIB pro défini comme RIB de facturation : oui ou non », partagé par les quatre emplacements. Confirmer à un endroit fait disparaître l'incitation partout où sa condition dépend de cet état (page RIB, état vide Transactions, paramètres). Le flow de facturation compare le RIB du document.
- Trois dismiss indépendants de 30 jours (page RIB, paramètres, flow de facturation) ; aucun sur l'état vide Transactions.
- Toasts : « Copié avec succès » (copie), « Votre RIB a été ajouté » (page RIB, Transactions, flow de facturation), « Votre Relevé d'Identité Bancaire a bien été mis à jour » (paramètres, selon la décision du 22/09).
- États de la page RIB : chargement, nominal, avec bandeau, erreur.

---

## 5. Points flous ou contradictoires

1. **Titre du bandeau de la page RIB.** Le ticket D-5622 et D-12290 écrivent « Ajoutez votre RIB **dans** vos informations de paiements » ; la maquette 933:25242 écrit « Ajoutez votre RIB **à** vos informations de paiements ».
2. **Toast des paramètres de paiement.** D-5624 et la maquette 942:47729 : « Votre RIB a été ajouté ». Décision du 22/09 (commentaire de D-5624, D-12327) : garder « Votre Relevé d'Identité Bancaire a bien été mis à jour ».
3. **Description de la modale du flow de facturation, cas « champs vides ».** D-5625 et D-12337 : « Les coordonnées de votre compte pro **Abby** apparaîtront… » ; la maquette 1071:91051 : « Les coordonnées de votre compte pro apparaîtront… » (sans « Abby »).
4. **Casse du nom de banque.** Modales Figma : « Compte Pro Abby » ; valeur enregistrée et champs Figma : « Compte pro Abby ».
5. **Condition d'affichage des incitations.** Les tickets disent « coordonnées différentes de celles du compte pro ». L'implémentation de la page RIB, des Transactions et des paramètres lit le drapeau `isDefaultBilling` (égalité d'IBAN, calculée par l'API). Le flow de facturation compare IBAN + BIC du document. La restitution (v6) disait aussi « pointeur explicite, jamais une égalité de valeurs », contredite par D-12197 qui retient l'égalité d'IBAN.
6. **Un ou plusieurs RIB sur la page.** D-12282 : une carte par ligne de l'API (Swan, Bridge, saisie manuelle). Recette D-5621 : un seul RIB, celui du compte pro. Si plusieurs comptes Swan, lequel proposer : « À VALIDER » (D-12289).
7. **Erreur sur la page RIB.** Le ticket et la recette : bouton « Recharger la page », qui recharge toute la page. D-12282 : « réessayer » qui relance la requête, « pas de reload ». La restitution avait écarté le reload. La maquette montre « Recharger la page ».
8. **Erreur d'enregistrement d'une incitation.** Page RIB et flow de facturation : encart d'erreur, sans toast. État vide Transactions : toast d'erreur (D-12307). Aucun texte de toast d'erreur n'est fourni.
9. **Labels de « Copier l’ensemble ».** P3 toujours ouvert : `Titulaire` ou `Titulaire du compte` ? IBAN copié sans espaces : « À VALIDER ».
10. **Lien support Swan.** Nouvel onglet recommandé (Q6), non tranché.
11. **Type de documents du flow de facturation.** D-5625 : facture, devis, avoir, bon de commande. D-12337 : facture, devis, acompte, avoir.
12. **Rafraîchissement des brouillons.** Must have dans la restitution v10, mais T-4871 est en Backlog : pas livré.
13. **Plan et Transactions.** D-13079 (overlay Start en plan Free) est marqué Done, mais annulé par D-13536 (Done, 07/10). La règle finale est : compte pro jamais restreint.
14. **Navigation des maquettes.** Les maquettes Transactions (979:21625, 979:22297) montrent encore l'ancienne sidebar « Transactions, Cartes & RIB, Virements ». Seules les maquettes RIB et Cartes ont la nouvelle (Transactions, Virements, Cartes, RIB).
15. **Ordre des sous-sections.** Flag désactivé : Transactions, Cartes & RIB, Virements. Flag activé : Transactions, Virements, Cartes, RIB. Virements change de place.
16. **URLs.** D-5620 parle de `/account/cards` et `/account/rib`, alors que D-11992 et la recette utilisent `/v2/banking/...`.
17. **Visuel d'erreur.** Le nœud Figma 2798:33612 référencé par D-5621 n'existe plus. La seule source est la capture embarquée dans le ticket. Action `T-11` (Jonathan) : référencer le visuel dans les sous-tâches.
