# Onboarding Abby — spécifications des parcours

> Specs écrites par Romain, reçues le 2026-10-19. Copie fidèle : source de vérité des parcours et des textes. Ne pas reformuler ici ; les arbitrages vont dans `contrat.md`.

Ce document décrit **ce que l'utilisateur vit** : les parcours, les écrans, les textes, les comportements et les états. Il ne décrit ni le rendu visuel ni la manière de le construire.

Deux règles :
- Les textes sont figés. Copie-les tels quels (apostrophes `’`, ponctuation incluses).
- Quand une règle métier ou un appel serveur n'est pas défini ici, isole-le derrière un service mocké et signale-le. N'invente pas de règle.

---

## 1. Vue d'ensemble

```
CONNEXION
  Se connecter ─« Mot de passe oublié ? »─► Mot de passe oublié ─► E-mail envoyé ─(lien reçu par e-mail)─► Nouveau mot de passe ─► Se connecter
  Se connecter ─« Créer un compte »───────► Démarrez maintenant

INSCRIPTION — tronc commun
  Démarrez maintenant ─► Vérifiez votre adresse e-mail ─► Faisons connaissance ─► Où en êtes-vous ?

  Où en êtes-vous ? — trois situations possibles :
  ├─ « Mon entreprise est déjà créée » ─► Recherchez votre entreprise
  │      ├─ l'utilisateur sélectionne un résultat ───────────► Offre Business ─► application        [A · Entreprise trouvée]
  │      └─ « Je ne trouve pas mon entreprise » ─► Vous compléterez plus tard ─► Offre Business ─► application   [B · Sans entreprise renseignée]
  ├─ « Je suis en cours d’immatriculation » ─► Vous compléterez plus tard ─► Offre Business ─► application   [C · En cours d'immatriculation]
  └─ « Je n’ai pas encore d’entreprise » ─► Formules ─► Paiement ─► Paiement confirmé ─► application   [D · Création d'entreprise]
```

Contexte : Abby est un outil de gestion pour micro-entrepreneurs (facturation, URSSAF, compte pro). L'onboarding web doit créer le compte, comprendre la situation de l'utilisateur vis-à-vis de son entreprise, puis l'amener dans l'application avec un parcours adapté.

Principes d'expérience :
- Un écran = une question. Pas de formulaire long.
- L'utilisateur peut toujours revenir en arrière sans perdre ce qu'il a saisi.
- L'utilisateur n'est jamais bloqué : s'il ne trouve pas son entreprise ou ne l'a pas encore, il peut entrer dans l'application quand même.
- Les erreurs disent quoi faire, pas seulement ce qui ne va pas.
- Les écrans sont utilisables sur ordinateur et sur mobile.

---

## 2. Connexion

### 2.1 Se connecter
- Titre : **Content de vous revoir** · sous-titre : **Connectez-vous pour retrouver votre activité.**
- Action : **Continuer avec Google**
- Séparateur : **OU**
- Champ obligatoire **Adresse e-mail**, placeholder « Saisissez votre adresse e-mail »
- Champ obligatoire **Mot de passe**, placeholder « Entrez votre mot de passe », avec un lien **Mot de passe oublié ?**
- Action principale : **Se connecter**
- En bas : « Pas encore de compte ? » + lien **Créer un compte** → écran 3.1

Comportement :
- **Mot de passe oublié ?** → écran 2.2.
- Connexion réussie → application.
- Identifiants incorrects : message non défini, à signaler.

### 2.2 Mot de passe oublié
- Titre : **Mot de passe oublié ?** · sous-titre : **Indiquez votre adresse e-mail, nous vous envoyons un lien pour en choisir un nouveau.**
- Champ obligatoire **Adresse e-mail**, placeholder « Saisissez votre adresse e-mail »
- Action principale : **Envoyer le lien** → écran 2.3
- En bas : « Vous vous en souvenez ? » + lien **Se connecter** → 2.1

