# Compte pro : section Cartes (web desktop)

Spécification fonctionnelle extraite de Linear (projet « Compte pro », jalons **Cards** et **SAV**) et du Figma `25cD4iXFqob0y6RFF8Y2WJ` (« 🏦 Compte pro »), pour reproduire la section dans le prototype. Seul le web desktop est couvert ; les tickets mobiles sont ignorés.

Conventions :
- Les textes entre « » sont repris tels quels (Linear ou Figma).
- **[Figma]** signale un texte lu uniquement sur la maquette.
- L'identifiant entre parenthèses est le ticket source.
- Les écarts Figma / Linear sont listés en fin de fichier. Par défaut, **le ticket fait foi** (les décisions y sont plus récentes).

---

## 0. Vue d'ensemble

### 0.1 Accès

- Sidebar : **Compte › Cartes** (sous-items : Transactions, Virements, Cartes, RIB). Route `/banking/cards`.
- Titre de page : « Cartes », icône banque (`landmark`) (Figma).
- La notification « carte créée » ouvre aussi l'onglet Cartes (D-13678).

### 0.2 Formules de carte (D-13084, D-13233, D-13901 ; Figma tunnel 1511-39142)

| | Standard | Premium | Métal |
|---|---|---|---|
| Code | `STANDARD` (anciennement Basique / `BASIC`) | `PREMIUM` (anciennement Essentiel / `ESSENTIAL`) | `METAL` |
| Accroche | « La carte pour vos dépenses du quotidien. » [Figma] | « La carte pour vos dépenses pro. » [Figma] | à définir |
| Prix | « 0 € /mois » | « 7 € /mois » | 0 € **À VALIDER** |
| Plafond max de la limite | 10 000 € | 40 000 € | 20 000 € **À VALIDER** |
| Visuel | carte argentée, Mastercard couleur | carte noire, Mastercard gris | à définir |

- Métal n'apparaît que si le flag `pro-account-card-metal` est actif. Le prototype peut l'ignorer (D-9859, T-5050 en backlog).
- Les prix et plafonds sont provisoires : ils viennent de `CardPlan` et sont « à confirmer par le produit ».

**Avantages Standard** [Figma, codes D-13233], dans l'ordre :
1. « Paiements et retraits partout dans le monde »
2. « Ajout à Apple Pay et Google Pay »
3. « Plafond de dépenses jusqu'à 10 000 €/mois »
4. « Frais de change à 2 % »
5. « Garanties Mastercard essentielles »

**Avantages Premium** [Figma], dans l'ordre :
1. « Paiements et retraits partout dans le monde »
2. « Ajout à Apple Pay et Google Pay »
3. « Plafond de dépenses jusqu'à 40 000 €/mois »
4. « Frais de change réduits à 1 % »
5. « Assurance voyage d'affaires » (libellé à trancher, voir § Flous)
6. « Franchise véhicule de location couverte en cas de dommage ou vol »

### 0.3 Types de carte et contrat

- **Une entreprise a un seul contrat carte.**
- La **carte virtuelle porte le contrat** : elle est toujours présente dès qu'il y a un contrat, et elle est utilisable immédiatement.
- La **carte physique** est optionnelle et rattachée au même contrat. On peut la commander :
  - en même temps que la virtuelle (« Carte virtuelle + physique ») ;
  - plus tard, depuis la vue Cartes (carte « complémentaire »).
- La limite de dépenses et les paramètres sont **communs** à toutes les cartes du contrat. Les titres passent au pluriel quand une physique existe (D-9863, D-13320, D-13273).
- Une opposition ou une résiliation sur la virtuelle annule tout le contrat, donc la physique aussi (D-9874, D-9876).

### 0.4 Statuts et badges