### 2.3 E-mail envoyé
- Titre : **Vérifiez votre boîte mail**
- Texte : **Si un compte existe avec {email}, un lien pour choisir un nouveau mot de passe vient d’arriver. Il est valable 1 heure.**
  Le texte est volontairement neutre : l'écran ne révèle jamais si un compte existe pour cette adresse.
- Action secondaire : **Renvoyer le lien**
- Lien : « Mauvaise adresse ? » **Changer d’adresse e-mail** → retour à 2.2 avec l'adresse pré-remplie.

### 2.4 Nouveau mot de passe
Atteint depuis le lien reçu par e-mail.
- Titre : **Choisissez un nouveau mot de passe** · sous-titre : **Il remplacera l’ancien sur tous vos appareils.**
- Champ obligatoire **Nouveau mot de passe**, placeholder « Entrez votre nouveau mot de passe », aide : **8 caractères minimum**
- Champ obligatoire **Confirmez le nouveau mot de passe**, placeholder « Saisissez-le à nouveau »
- Action principale : **Enregistrer**

Comportement :
- Mot de passe trop court, confirmation différente, lien expiré ou invalide : messages non définis, à signaler.
- Succès → écran 2.1 (l'utilisateur se connecte avec son nouveau mot de passe).

---

## 3. Inscription — tronc commun

Ces quatre écrans sont identiques pour tous les parcours.

### 3.1 Démarrez maintenant
- Titre : **Démarrez maintenant** · sous-titre : **Sans carte de crédit — sans engagement**
- Action : **Continuer avec Google**
- Séparateur : **OU**
- Champ obligatoire **Adresse e-mail**, placeholder « Saisissez votre adresse e-mail »
- Champ obligatoire **Mot de passe**, placeholder « Entrez votre mot de passe », aide : **8 caractères minimum**
- Action principale : **Créer un compte gratuitement**
- En bas : « Déjà un compte ? » + lien **Se connecter** → 2.1
- Mention : **En vous inscrivant vous acceptez les conditions générales d’utilisation.** (« conditions générales d’utilisation » est un lien ; URL à fournir)
- Sur ordinateur, à côté du formulaire : un espace de réassurance sur Abby (facturation électronique gratuite, notes sur les stores). Sur mobile, cet espace n'existe pas.

Erreurs (sous le champ concerné) :
- Adresse mal formée : **Cette adresse e-mail n’est pas valide**
- Adresse déjà associée à un compte : **Un compte existe déjà avec cette adresse. Connectez-vous ou utilisez-en une autre**
- Mot de passe de moins de 8 caractères : l'aide **8 caractères minimum** devient le message d'erreur.

Succès → 3.2.

### 3.2 Vérifiez votre adresse e-mail
- Titre : **Vérifiez votre adresse e-mail** · texte : **Nous avons envoyé un code à 6 chiffres à {email}.**
- Saisie d'un code à 6 chiffres, libellé **Code de vérification**
- Action secondaire : **Renvoyer le code**
- Lien : « Mauvaise adresse ? » **Changer d’adresse e-mail** → retour à 3.1 avec l'adresse pré-remplie, sans perdre le mot de passe.

Comportement :
- Le code se vérifie dès que les 6 chiffres sont saisis (pas de bouton « Valider »).
- Code faux : **Ce code n’est pas le bon. Vérifiez-le ou demandez-en un nouveau.**
- Code expiré : **Ce code a expiré. Demandez-en un nouveau, il arrive en quelques secondes.**
- Après **Renvoyer le code** : message de confirmation **Nouveau code envoyé** — **Regardez aussi dans vos spams, il peut s’y cacher.** ; le bouton de renvoi est désactivé pendant 30 secondes et affiche **Renvoyer dans {n} s**, puis redevient **Renvoyer le code**.
- Durée de validité du code et nombre d'essais : non définis, à signaler.
- Code valide → 3.3.

### 3.3 Faisons connaissance
- Titre : **Faisons connaissance** · sous-titre : **Des informations pour personnaliser votre expérience.**
- Champ obligatoire **Nom**, placeholder « Votre nom »
- Champ obligatoire **Prénom**, placeholder « Votre prénom »
- Champ facultatif **Numéro de téléphone** : indicatif pays (France, +33, par défaut) + numéro, placeholder « 06 01 02 03 04 »
- Actions : **Précédent** (retour à 3.2) · **Continuer**

Erreurs : Nom ou Prénom vide à la validation → **Ce champ est obligatoire** sous chaque champ concerné.

Succès → 3.4.

### 3.4 Où en êtes-vous ?
- Titre : **Où en êtes-vous ?** · sous-titre : **Nous adaptons votre parcours à votre situation.**
- Trois choix cliquables. Cliquer un choix fait avancer directement, sans bouton de validation.

| Choix | Description | Suite |
|---|---|---|
| **Mon entreprise est déjà créée** | Vous avez votre SIRET, on récupère vos infos automatiquement | 4.1 |
| **Je suis en cours d’immatriculation** | Votre dossier est lancé, vous attendez votre SIRET | 4.4 (confirmation), puis 5 |
| **Je n’ai pas encore d’entreprise** | Nous vous accompagnons pour la créer | 6.1 |

---

## 4. Entreprise existante (parcours A et B)

### 4.1 Recherchez votre entreprise
- Titre : **Recherchez votre entreprise** · sous-titre : **Nous récupérons automatiquement les informations légales de votre entreprise.**
- Champ de recherche, placeholder **Recherchez par votre nom, SIRET ou SIREN**
- Suggestion dans le champ, tant qu'il est vide : **Essayez « {Prénom} {Nom} »** (le nom saisi à l'écran 3.3). Cliquer lance la recherche avec ce nom.
- Action : **Précédent** → 3.4

Comportement :
- La recherche se lance pendant la saisie (pas de bouton « Rechercher »). Quand le champ est rempli, un bouton permet de l'effacer.
- Source des données, délai avant recherche, nombre maximum de résultats : non définis, à signaler.

### 4.2 Résultats
- Compteur : **{n} résultats**
- Chaque résultat montre : la raison sociale, la forme juridique (SAS, SARL, SASU, EI…), l'adresse et la ville, l'activité, le numéro SIRET.
- Cliquer un résultat sélectionne cette entreprise → écran 5 (parcours A).
- Sous la liste : « Vous ne trouvez pas votre entreprise ? » + action **Je ne trouve pas mon entreprise** → 4.4
- Action : **Précédent** → 3.4

Cas particulier — l'entreprise est déjà rattachée à un compte Abby : une confirmation bloquante s'ouvre.
- Titre : **Cette entreprise est déjà sur Abby**
- Texte : **Un compte gère déjà {raison sociale} {forme juridique}. Si c’est le vôtre, connectez-vous. Sinon, choisissez une autre entreprise ou écrivez-nous.** (« écrivez-nous » est un lien vers le support ; cible à fournir)
- Actions : **Choisir une autre entreprise** (ferme, retour à la liste) · **Se connecter** → 2.1

### 4.3 Aucun résultat / service indisponible
Aucun résultat :
- Titre : **Aucun résultat**
- Texte : **La recherche s’effectue sur la raison sociale, le numéro de SIRET ou le nom de votre entreprise. Vous pouvez modifier votre recherche.**
- Action : **Je ne trouve pas mon entreprise** → 4.4

Le service de recherche ne répond pas :
- Titre : **La recherche est indisponible**
- Texte : **Le service des entreprises ne répond pas. Réessayez dans un instant, ou continuez sans votre entreprise.**
- Action : **Je ne trouve pas mon entreprise** → 4.4

Dans les deux cas, l'action **Précédent** reste disponible.