| Carte | Statut technique | Badge | Comportement de la ligne |
|---|---|---|---|
| Virtuelle | Enabled | « Active » (vert, coche) | cliquable, chevron (D-13331) |
| Physique | Processing | « En cours de création » (bleu, info) | non cliquable, sans chevron (D-9862, D-13311) |
| Physique | ToActivate | « À activer » (bleu, info) + « Livraison prévue le 27/07/2026 » sous le badge | cliquable, chevron (D-9862) |
| Physique | Activated | « Active » | cliquable, chevron (D-13336, Figma) |
| Physique | Suspended (par l'utilisateur, 3 PIN ou Swan) | « Bloquée » | cliquable (D-13345) |
| Physique | Canceled par Swan (fraude, non livrée) | « Annulée » (rouge) | cliquable, ligne conservée (D-9872, D-13361) |
| Physique | Canceled par opposition de l'utilisateur | — (la ligne disparaît) | (D-13363) |
| Contrat | annulé (ConsentPending, Canceled, Canceling) | — | empty state (D-9858) |

**Format du numéro masqué** : « •••• 7703 » (D-4875, D-13354).

### 0.5 Choix de l'écran sur /banking/cards (D-13227, D-13273, D-13361, D-13379, SAV)

L'ordre de priorité est le suivant :

1. **Chargement** : squelette de la même taille que la vue carte (4 blocs : en-tête contrat, carte, limite, paramètres), sans saut de mise en page (D-13273).
2. **Erreur de chargement** : écran d'erreur générique de la page RIB, bouton « Recharger la page » (D-13227).
3. **Aucune carte** (NO_CARD : jamais commandé, consentement non finalisé, contrat annulé par l'utilisateur via opposition) :
   - plan ≥ Start : **Empty state** (§1) ;
   - plan Basique : **Empty state upgrade** (§14.2).
4. **Contrat annulé par Swan** : empty state « annulé » (§10.4), ou sa variante Basique (§14.5).
5. **Contrat résilié volontairement, carence de 30 j** : écran « résilié » (§12.3).
6. **Contrat actif** : **Vue Cartes** (§3), précédée du bandeau Basique si plan Basique (§14.1).

### 0.6 Consentement SCA (Swan) : mécanique commune

**Actions qui exigent une SCA** :
- commander ;
- commander la physique ;
- activer ;
- modifier la limite ;
- modifier les paramètres ;
- voir les numéros ;
- voir le PIN ;
- débloquer.

**Actions sans SCA** : bloquer temporairement, faire opposition (virtuelle et physique), résilier (D-9869, D-9873, D-9874, D-9876).

**Déroulé** (D-9859, D-13239, D-13238) :
1. Abby redirige **dans le même onglet** vers la page Swan. Sur desktop, Swan affiche [Figma] :
   - Logo Abby, puis illustration d'un téléphone.
   - Titre : « Consultez votre téléphone ».
   - Texte : « Nous venons d'envoyer un lien par SMS au +336*****020. Cliquez sur le lien pour confirmer votre demande. »
   - « Annuler ».
   - « ou ».
   - « Vous n'avez pas reçu le SMS ? » : « Réessayer », « Scanner le code QR ».
   - « Nouveau numéro de téléphone ? Mettez-le à jour ! ».
   - « En partenariat avec swan ».
   - Cette page appartient à Swan : dans le prototype, c'est un écran simulé.
2. Au retour, Abby affiche une **page d'attente** (`/banking/consent-callback`) : loader plein écran pendant le polling du statut, **sans durée fixe**. Elle remplace l'ancien écran de succès de 3 s (D-13239).
3. Abby redirige ensuite vers `/banking/cards`, **panneau fermé**, avec un toast selon le résultat :

| Parcours | Succès | Échec / refus | Toujours en attente |
|---|---|---|---|
| Commande virtuelle | « Votre carte a été créée » | « La commande de la carte n'a pu aboutir, veuillez recommencer » | « Votre carte est en cours de création. Revenez un peu plus tard pour voir son statut. » |
| Commande virtuelle + physique (27/10) | « Votre carte virtuelle a été créée et votre carte physique a été commandée » | « La commande de vos cartes n'a pu aboutir, veuillez recommencer » | « Votre carte virtuelle est en cours de création et votre carte physique en cours de commande. Revenez un peu plus tard pour voir leur statut. » |
| Commande physique seule | « Votre carte a été commandée » | « La commande de la carte n'a pu aboutir, veuillez recommencer » | non précisé |
| Activation | « Votre carte physique a été activée » | « L'activation de la carte a échoué, veuillez recommencer » | « L'activation de votre carte est en cours. Revenez un peu plus tard pour voir son statut. » |
| Limite | « La limite de dépenses de la carte a été mise à jour » | « La limite de dépenses de la carte n'a pas été mise à jour, veuillez recommencer » | « La mise à jour de la limite de dépenses de la carte est en cours. Revenez un peu plus tard pour voir le résultat. » |
| Paramètres | « Les paramètres de la carte ont été mis à jour » | « Les paramètres de la carte n'ont pas été mis à jour, veuillez recommencer » | « La mise à jour des paramètres de la carte est en cours. Revenez un peu plus tard pour voir le résultat. » |
| Déblocage | « La carte est désormais active » | « Le déblocage de la carte a échoué, veuillez recommencer » | « Le déblocage de votre carte est en cours. Revenez un peu plus tard pour voir son statut. » |
| Voir numéros | — | « La consultation des numéros de la carte a échoué, veuillez recommencer » | — |
| Voir PIN | — | « La consultation du code PIN a échoué, veuillez recommencer » | — |

Sources : D-13239, D-9861 (commentaire 27/10), D-13266, D-13310, D-13319/D-13320, D-13325/D-13326, D-13349, D-13330, D-13340.

- Pour la limite et les paramètres, les textes passent au pluriel avec deux cartes (« … des cartes … »).
- Erreur technique pendant le polling : toast « Oups.. une erreur est survenue » (D-13239).
- Toasts : fond sombre, en haut à droite, icône coche verte (succès) ou triangle orange (échec) [Figma].

---

## 1. Empty state : aucune carte (D-9858, D-13227 ; Figma 1511-38958)

**Condition** : plan ≥ Start, et aucune carte au statut Processing / Enabled (virtuelle) ni Processing / ToActivate / Activated / Suspended (physique). `ConsentPending`, `Canceled` et `Canceling` comptent comme une absence de carte.

**Contenu** (centré, largeur 680) :
- Illustration : deux cartes Abby (noire devant, argentée derrière).
- Titre : « Votre carte pro, prête en quelques minutes ».
- Description [Figma] : « Payez en ligne et en boutique, suivez et plafonnez vos dépenses. Créée en un instant, utilisable tout de suite. »
- CTA principal : « Créer ma carte ». Il ouvre le tunnel de commande (§2).

**Échec d'une commande** : retour sur cet écran, avec le toast « La commande de la carte n'a pu aboutir, veuillez recommencer » [Figma, D-9859].

---

## 2. Tunnel de commande initiale (D-9859, D-9861, D-13241, D-13264, D-13270 ; Figma 1511-39142, 1511-40165)

### 2.1 Règles générales

- Dialogue **plein écran**, sans indicateur d'étapes.
- En haut à gauche « ← Retour », en haut à droite une croix.
- **Retour** ramène à l'étape précédente ; à la 1re étape, il ferme le tunnel.
- **La croix** quitte le tunnel à tout moment, sans rien enregistrer, et revient à l'empty state.
- **Pendant l'envoi** : Retour, croix, Échap et « Modifier la carte » sont sans effet ; le bouton de validation est en chargement (D-13241, 16/10).

### 2.2 Étape 1 : formule

- Titre : « Choisissez votre formule ».
- Deux cartes d'offre côte à côte (trois avec Métal). Chacune contient :
  - le visuel de la carte ;
  - le nom (« Standard » / « Premium ») ;
  - le prix « 0 € /mois » / « 7 € /mois » ;
  - le bouton « Choisir » (primaire, pleine largeur) ;
  - un séparateur, puis la liste des avantages avec une icône coche cerclée (§0.2).
- Le choix est libre.

### 2.3 Étape 2 : type de carte

- Titre : « Quel type de carte voulez-vous ? »
- **Rappel de la formule** en haut : visuel, nom, accroche, prix à droite (« 0 € /mois »).
- Deux options, présentées comme des lignes cliquables avec chevron :
  - « **Carte virtuelle** » + badge bleu « Suffit à 82 % de nos utilisateurs », icône éclair. Description : « Disponible immédiatement, pour tous vos paiements en ligne ou avec Apple Pay et Google Pay. » Mène au récapitulatif (§2.4).
  - « **Carte virtuelle+ physique** » [Figma, sans espace avant le +], icône carte. Description : « Toutes les fonctionnalités d'une carte virtuelle, ainsi qu'une version physique livrée chez vous sous 5 jours ouvrés. » Mène à Adresse → PIN → Récap (§2.5).

### 2.4 Étape 3 : récapitulatif, carte virtuelle

- Titre : « Récapitulatif ».
- Encart formule : visuel, nom, accroche, prix (« 0 € /mois »).
- Section « Compris avec votre carte » : liste des avantages avec une coche simple.
- Boutons :
  - « Modifier la carte » (secondaire) : retour à l'étape 1, il faut refaire toutes les étapes.
  - « Valider la création de carte » (primaire) : déclenche la SCA (§0.6).

### 2.5 Branche « Carte virtuelle + physique » (D-9861)

Après l'étape 2 :

1. **Adresse de livraison** (§4.2).
2. **Choix du PIN** (§4.3).
3. **Récapitulatif** :
   - même contenu que §2.4, plus un bloc « Adresse de livraison » (ex. « 223 avenue Général Leclerc, 54000 Nancy ») avec un lien « Modifier » ;
   - « Modifier la carte » reste visible : on peut encore changer de formule ou de type ;
   - « Modifier » l'adresse puis « Suivant » revient directement au récap, sans repasser par le PIN (D-13264) ;
   - « Retour » depuis le récap ramène à l'étape PIN.
4. **Validation** : une SCA unique couvre la commande et, le cas échéant, le choix du PIN.

### 2.6 Résultat

- **Succès, virtuelle seule** : vue Cartes (§3) avec la carte virtuelle « Active » et le toast « Votre carte a été créée ».
- **Succès, virtuelle + physique** :
  - toast combiné (§0.6) ;
  - virtuelle « Active » ;
  - physique « En cours de création », puis « À activer » quand Swan a fini.
- **Échec** : retour à l'empty state + toast d'échec.

---

## 3. Vue Cartes : contrat actif (D-9859 étape 4, D-13273, D-10085 ; Figma 1511-39142, 1807-73113)

Colonne centrée de 630 px, 16 px entre blocs, paddings 16/24. Dans l'ordre :

### 3.1 En-tête de contrat

- « Contrat Standard » (ou Premium / Métal), en gras.
- À côté, lien souligné « Voir en détail » : ouvre le panneau Contrat (§5).

### 3.2 Bloc cartes

**Une ligne par carte** :
- miniature du visuel ;
- « •••• 7703 » ;
- sous-titre « Carte virtuelle » / « Carte physique » ;
- badge de statut à droite ;
- chevron si la ligne est cliquable (§0.4).

**Bas du bloc, selon la situation** :
- **Virtuelle seule** (plan ≥ Start) : action « + Commander une carte physique ». Elle ouvre le tunnel physique (§4).
- Cette action est masquée quand :
  - une physique existe (quel que soit son statut) ;
  - ou la physique a été annulée par Swan : la commande passe alors par le panneau (§10).
- Elle **revient** après une opposition sur la physique faite par l'utilisateur.
- **Plan Basique, virtuelle seule** : à la place, élément verrouillé non cliquable, avec une icône cadenas : « Carte physique disponible avec le plan Start » [Figma] (D-13846).

### 3.3 Bloc limite de dépenses (D-9863, D-13320)

- Titre : « Limite de dépenses de la carte » (une carte) / « Limite de dépenses des cartes » (avec la physique).
- Bouton « Modifier » à droite : ouvre le panneau limite (§6).
- Ligne « {dépensé} / {limite} », ex. « 2 000 € / 10 000 € ». **Sans centimes**, même si le Figma affiche « 2 000,00 € » (décision 07/10).
- Barre de progression : dépensé / limite.
- Phrase du restant, calculée à la date du jour (pas une projection) :
  - Glissant jour : « {montant} restants sur le dernier jour » / « … sur les {N} derniers jours »
  - Glissant semaine : « … sur la dernière semaine » / « … sur les {N} dernières semaines »
  - Glissant mois : « … sur le dernier mois »
  - Calendrier : « … jusqu'au {1er septembre} à {00:00} » (sans année, calculé dynamiquement)
  - Accord : « 0 € restant », « 1 € restant », « 8 500 € restants ».
- **Par défaut** : dépensé 0, limite = plafond de la formule, glissant 1 mois. Exemple : « 0 € / 10 000 € », « 10 000 € restants sur le dernier mois ».

### 3.4 Bloc paramètres (D-9865, D-13326)

- Titre : « Paramètres de la carte » / « Paramètres des cartes ».
- Sous-titre fixe : « Paiement en ligne, retraits aux distributeurs automatiques… ».
- Chevron. Tout le bloc est cliquable et ouvre le panneau Paramètres (§7).

---

## 4. Commander une carte physique après la virtuelle (D-9860, D-13265, D-13266 ; Figma 1576-31496)

### 4.1 Déclenchement

- CTA « + Commander une carte physique » de la vue Cartes.
- Dialogue plein écran, du même type que le tunnel initial.
- **Pas de choix de formule ni de type** : on arrive directement sur l'adresse.

### 4.2 Étape adresse

- Titre : « Votre adresse de livraison ».
- Champs, pré-remplis avec l'adresse de l'entreprise :
  - « Adresse * » : autosuggestion, déclenchée à partir de 3 caractères, debounce 300 ms ;
  - « Complément d'adresse » ;
  - « Ville * » ;
  - « Code postal * » ;
  - « Pays * » : liste, France par défaut.
- Boutons :
  - « Annuler » : quitte le tunnel ;
  - « Suivant » : passe au PIN. Le ticket parent dit « Confirmer », le libellé acté est « Suivant ».

### 4.3 Étape PIN

- Écran à part entière (pas une modale).
- Titre : « Vous souhaitez choisir votre code PIN ? »
- Radios :
  - « Oui, je vais choisir mon code PIN » (sélectionné par défaut). Swan enverra un SMS pour définir le code.
  - « Non, attribuez-moi un code PIN ». Swan attribue un code automatiquement.
- Boutons « Annuler » et « Suivant ».

### 4.4 Récapitulatif

- Même composant que le tunnel initial : formule + avantages + « Adresse de livraison » avec un lien « Modifier ».
- **Pas de « Modifier la carte »** (formule et type sont figés), pas de rappel du choix du PIN.
- Bouton « Valider la création de carte » : déclenche la SCA.

### 4.5 Résultat

- **Succès** : vue Cartes, ligne physique « •••• 1234 / Carte physique » au badge « En cours de création », non cliquable. Toast « Votre carte a été commandée ».
- **Échec** : retour à la vue Cartes inchangée (virtuelle seule + CTA). Toast « La commande de la carte n'a pu aboutir, veuillez recommencer ».

---

## 5. Panneau Contrat (D-10085, D-13302 ; Figma 1807-73113)

**Accès** : lien « Voir en détail » de l'en-tête.

Panneau latéral droit, en surcouche, fond assombri :
- Titre « Contrat », croix.
- Encart formule : nom (« Standard »), prix « 0 € /mois », visuel de la carte de la formule (sans nom ni numéro).
- Section « Compris avec votre carte » : avantages avec une coche cerclée, identiques au tunnel.
- En bas, lien rouge « Résilier le contrat » : ouvre la modale de résiliation (§12).

---

## 6. Modifier la limite de dépenses (D-9863, D-13317, D-13319, D-13320 ; Figma 1511-55097)

### 6.1 Panneau

**Accès** : bouton « Modifier » du bloc limite. Panneau latéral droit.

Contenu :
- Titre « Limite de dépenses de la carte » / « … des cartes », croix.
- Champ « Montant du plafond de dépenses » :
  - suffixe « € » ;
  - aide « {plafond formule} maximum » (ex. « 10 000 € maximum ») ;
  - au-dessus du plafond, l'aide passe en rouge et le champ en erreur ; « Enregistrer » ne fait aucun appel.
- « Type de limite » : deux radios avec description.
  - « Glissant » : « Se réinitialise automatiquement en fonction du temps écoulé » (par défaut).
  - « Calendrier » : « Se réinitialise à un moment précis ».

### 6.2 Sous-options du type Glissant

- Liste « Période » : Jour / Semaine / Mois (défaut : Mois) [Figma].
- **Jour** :
  - liste « Se réinitialise tous les » [Figma], de « 1 jour » à « 30 jours » ;
  - aide : « La limite sera réinitialisée tous les jours » / « … tous les {N} jours ».
- **Semaine** :
  - liste « Se réinitialise toutes les » [Figma], de « 1 semaine » à « 4 semaines » ;
  - aide : « La limite sera réinitialisée toutes les semaines » / « … toutes les {N} semaines ».
- **Mois** : pas d'option supplémentaire.

### 6.3 Sous-options du type Calendrier

- Liste « Fréquence de réinitialisation » [Figma] : Quotidien / Hebdomadaire / Mensuel. Le ticket dit « quotidienne / hebdomadaire / mensuelle ».
- **Quotidien** : « Heure de réinitialisation », de 00:00 à 23:00 par heure, aide « Heure de Paris ».
- **Hebdomadaire** : « Jour de réinitialisation » (lundi à dimanche), puis « Heure de réinitialisation ».
- **Mensuel** : « Jour de réinitialisation » (« 1er », « 2 » … « 31 »), aide « Se réinitialise le dernier jour si ce jour n'existe pas », puis « Heure de réinitialisation ».
- L'heure est toujours celle de Paris, quel que soit le fuseau de l'utilisateur.

### 6.4 Pied du panneau et enregistrement

- Lien « Réinitialiser les paramètres ». Actif seulement si le formulaire diffère du défaut (glissant, mois, montant = plafond).
- Boutons « Annuler » et « Enregistrer ».
- **Parcours** : Enregistrer → SCA → retour sur la vue Cartes avec toast (§0.6).
- Les nouvelles valeurs ne s'appliquent qu'après une SCA validée. En cas d'échec, rien ne change.
- Une limite à 0 € a une erreur spécifique (T-5832, texte non trouvé).

---

## 7. Modifier les paramètres de paiement (D-9865, D-13323, D-13326 ; Figma 1576-34507)

### 7.1 Panneau

**Accès** : bloc « Paramètres de la carte ». Panneau latéral droit, titre « Paramètres de la carte » / « Paramètres des cartes ».

Un switch indépendant par réglage :

| Réglage | Sous-libellé |
|---|---|
| « Paiement en ligne » | « Autoriser les paiements sur les sites web et les applications mobiles » |
| « Retraits aux distributeurs automatiques » | « Autoriser le retrait d'espèces aux distributeurs automatiques » |
| « Paiements internationaux » | « Autoriser les paiements lorsque vous voyagez en dehors de votre pays de résidence » |
| « Paiements hors EUR » | « Autoriser les paiements dans des devises autres que l'euro » |

### 7.2 Règles

- **Défaut** : les 4 réglages sont activés.
- « Retraits aux distributeurs automatiques » est **masqué sans carte physique**, ce qui fait 3 switches. Sa valeur par défaut est envoyée quand même.
- Les réglages valent pour toutes les cartes du contrat.
- **Paiement sans contact** : aucun réglage dédié n'est spécifié.
- Pied : « Réinitialiser les paramètres » (si le formulaire diffère du défaut), « Annuler », « Enregistrer ».
- **Parcours** : Enregistrer → SCA → toast. En cas d'échec, rien ne change.

---

## 8. Panneaux de détail des cartes

Structure commune : panneau latéral droit.
- Titre « Carte virtuelle » / « Carte physique », croix.
- Ligne titulaire (ex. « Romain SAGUIN », nom en majuscules) + badge de statut.
- Grand visuel : logo Abby, « •••• 7703 », Mastercard.
- Rangée d'actions rondes : icône + libellé sur deux lignes.

### 8.1 Carte virtuelle active (D-9866, D-13331 ; Figma 1701-37456)

**Actions** :
- « Voir les numéros » (icône œil).
- « Bloquer la carte » (icône interdit).

**Voir les numéros** :
1. SCA.
2. Swan affiche les numéros dans son propre contenu (iframe ou redirection, jamais reconstruit par Abby). Fenêtre de 5 minutes.
3. Numéro, date d'expiration et CVV sont copiables chacun.
4. La fermeture ramène à la vue Cartes.

En cas d'échec, le panneau reste ouvert avec le toast d'échec.

### 8.2 Carte physique à activer (D-9862, D-13311 ; Figma 1511-53386)

**Panneau de détail** :
- Badge « À activer ».
- Visuel.
- « Livraison prévue le 27/07/2026 ».
- Lien « Suivre le colis » : nouvel onglet chez le transporteur. Il est **masqué** tant que l'URL de suivi n'est pas fournie par l'API (27/10).
- Bloc « Adresse de livraison » (ex. « 3 Boulevard Michelet / Marseille, 13000, France »).
- Bouton pied pleine largeur « Suivant ».

**Panneau d'activation** (remplace le précédent) :
- Titre « Activation de la carte physique ».
- Texte : « Saisissez le numéro à 10 chiffres figurant au dos de votre carte. »
- Illustration du dos de carte : « Identifier : •••••••••• ».
- Champ « Identifiant », placeholder « Saisissez l'identifiant ». Validation : 10 chiffres.
- Bouton pied « Activer la carte ».

**Parcours** : Activer → SCA →
- **succès** : toast « Votre carte physique a été activée », badge « Active » ;
- **échec** : toast « L'activation de la carte a échoué, veuillez recommencer », la carte reste « À activer ».

Une saisie au mauvais format affiche une erreur sous le champ (texte non spécifié).

### 8.3 Carte physique active (D-9867, D-13336, D-13341 ; Figma 1701-37776, 1701-38108)

**Actions**, dans l'ordre :
- « Voir les numéros » : même logique que la virtuelle.
- « Voir le code PIN » (icône cadenas).
- « Bloquer la carte ».

**Voir le code PIN** :
- SCA.
- Sur desktop, le PIN n'est **jamais** affiché : la page Swan invite à poursuivre sur le téléphone, où le PIN est affiché après validation.
- En cas d'échec, le panneau reste ouvert avec le toast « La consultation du code PIN a échoué, veuillez recommencer ».

---

## 9. Bloquer / débloquer la carte physique

### 9.1 Modale de choix « Bloquer la carte » (D-9869, D-9873, D-9874, D-13345, D-13355)

- Titre : « Que souhaitez-vous faire ? », croix.
- Deux lignes cliquables avec chevron.

**Depuis la carte physique** :
- « Bloquer temporairement » : « Les paiements sont suspendus. Vous pouvez débloquer la carte à tout moment. »
- « Faire opposition » : « La carte physique est désactivée définitivement. Votre carte virtuelle reste active. »

**Depuis la carte virtuelle** :
- « Bloquer temporairement » est **grisé et désactivé** : « Possible uniquement sur la carte physique. »
- « Faire opposition », sans physique : « Votre carte virtuelle sera désactivée définitivement. Vous devrez créer une nouvelle carte. »
- « Faire opposition », avec physique : « Vos deux cartes sont désactivées définitivement. Vous devrez créer une nouvelle carte. »

### 9.2 Blocage temporaire (D-9869, D-13344, D-13345 ; Figma 1701-38441)

**Confirmation** :
- Modale « Bloquer temporairement la carte ? »
- Texte : « Les paiements sont suspendus. Vous pouvez débloquer la carte à tout moment. »
- Boutons « Annuler » et « Bloquer la carte ».

**Sans SCA**, le blocage est immédiat :
- Toast succès : « La carte est désormais bloquée ».
- Toast échec : « Le blocage de la carte a échoué, veuillez recommencer ».

**État bloqué du panneau** :
- Badge « Bloquée ».
- Visuel grisé avec un cadenas au centre.
- Plus aucune action ronde.
- Encart orange : « Vous avez bloqué cette carte » / « Elle ne peut plus servir à payer. Vous pouvez la débloquer quand vous voulez : elle sera utilisable tout de suite après. »
- Bouton orange pleine largeur « Débloquer la carte » (icône cadenas ouvert).

Sur la vue Cartes, la ligne affiche le badge « Bloquée ».

### 9.3 Déblocage (D-9870, D-13349, D-13350 ; Figma 1701-39710)

1. « Débloquer la carte » part **sans confirmation** vers la SCA.
2. Succès : toast « La carte est désormais active », badge « Active » dans la vue et le panneau.
3. Échec : toast « Le déblocage de la carte a échoué, veuillez recommencer », la carte reste « Bloquée ».

### 9.4 Bloquée après 3 codes PIN erronés (D-9871, D-13357, D-13358 ; Figma 1701-38978)

Blocage automatique par Swan. Le déblocage n'est possible que 24 h après la dernière tentative.

- **Pendant les 24 h**, encart orange **sans bouton** :
  - titre « Bloquée après 3 codes erronés » ;
  - texte « Par sécurité, le déblocage n'est possible que 24h après la dernière tentative. Vous pourrez débloquer cette carte {le 12 août à 14h30}. » La date est dans le fuseau de l'utilisateur (décision 03/11).
- **Après 24 h** :
  - titre « Vous pouvez débloquer cette carte » ;
  - texte « Le délai de 24 h est écoulé. Vous pouvez débloquer cette carte, après une confirmation par SMS. » ;
  - bouton « Débloquer la carte », qui suit le parcours §9.3.
- À l'échéance, le bouton apparaît sans recharger la page.

---

## 10. Blocages et annulations par Swan (D-9872, D-13361 ; Figma 1701-39504, 1864-112746, 1886-76857, 1865-114337)

### 10.1 Cas 1 : Swan bloque la carte physique

- Badge « Bloquée » ; visuel grisé avec cadenas.
- Encart orange :
  - « Cette carte a été bloquée par précaution » ;
  - « Notre partenaire bancaire a bloqué cette carte par sécurité. Vous ne pouvez pas la débloquer vous-même : notre équipe vous accompagne. »
- **Pas de déblocage.** Bouton « Contacter le support » : ouvre https://support.swan.io/hc/en-150/requests/new dans un nouvel onglet (URL FR à utiliser).

### 10.2 Cas 2 : Swan annule la carte physique (fraude)

- Ligne physique conservée, badge « Annulée » (rouge). Le CTA « + Commander une carte physique » de la vue est masqué.
- Panneau « Carte physique » :
  - titulaire + « Annulée » ;
  - visuel avec cadenas ;
  - encart rouge : « Votre carte physique a été annulée » / « Après vérification, notre partenaire bancaire a confirmé un risque de fraude et a annulé votre carte physique. Votre carte virtuelle n'est pas concernée. »
- Bouton pied « + Commander une nouvelle carte » : ouvre le tunnel physique (§4).
- La virtuelle n'est pas touchée.

### 10.3 Cas 3 : carte physique non livrée

- Identique au cas 2, avec un encart rouge : « Votre carte physique n'a pas pu être livrée » / « Commandez une nouvelle carte pour la recevoir. Votre carte virtuelle reste utilisable en attendant. »

### 10.4 Cas 4 : Swan annule tout le contrat

Empty state dédié (même illustration) :
- **Virtuelle seule** :
  - titre « Votre carte a été annulée » ;
  - texte « Notre partenaire bancaire a détecté un risque et a annulé votre carte définitivement. Vos paiements récurrents ne passeront plus. » ;
  - bouton « Recréer ma carte ».
- **Virtuelle + physique** :
  - titre « Vos deux cartes ont été annulées » ;
  - texte au pluriel (« … a annulé vos deux cartes définitivement… ») ;
  - bouton « Recréer mes cartes ».
- Le bouton ouvre le tunnel standard (§2), sans contact support préalable.

---

## 11. Opposition

### 11.1 Sur la carte virtuelle : annule tout le contrat (D-9874, D-13352/13353/13354/13355 ; Figma 1701-40639)

**Parcours** : panneau virtuelle → « Bloquer la carte » → modale de choix (§9.1) → « Faire opposition » → confirmation.

**Confirmation** (titre « Faire opposition ? », croix) :
- **Sans physique**, encart gris (icône info) :
  - « Ce qui va se passer » ;
  - « Cette carte ne pourra plus servir à payer. Vérifiez vos abonnements et vos cartes enregistrées sur Apple Pay/Google Pay avant de continuer. »
- **Avec physique**, encart rouge :
  - « Votre carte physique sera aussi supprimée » ;
  - « Vos deux cartes (•••• 7703 et •••• 1234) seront définitivement bloquées. Vérifiez vos abonnements et vos cartes enregistrées sur Apple Pay/Google Pay avant de continuer. »
- Champ « Confirmation * », aide « Saisir OPPOSITION pour confirmer ».
- Mot faux : erreur « Saisissez OPPOSITION pour confirmer ». Correspondance exacte, en majuscules ; les espaces autour sont tolérés.
- Boutons « Annuler » et « Faire opposition » (rouge).

**Résultat** : **sans SCA**, le contrat est annulé. On arrive sur l'empty state (§1) avec une modale de résultat :
- **Sans physique** :
  - « Opposition réalisée sur votre carte virtuelle » ;
  - « Votre carte virtuelle vient d'être supprimée. Il n'est plus possible de l'utiliser. Vous pouvez créer une nouvelle carte dès maintenant. »
- **Avec physique** :
  - « Opposition réalisée sur vos cartes » ;
  - « Vos cartes virtuelle et physique viennent d'être supprimées. Il n'est plus possible de les utiliser. Vous pouvez créer une nouvelle carte dès maintenant. »
- Boutons :
  - « Plus tard » : ferme la modale ;
  - « Créer une nouvelle carte » : ouvre le tunnel.
- Échec : toast « L'opposition sur la carte a échoué, veuillez recommencer », la confirmation reste ouverte.

### 11.2 Sur la carte physique (D-9873, D-13363, D-13364 ; Figma 1701-40128)

**Parcours** : panneau physique → « Bloquer la carte » → « Faire opposition » → confirmation.

**Confirmation** (titre « Faire opposition ? ») :
- Encart gris :
  - « Ce qui va se passer » ;
  - « Cette carte ne pourra plus servir à payer. Vérifiez vos abonnements et vos cartes enregistrées sur Apple Pay/Google Pay avant de continuer. Votre carte virtuelle •••• 7703 continue de fonctionner normalement. Vous pouvez commander une nouvelle carte physique tout de suite, sans frais. »
- Même champ « OPPOSITION » et mêmes boutons que la virtuelle.

**Résultat** : **sans SCA**, pas de modale de résultat.
- **Succès** : toast « Opposition réalisée sur votre carte physique, vous pouvez en commander une nouvelle ».
  - Tout se ferme.
  - La ligne physique disparaît.
  - Le CTA « + Commander une carte physique » revient.
  - Les titres repassent au singulier.
- **Échec** : toast « L'opposition de la carte physique a échoué, veuillez recommencer ».

---

## 12. Résilier le contrat (D-9876, D-13376/13377/13378/13379 ; Figma 1701-41532)

Résiliation volontaire, sans lien avec une perte ou une fraude.

### 12.1 Modale

**Accès** : panneau Contrat → « Résilier le contrat ».

- Titre : « Résilier le contrat ».
- Texte : « Cette action est immédiate et ne peut pas être annulée. Vous ne pourrez pas commander une nouvelle carte avant 30 jours. »
- **Puces, virtuelle seule** :
  - « Les abonnements et paiements récurrents rattachés à cette carte seront refusés. »
  - « La carte sera désactivée d'Apple Pay et de Google Pay. »
- **Puces, avec physique** :
  - « La carte virtuelle et la carte physique sont résiliées ensemble. Elles partagent un même contrat. »
  - « Les abonnements et paiements récurrents rattachés à ces cartes seront refusés. »
  - « Les cartes seront désactivées d'Apple Pay et de Google Pay. »
- Champ « Confirmation * », aide / placeholder « Saisir RESILIER pour confirmer ». « RÉSILIER » est aussi accepté.
- Mot faux : erreur « Saisissez RESILIER pour confirmer ».
- Boutons « Annuler » et « Résilier le contrat » (rouge).

### 12.2 Résultat

- **Sans SCA.**
- **Succès** : toast « Votre contrat a été résilié », modale et panneau fermés.
- **Échec** : toast « La résiliation de votre contrat a échoué, veuillez recommencer », la modale reste ouverte.

### 12.3 Écran « résilié »

Il remplace l'empty state pendant 30 jours calendaires :
- Titre : « Votre contrat a été résilié ».
- Texte : « Vous pourrez créer une nouvelle carte à partir du {29 août 2026}. Si vous en avez besoin avant cette date, contactez notre support. » La date est J+30 après la résiliation, heure de Paris.
- Bouton « Contacter le support » : ouvre Intercom Abby, pas le support Swan.
- Le support Abby peut lever ou avancer la carence depuis la fiche de l'utilisateur (outil admin, hors prototype).

---

## 13. Droits par plan Abby : vue d'ensemble

- Le compte pro s'ouvre à partir du plan **Start**.
- La **commande de carte** est réservée aux plans payants, Start et plus. Le droit backend s'appelle `BANKING_PRO_ACCOUNT_ADD_CARD` (D-13571, T-4890, T-4913).
- Un utilisateur au plan **Basique** avec un compte pro ouvert ne peut l'être qu'après un **downgrade**. Il garde un compte pro **toujours utilisable** :
  - ses cartes existantes fonctionnent ;
  - limite, paramètres, numéros, blocage, opposition et résiliation restent possibles ;
  - **toute nouvelle commande de carte est bloquée** et remplacée par une invitation « Passer au plan Start » vers la page pricing (jalon SAV).
- Dès qu'il repasse en Start ou plus, l'affichage habituel revient.
- D-13571 (plan Free, « écran sans droit ») n'est ni spécifié ni dessiné. Il est couvert en pratique par les tickets SAV ci-dessous.

## 14. Blocage de commande au plan Basique (jalon SAV, tickets « Under Specs » ; Figma 3599-*, 3675-443080)

### 14.1 Bandeau Basique (D-13844 ; Figma 3675-443080)

- Encart bleu clair (icône info), en haut de chaque vue du compte pro : Transactions, chaque onglet de Virements, Cartes, RIB. Il n'est pas fermable.
- Titre : « Vous êtes passé au plan Basique ».
- Texte : « Votre compte pro, vos cartes et vos virements restent actifs mais certaines fonctionnalités sont restreintes. » [Figma]
- Bouton sombre « Passez au plan [Start] » (logo Start) : ouvre la page pricing.
- Sur la vue Cartes, le bandeau est **remplacé** par l'empty state d'upgrade quand l'utilisateur n'a plus aucune carte.

### 14.2 Aucune carte (D-13845 ; Figma 3599-202267)

Empty state upgrade, sans bandeau :
- Illustration des deux cartes.
- Titre : « Créez votre carte avec le plan Start ».
- Texte : « Votre plan actuel n'inclut pas la création de carte. Passez au plan Start pour créer ou commander la vôtre. »
- Bouton sombre « Passez au plan [Start] » : ouvre la page pricing.
- Aucune commande possible.

### 14.3 Virtuelle seule : physique bloquée (D-13846 ; Figma 3599-202371)

- Bandeau Basique en haut.
- La virtuelle, le contrat, la limite et les paramètres fonctionnent normalement.
- À la place de « + Commander une carte physique » : élément désactivé avec cadenas, « Carte physique disponible avec le plan Start ». Il n'est pas cliquable.

### 14.4 Virtuelle + physique : opposition sur la physique (D-13847 ; Figma 3599-202471)

- Bandeau Basique. Les deux cartes fonctionnent normalement.
- Le parcours d'opposition est inchangé, messages compris.
- Après l'opposition : la virtuelle reste active, et l'élément désactivé « Carte physique disponible avec le plan Start » remplace le CTA de commande.

### 14.5 Opposition sur la virtuelle (D-13848 ; Figma 3599-203048)

**Avant** : bandeau Basique.

**Modale de choix**, descriptions de « Faire opposition » :
- sans physique : « Votre carte virtuelle sera désactivée définitivement. Pour en créer une nouvelle, il faudra passer au plan Start. »
- avec physique : « Vos deux cartes sont désactivées définitivement. Pour en créer une nouvelle, il faudra passer au plan Start. »

**Confirmation** : identique au §11.1 (encart gris, ou rouge avec les deux numéros).

**Modale de résultat** :
- Sans physique :
  - « Opposition réalisée sur votre carte virtuelle » ;
  - « Votre carte virtuelle vient d'être supprimée. Il n'est plus possible de l'utiliser. Pour créer une nouvelle carte, passez au plan Start. »
- Avec physique :
  - « Opposition réalisée sur vos cartes » ;
  - « Vos cartes virtuelle et physique viennent d'être supprimées. Il n'est plus possible de les utiliser. Pour créer une nouvelle carte, passez au plan Start. »
- Boutons « Plus tard » et « Passez au plan [Start] » (page pricing).

**Après** : empty state upgrade (§14.2), sans bandeau.

### 14.6 Annulation Swan (D-13849 ; Figma 3599-204439)

**Swan annule la physique (fraude)** :
- Bandeau Basique ; virtuelle « Active » ; physique « Annulée ».
- Encart rouge du panneau : « Votre carte physique a été annulée » / « Après vérification, notre partenaire bancaire a confirmé un risque de fraude et a annulé votre carte physique. Votre carte virtuelle reste active. Pour recevoir une nouvelle carte physique, passez au plan Start. »
- Bouton pied « Passer au plan Start » (logo Start), à la place de « + Commander une nouvelle carte ».

**Physique non livrée** :
- Encart rouge : « Votre carte physique n'a pas pu être livrée » / « Votre carte physique n'a pas pu être livrée. Votre carte virtuelle reste active. Pour recevoir une nouvelle carte physique, passez au plan Start. »
- Même bouton.

**Swan annule le contrat**, empty state sans bandeau :
- Virtuelle seule :
  - « Votre carte a été annulée » ;
  - « Notre partenaire bancaire a détecté un risque et a annulé votre carte définitivement. Vos paiements récurrents ne passeront plus. Pour créer de nouvelles cartes, passez au plan Start. »
- Virtuelle + physique :
  - « Vos deux cartes ont été annulées » ;
  - « Notre partenaire bancaire a détecté un risque et a annulé vos deux cartes définitivement. Vos paiements récurrents ne passeront plus. Pour créer de nouvelles cartes, passez au plan Start. »
- Bouton « Passer au plan [Start] ».

---

## 15. Parcours résumés

1. **Commander (première carte)** :
   1. Empty state « Créer ma carte ».
   2. Formule.
   3. Type de carte.
   4. Selon le type :
      - virtuelle : Récap ;
      - virtuelle + physique : Adresse → PIN → Récap.
   5. « Valider la création de carte ».
   6. SCA Swan.
   7. Page d'attente.
   8. Vue Cartes + toast.
2. **Commander la physique complémentaire** : vue Cartes « + Commander une carte physique » → Adresse → PIN → Récap → SCA → ligne « En cours de création » → « À activer ».
3. **Activer** : ligne « À activer » → panneau (livraison, adresse) → « Suivant » → saisie de l'identifiant à 10 chiffres → « Activer la carte » → SCA → « Active ».
4. **Modifier la limite** : bloc limite « Modifier » → panneau → « Enregistrer » → SCA → toast.
5. **Modifier les paramètres** : bloc paramètres → panneau des switches → « Enregistrer » → SCA → toast.
6. **Voir les numéros** : panneau carte → « Voir les numéros » → SCA → contenu Swan (copie) → retour.
7. **Voir le PIN** : panneau physique → « Voir le code PIN » → SCA → affichage sur mobile uniquement.
8. **Bloquer** : panneau physique → « Bloquer la carte » → « Bloquer temporairement » → confirmation → « Bloquée » (sans SCA).
9. **Débloquer** : panneau bloqué → « Débloquer la carte » → SCA → « Active » (après 24 h si le blocage vient de 3 PIN ; impossible si le blocage vient de Swan).
10. **Opposition sur la physique** : « Bloquer la carte » → « Faire opposition » → saisie « OPPOSITION » → toast, la ligne disparaît, le CTA de commande revient.
11. **Opposition sur la virtuelle** : « Bloquer la carte » → « Faire opposition » → saisie « OPPOSITION » → empty state + modale de résultat.
12. **Résilier** : « Voir en détail » → « Résilier le contrat » → saisie « RESILIER » → écran « résilié », 30 jours de carence.

---

## 16. Flous, contradictions, points ouverts

1. **Libellé de l'assurance Premium** : « Assurance voyage d'affaires » (écrans Formule et Récap actuels) contre « Assurance annulation de voyage » (ancienne version du récap). À trancher (D-13233).
2. **Métal** : prix, avantages et plafond non définis. Le plafond de 20 000 € est inférieur à celui de Premium. On ne sait pas non plus si Métal impose la physique. Tout est derrière un flag ; à exclure du prototype sauf demande (D-13529, D-13527).
3. **Montants** : le Figma affiche des centimes (« 0,00 € / 10 000,00 € »), la règle est **sans centimes** (D-13320).
4. **Phrase du restant** : le Figma montre « restants au cours des 30 prochains jours » / « au cours des prochaines 24 heures » sur le panneau contrat ; le ticket impose « sur le dernier mois » / « sur les N derniers jours » (D-9863).
5. **Titre du bloc paramètres** : « Réglages des paiements » sur une frame Figma, « Paramètres de la carte / des cartes » ailleurs et dans le ticket (D-13326).
6. **Toast de la limite** : Figma « Les limites de dépenses ont été mises à jour » / « … n'ont pas été mises à jour, veuillez recommencer » ; ticket « La limite de dépenses de la carte a été mise à jour » (D-13320 fait foi).
7. **Aide du réglage par jour** : Figma « La limite sera réinitialisée tous les 1 jour » ; ticket « … tous les jours » / « tous les {N} jours ».
8. **Fréquence calendrier** : Figma « Quotidien / Hebdomadaire / Mensuel » ; ticket « quotidienne / hebdomadaire / mensuelle ».
9. **Bloc adresse du panneau « À activer »** : chevron dans le Figma, « affichage seul, sans chevron » dans le ticket (D-13311).
10. **« Suivre le colis »** : spécifié mais masqué tant que l'API n'expose pas l'URL de suivi (D-9862, 27/10 ; T-5427 en backlog).
11. **Étape adresse** : le ticket parent dit « Confirmer », le libellé acté est « Suivant ». Le ticket parle aussi de « modale » pour le PIN, alors qu'il s'agit d'un écran plein (D-9860 / D-13265).
12. **Date de déblocage après 3 PIN** : heure de Paris (09/10), puis fuseau de l'utilisateur (03/11).
13. **CTA Start** : selon les frames, « Passez au plan Start » et « Passer au plan Start ». Les tickets disent « Passer au plan Start ».
14. **Texte « non livrée » au plan Basique** : il répète le titre (« Votre carte physique n'a pas pu être livrée. ») ; il est sans doute à reformuler.
15. **Erreurs non spécifiées** :
    - texte d'erreur du champ Identifiant (activation) ;
    - erreur de limite à 0 € (T-5832) ;
    - messages de validation de l'adresse.
16. **Plan Free** (D-13571) : écran sans droit non dessiné. En pratique, c'est l'écran SAV §14.2 qui s'applique à tout plan sans droit de commande.
17. **Tickets SAV** encore « Under Specs » : textes lus sur Figma, susceptibles de changer.
18. **Page de retour Swan** : `/connect/swan-callback` (08/10) contre `/banking/consent-callback` (retenu).
19. **Erreur de maquette** : l'écran d'échec du déblocage desktop montre « Active » ; il faut « Bloquée ».
20. **Paiement sans contact** : mentionné dans la demande mais absent de toute spec. Seuls existent paiement en ligne, retraits, international et hors EUR.
21. **Libellés de formule dans l'i18n** : seul « Métal » est donné explicitement. Standard et Premium sont repris du Figma ; les anciens noms Basique / Essentiel existent encore côté API (D-13901 en cours).
22. **Responsive web mobile** : la SCA peut afficher directement la page d'autorisation Swan sans SMS. Hors périmètre desktop.