### 4.4 Vous compléterez plus tard
Confirmation bloquante, affichée par-dessus l'écran qui l'a déclenchée (recherche ou « Où en êtes-vous ? »).
- Titre : **Vous compléterez plus tard**
- Texte : **Vous pouvez utiliser Abby dès maintenant. Les informations de votre entreprise vous seront demandées quand elles serviront.**
- Actions : **Revenir** (ferme, retour à l'écran dessous) · **C’est parti** → écran 5

---

## 5. Offre Business (fin des parcours A, B, C)

Dernier écran avant l'application. L'utilisateur se voit proposer 14 jours de la version Business, gratuitement.

- Titre : **Pendant 14 jours, le meilleur d’Abby, offert.**
- Bloc mis en avant : **14** — **jours de version Business, offerts. Sans engagement, sans carte bancaire.**
- Bloc **Et après ?** — **Vous décidez : continuer en Business, ou revenir à la version gratuite. Vos données restent, dans les deux cas.**
- Bloc **Ce que la version Business débloque** :
  - **Facturation complète** — Factures, devis, relances, paiement en ligne
  - **Déclarations URSSAF sans effort** — Préparées et transmises pour vous
  - **Relances automatiques** — Vos impayés se règlent sans y penser
  - **Un conseiller dédié** — Une vraie personne, en moins d’une heure
- Témoignage : **« Cet outil m’est d’une grande aide, simple et facile à prendre en main. »** — Chloé Wilthien, graphiste
- Actions : **Activer mes 14 jours offerts** (principale) · **Rester sur la version gratuite** (secondaire, discrète)

Comportement :
- Les deux actions terminent l'onboarding et envoient dans l'application. Seule la première active l'essai Business.
- Appel d'activation et page d'arrivée dans l'application : non définis, à signaler.
- Aucun prix n'apparaît sur cet écran.

---

## 6. Création d'entreprise (parcours D)

### 6.1 Formules
- Titre : **Votre micro-entreprise est prête à être créée.**
- Lien : **Comparer les formules** → 6.2
- Les trois étapes du processus, la première étant en cours :
  1. **Vous choisissez votre formule** — Paiement sécurisé, sans engagement
  2. **Vous déclarez votre entreprise** — Dix minutes sur un formulaire guidé, juste après le paiement
  3. **Votre dossier part au greffe** — Vous recevez votre SIRET, garantie anti-rejet
- Trois formules côte à côte (empilées sur mobile). **Création Pro** est mise en avant avec la mention **Le plus choisi**.

| Formule | Prix | Ensuite | Ce qui est inclus |
|---|---|---|---|
| **Création Start** | **59 €** | puis 13,20 €/mois, sans engagement | Dossier juridique complet · Immatriculation auprès du greffe · Garantie anti-rejet · Abby Start pendant 6 mois |
| **Création Pro** | **89 €** | puis 22,80 €/mois, sans engagement | Tout de Start · Obtention de l’ACRE · Traitement express en 24 h · Abby Pro pendant 6 mois |
| **Création Business** | **129 €** | puis 46,80 €/mois, sans engagement | Tout de Pro · Accompagnement prioritaire · Toutes les fonctionnalités · Abby Business pendant 6 mois |

- Chaque formule a une action **Choisir** → 6.3 avec cette formule.
- « Tout de Start » et « Tout de Pro » ouvrent le comparatif (6.2).
- Sous les formules : **Une question avant de choisir ?** — **Délais, ACRE, garantie anti-rejet : tout est expliqué dans notre FAQ.** + action **Consulter la FAQ** (lien externe, URL à fournir).

### 6.2 Comparer les formules
Vue qui se superpose à l'écran des formules, fermable.
- Titre : **Comparer les formules**
- En tête : les trois formules (nom, prix, « puis … €/mois », action **Choisir**), Pro mise en avant.
- Tableau (✓ inclus, — non inclus) :

| Section | Prestation | Start | Pro | Business |
|---|---|:-:|:-:|:-:|
| STATUTS | **Dossier juridique complet** — Formulaire P0 complété et tous les documents juridiques nécessaires à la création de la micro-entreprise | ✓ | ✓ | ✓ |
| STATUTS | **Vérification du dossier** — Nos formalistes vérifient et valident votre dossier, et vous contactent au besoin | ✓ | ✓ | ✓ |
| NOS EXPERTS JURIDIQUES PRENNENT EN CHARGE VOTRE DOSSIER | **Immatriculation auprès du greffe** — Nous faisons les démarches nécessaires pour immatriculer votre entreprise auprès du greffe | ✓ | ✓ | ✓ |
| idem | **Garantie anti-rejet** — Nos experts gèrent tous les cas de rejet du greffe | ✓ | ✓ | ✓ |
| idem | **Obtention du Kbis et du SIRET** — Nous effectuons toutes les démarches jusqu’à l’obtention de votre numéro SIRET | ✓ | ✓ | ✓ |
| idem | **Obtention de l’ACRE** — Nous complétons votre demande d’ACRE à votre place | — | ✓ | ✓ |
| idem | **Traitement express (24 h)** — Dossier traité sous 24 h. L’obtention du SIRET prend en moyenne 8 jours | — | ✓ | ✓ |
| LOGICIEL DE GESTION | **Abby Start pendant 6 mois** — Les fonctionnalités essentielles pour gérer votre entreprise | ✓ | ✓ | ✓ |
| LOGICIEL DE GESTION | **Abby Pro pendant 6 mois** — Gérer votre entreprise le plus simplement possible | — | ✓ | ✓ |
| LOGICIEL DE GESTION | **Abby Business pendant 6 mois** — Toutes les fonctionnalités d’Abby, sans limite | — | — | ✓ |

- Mention en bas : **Formules de création d’entreprise, paiement unique. L’abonnement Abby correspondant est inclus 6 mois, puis reconduit au tarif indiqué, sans engagement.**
- Sur mobile, le comparatif se lit formule par formule (une à la fois), pas en tableau à trois colonnes.
- **Choisir** → 6.3.

### 6.3 Paiement
S'affiche par-dessus l'écran des formules, avec un retour vers celui-ci.
- Rappel de la formule choisie : **{Formule}** et son prix (ex. **Création Pro — 89,00 €**)
- Mention : **{Abonnement} inclus 6 mois puis {tarif}/mois, sans engagement** (ex. « Abby Pro inclus 6 mois puis 22,80 €/mois, sans engagement »)
- Rappel de trois prestations incluses : Dossier juridique complet · Immatriculation auprès du greffe · Garantie anti-rejet
- Champ **Code promo** avec action **Appliquer**. Quand un code est appliqué, l'ancien prix apparaît barré à côté du nouveau.
- Moyens de paiement : **Payer avec Google Pay** · **Payer avec PayPal** · séparateur **ou** · **Payer par carte** (ouvre la saisie des informations de carte)
- Mention : **Paiement sécurisé · Vous déclarez votre entreprise juste après**

Comportement :
- Prestataire de paiement, code promo invalide, échec ou refus de paiement, retour depuis PayPal : non définis, à signaler.
- Paiement réussi → 6.4.

### 6.4 Paiement confirmé
- Titre : **{Formule}, c’est payé.** (ex. « Création Pro, c’est payé. »)
- Texte : **On vous emmène dans l’app Abby : la déclaration de votre entreprise vous y attend.**
- Action : **Continuer dans l’app** → application, sur la déclaration guidée de l'entreprise.

---

## 7. Ce qui n'est pas défini

À signaler plutôt qu'à inventer :
1. Inscription via Google : saute-t-elle la vérification de l'e-mail ? Pré-remplit-elle Nom et Prénom ?
2. Identifiants incorrects à la connexion : message.
3. Nouveau mot de passe : règles au-delà de 8 caractères, messages d'erreur, lien expiré.
4. Code de vérification : durée de validité, nombre d'essais.
5. Téléphone : validation par pays.
6. Recherche d'entreprise : source, délai, nombre de résultats, détection « déjà sur Abby ».
7. Offre Business : activation de l'essai, page d'arrivée dans l'application.
8. Paiement : prestataire, erreurs, code promo invalide.
9. Reprise : si l'utilisateur quitte l'onboarding et revient, reprend-il où il en était ?
10. Liens à fournir : CGU, FAQ de création, support.
11. États de chargement, accessibilité, événements de tracking.
