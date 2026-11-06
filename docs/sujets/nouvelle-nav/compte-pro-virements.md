# Compte pro — section Virements (web desktop)

Spécification fonctionnelle extraite pour le prototype. Périmètre : **webapp desktop uniquement** (les tickets mobiles D-11873 à D-11884, D-12013, D-12014 sont ignorés, sauf mention).

Sources :
- Linear, projet « Compte pro » (P-D-57), jalon **Wires**. Tickets produit web : D-11846, D-11847, D-11848, D-11849, D-11850, D-11851, D-11852, D-11853, D-11854, D-11855, D-11857. Tickets techniques web lus pour les textes et règles : T-5852, T-5867, T-5871, T-5872, T-5873, T-5874. Spec API : T-4923 (ex D-14397). Commentaires « Précisions techniques (Webapp) » du 26/10, « Mise à jour API » / « Correction API » du 29/10 et « Décisions — spec tech webapp » du 06/11.
- Figma `25cD4iXFqob0y6RFF8Y2WJ` (« 🏦 Compte pro »), sections 2650:118751, 2650:118973, 2650:119186, 2650:119265, 2650:119434, 2650:119719, 2650:119789, 2650:118883, 2650:119356, 2650:119908.

Règle de lecture : quand Linear (commentaires datés) et Figma divergent, les deux sont notés ; la section finale « Flou et contradictions » liste les arbitrages à faire.

---

## 0. Vue d'ensemble

### Carte des écrans

| # | Écran / composant | Type | Accès |
|---|---|---|---|
| 1 | Page **Virements** (en-tête + 3 onglets) | Page dans le layout app (sidebar) | Sidebar > Compte pro > **Virements** |
| 1a | Onglet **Historique** | Sous-route `/banking/transfers/history` (défaut) | Onglet ; `/banking/transfers` redirige ici |
| 1b | Onglet **À venir** | Sous-route `/banking/transfers/upcoming` | Onglet |
| 1c | Onglet **Bénéficiaires** | Sous-route `/banking/transfers/beneficiaries` | Onglet |
| 2 | Panneau **Détail du virement** (historique) | Panneau latéral droit (sheet), sans route | Clic sur une ligne de l'Historique |
| 3 | Panneau **Détail du virement** (programmé) | Panneau latéral droit | Clic sur une ligne « Programmé » de À venir |
| 4 | Panneau **Détail du virement** (récurrent) | Panneau latéral droit | Clic sur une ligne « Récurrent » de À venir |
| 5 | Modale **Annuler ce virement programmé ?** | AlertDialog centrée | CTA « Annuler » du panneau 3 |
| 6 | Modale **Annuler ce virement récurrent ?** | AlertDialog centrée | CTA « Annuler » du panneau 4 |
| 7 | Tunnel **Nouveau virement** | Plein écran (dialog fullscreen, sans sidebar), « Retour » + croix | CTA « Effectuer un virement » (en-tête, état vide Historique, état vide À venir) ; action « Faire un virement » d'un bénéficiaire (entre directement à l'étape Détails) |
| 7a | Étape **Quel type de virement ?** | Étape du tunnel | 1re étape |
| 7b | Écran **Bientôt disponible** (international / groupé) | Étape du tunnel | Clic sur Virement international ou groupé |
| 7c | Étape **À qui envoyez-vous de l'argent ?** — liste | Étape du tunnel | Virement SEPA, si au moins un bénéficiaire |
| 7d | Étape **À qui envoyez-vous de l'argent ?** — formulaire | Étape du tunnel | Virement SEPA sans bénéficiaire, ou « Ajouter un nouveau bénéficiaire » |
| 7e | Étape **Détails du virement** | Étape du tunnel | Après choix / saisie du bénéficiaire |
| 8 | Tunnel **Créer un bénéficiaire** | Plein écran | CTA « Nouveau bénéficiaire » (état vide ou au-dessus du tableau Bénéficiaires) |
| 9 | Consentement Swan (SCA) | Redirection externe vers `consentUrl`, puis retour sur Abby | « Confirmer le virement » (7e) ; « Continuer » (8) |

Sources : D-11846, D-11847, D-11848, D-11851, D-11852, D-11853, D-11854, D-11857, T-5852, T-5873.

### Conditions d'affichage (D-11846, T-5852, T-4923)
- Page derrière le feature flag `PRO_ACCOUNT_WIRES_MANAGEMENT`. Flag OFF : la page actuelle de renvoi vers Swan (carte « ouvrir Swan ») reste affichée, sans onglet. Flag en cours de chargement : skeleton de page.
- Garde : compte pro Swan **vérifié** requis, sinon redirection vers `/`.
- Droit de plan `BANKING_PRO_ACCOUNT` (pas de droit dédié) : sans lui, toutes les routes virements renvoient 403 `wire.plan_not_eligible`. Avec le droit, ajout de bénéficiaires et virements possibles **même en plan free** (D-11846, commentaire du 26/10).
- Les virements faits dans le web banking Swan remontent aussi dans les listes (aucun champ n'en distingue l'origine).

### Conventions transverses
- **Dates** : timestamps Unix en secondes côté API ; toujours affichées et saisies en **fuseau Europe/Paris**, quel que soit l'appareil (y compris outre-mer). Mention « (heure de Paris) » dans les panneaux de détail, « Heure de Paris » sous les champs heure du tunnel. Tableaux : format `JJ/MM/AAAA`. Panneaux : `JJ/MM/AAAA à HH:MM (heure de Paris)` (D-11848, D-11849, D-11850, T-4923).
- **Montants** : en euros, format `1 200,00 €` (espace fine des milliers, virgule décimale). Saisie dans le tunnel sans symbole, avec un badge `€ EUR` à gauche.
- **IBAN** : affiché formaté par groupes de 4 (`FR76 1741 8000 0100 0118 9338 377`). Un ordre récurrent jamais exécuté n'a qu'un IBAN masqué renvoyé par Swan (`FR76…******434`), affiché tel quel (D-11850, D-11851).
- **Lignes de tableau cliquables** comme ailleurs dans Abby (D-11851, D-11852).
- **Toasts** : sombres, en haut à droite ; icône verte cochée pour un succès, triangle orange pour une erreur.

---

## 1. Page Virements

### 1.1 En-tête (commun aux 3 onglets)
- Icône banque (landmark) + titre **« Virements »**.
- CTA principal à droite : **« Effectuer un virement »** (bouton primary bleu), **toujours visible** quel que soit l'onglet (D-11846, T-5852).
- Onglets : **« Historique »**, **« À venir »**, **« Bénéficiaires »** (soulignement bleu sous l'onglet actif). L'onglet actif suit l'URL ; arrivée directe sur une sous-route possible ; le bouton Précédent du navigateur revient à l'onglet précédent (T-5852).
- Sidebar : entrée « Virements » active sous « Compte pro » (sous-items : Transactions, Virements, Cartes, RIB).

### 1.2 États communs à chaque onglet (T-5852, D-11846)
- **Chargement** : skeleton qui reprend la forme du tableau rempli de l'onglet (mêmes colonnes).
- **Erreur** : même état d'erreur que les pages Cartes et RIB (composant `BankDetailsErrorState`, bouton de rechargement de la page).
- **Vide** : état vide propre à l'onglet (illustration + titre + description + CTA), affiché tant que l'onglet n'a aucune donnée.
- **Rempli** : tableau.

### 1.3 Onglet Historique

**État vide** (Figma 2650:118753, T-5852)
- Illustration : carte « Virement », « Vous avez envoyé », « 1 250,00 € », « Marie Dupont », « FR76 •••• 1842 ».
- Titre : **« Faites votre premier virement »**
- Description : **« Payez un fournisseur, réglez une facture ou transférez de l'argent vers un autre compte, directement depuis votre compte pro. »**
- CTA : **« Effectuer un virement »** (primary) → ouvre le tunnel (§ 4).

**Tableau** (D-11847, T-5874, Figma 2650:129430)

| Colonne | Contenu |
|---|---|
| Bénéficiaire | Nom du bénéficiaire **au moment du virement** (`creditor.name`, pas le nom actuel après renommage) |
| Libellé | Libellé saisi ; si vide : **« Aucun libellé »** en gris |
| Statut | Badge de statut (voir ci-dessous) |
| Date d'exécution | `JJ/MM/AAAA` |
| Montant | Aligné à droite, `1 200,00 €` |

- Contenu : virements **sortants** SEPA (normal et instantané, y compris les exécutions issues d'un programmé ou d'un récurrent) ayant atteint **En cours, Envoyé ou Rejeté** (D-11848). Les frais et paiements carte n'y figurent pas (T-4923).
- Tri : **date d'exécution décroissante** (plus récent en haut), fait par l'API. Un virement qui vient d'être fait apparaît en tête.
- Pagination : **infinite scroll** (page suivante chargée en bas de liste ; barre de chargement ; en cas d'échec, lignes conservées + toast générique) (T-5874).
- Clic sur une ligne → panneau **Détail du virement** (§ 2.1).

**Statuts affichés** (D-11847, D-11848, T-5874, Figma) — toujours ceux renvoyés par Swan, jamais calculés par Abby :

| Libellé | Statut API | Couleur / icône |
|---|---|---|
| **En cours** | `PENDING` (Swan `Pending`) | Ambre/bleu, icône de chargement (cercle ouvert) — T-5874 dit « ambre », le Figma montre l'icône en bleu |
| **Envoyé** | `BOOKED` (Swan `Booked`) | Vert, cercle coché |
| **Rejeté** | `REJECTED` (Swan `Rejected`) | Rouge, cercle barré (croix) |

Enum API complet figé le 29/10 : `UPCOMING`, `PENDING`, `BOOKED`, `REJECTED`, `CANCELED` (un ordre permanent `Enabled` donne `UPCOMING`). `UPCOMING` vit dans À venir ; `CANCELED` n'est affiché nulle part dans ce jalon.

### 1.4 Onglet À venir

**État vide** (Figma 2650:118795, T-5852)
- Illustration : frise « Virement 1 / Envoyé », « Virement 2 / Envoyé », « Virement 3 / Prochain virement » (visuel conservé tel quel, décision du 26/10).
- Titre : **« Aucun virement à venir »**
- Description : **« Programmez un paiement à une date ultérieure ou qui se répète automatiquement : loyer, abonnement, etc. »**
- CTA : **« Effectuer un virement »** (primary) → tunnel.

**Tableau** (D-11849, D-11850, Figma 2650:130900, 2650:119719)

| Colonne (libellé Figma) | Contenu |
|---|---|
| Bénéficiaire | Nom |
| Libellé | Libellé (« Aucun libellé » en gris si vide, par cohérence — non dessiné ici) |
| **Envoi** (spec : « type d'envoi ») | Badge **« Programmé »** (icône calendrier) ou **« Récurrent »** (icône flèche circulaire) — badges neutres (bordure grise, texte foncé) |
| Prochaine exécution | `JJ/MM/AAAA` : date choisie pour un programmé ; prochaine occurrence calculée par Swan pour un récurrent |
| Montant | `1 250,00 €` |

- Contenu : transactions Swan `Upcoming` (programmés) + ordres permanents `Enabled` (récurrents, jamais `ConsentPending`) (D-11846, T-4923).
- Badge Récurrent = occurrence rattachée à un Standing Order ; badge Programmé = transaction `Upcoming` avec `requestedExecutionAt` (D-11850).
- Tri API : **échéance la plus proche d'abord** (puis `id`) (D-11846, commentaire du 29/10).
- Une ligne par récurrent (sa prochaine exécution), une ligne par programmé.
- Clic → panneau Programmé (§ 2.2) ou Récurrent (§ 2.3).

### 1.5 Onglet Bénéficiaires

**État vide** (Figma 2650:118836, T-5852)
- Illustration : carte « MD / Marie Dupont / FR76 •••• 1842 / Effectuer un virement ».
- Titre : **« Aucun bénéficiaire enregistré »**
- Description : **« Enregistrez l'IBAN de vos fournisseurs, prestataires ou de votre compte personnel pour payer en quelques secondes, sans le ressaisir. »**
- CTA : **« + Nouveau bénéficiaire »** en **secondary** sur web (le CTA « Effectuer un virement » de l'en-tête reste visible) → tunnel Créer un bénéficiaire (§ 5).

**Tableau** (D-11854, D-11857, Figma 2650:119910)
- Bouton **« + Nouveau bénéficiaire »** (secondary) au-dessus du tableau, aligné à droite.

| Colonne | Contenu |
|---|---|
| Nom | Avatar carré à initiales (fond bleu nuit, texte blanc) + nom |
| IBAN | IBAN complet formaté |
| Actions | Lien **« Faire un virement »** (texte bleu) |

- Tri : par nom, puis `id` (API, miroir Abby).
- « Faire un virement » → tunnel ouvert **directement sur l'étape Détails du virement**, bénéficiaire prérempli (nom + IBAN), montant vide ; les étapes Type et Bénéficiaire sont sautées (D-11857).
- Pas de panneau de détail d'un bénéficiaire sur web dans ce jalon (le détail bénéficiaire existe seulement côté mobile, D-11883 ; route API hors spec, reportée dans D-14454). Renommer / supprimer un bénéficiaire : hors périmètre (T-4923).

---

## 2. Panneaux latéraux de détail

Structure commune (Figma 2650:119434, 2650:119719, 2650:119789) : panneau à droite (≈384 px) avec voile sur la page ; titre **« Détail du virement »** ; bouton croix pour fermer et revenir au tableau.

- **Cartouche d'introduction** (carte centrée) : badge (statut ou type) / montant en grand (`1 250,00 €`) / nom du bénéficiaire en gris.
- **Liste de métadonnées** (libellé gris au-dessus, valeur foncée en dessous).
- Le montant est volontairement affiché deux fois (cartouche + métadonnées) (D-11848, D-11851, D-11852).
- **Chargement** : skeleton calé sur la mise en page du panneau.
- **Erreur de chargement** : on ferme le panneau et on affiche un toast « Une erreur est survenue, veuillez réessayer » (Linear) — le Figma écrit « Une erreur est survenue, veuillez recommencer » (4062:87773).

### 2.1 Détail d'un virement de l'historique (D-11848)
- Cartouche : badge de statut (**En cours / Envoyé / Rejeté**), montant, bénéficiaire.
- Si **Rejeté** : bandeau d'alerte rouge (fond rose, bordure rouge, icône « i ») sous la cartouche. Texte Figma : **« Ce virement n'a pas pu être exécuté. Votre compte n'a pas été débité. Contactez le support si vous avez besoin d'aide. »** Le message est construit par Abby à partir du code `rejectionReason` (voir § 6.4 pour les messages par famille).
- Métadonnées, dans l'ordre :
  1. **Bénéficiaire**
  2. **IBAN**
  3. **Montant**
  4. **Libellé** (seulement s'il a été renseigné)
  5. **Type d'envoi** : `Normal`, `Instantané`, issu d'un virement programmé, issu d'un virement récurrent (libellés exacts des deux derniers non dessinés, Figma ne montre que « Normal » et « Instantané »)
  6. **Date d'exécution** : `02/10/2026 à 09:00 (heure de Paris)`
- Pas de pied de panneau / pas d'action.

### 2.2 Détail d'un virement programmé (D-11852)
- Cartouche : badge **« Programmé »** (icône calendrier), montant, bénéficiaire.
- Métadonnées : **Bénéficiaire**, **IBAN**, **Montant**, **Libellé**, **Type d'envoi** = `Programmé`, **Prochaine exécution** = `JJ/MM/AAAA à HH:MM (heure de Paris)`.
- Pied de panneau : bouton **« Annuler »** (rouge, destructif) → modale § 2.4.

### 2.3 Détail d'un virement récurrent (D-11851)
- Cartouche : badge **« Récurrent »**, montant, bénéficiaire.
- Métadonnées : **Bénéficiaire**, **IBAN** (éventuellement masqué), **Montant**, **Libellé**, **Type d'envoi** = `Récurrent`, **Date de début** (`firstExecutionDate`), **Date de fin** (seulement si définie), **Prochaine exécution**.
- Pied de panneau : bouton **« Annuler »** (rouge) → modale § 2.5.

### 2.4 Modale « Annuler ce virement programmé ? » (D-11852, Figma 2650:119754)
- Icône alerte rouge (« ! » dans un cercle).
- Titre : **« Annuler ce virement programmé ? »**
- Texte : **« Le virement prévu le {JJ/MM/AAAA} ne sera pas envoyé. Aucun montant ne sera débité. »**
- Boutons : **« Conserver »** (secondary, ferme la modale) · **« Confirmer l'annulation »** (rouge).
- Succès : la ligne disparaît du tableau À venir, panneau fermé, toast de succès.
- Échec : toast d'erreur, l'utilisateur reste sur le détail.
- Annulation sans SCA, sans consentement Swan. Possible tant que la transaction est `Upcoming` ; une fois `Pending`, elle passe dans l'historique et n'est plus annulable.

### 2.5 Modale « Annuler ce virement récurrent ? » (D-11851, Figma 2650:119830)
- Titre : **« Annuler ce virement récurrent ? »**
- Texte Figma : **« Plus aucun virement ne partira vers ce bénéficiaire. Les virements déjà envoyés ne sont pas affectés, et vous ne pourrez pas réactiver ce récurrent : il sera archivé. »**
- Boutons : **« Conserver »** · **« Confirmer l'annulation »** (rouge).
- Annulation **définitive** (Standing Order → `Canceled`, jamais réactivable ; il faut en recréer un). Les virements déjà exécutés ne sont pas touchés. Sans SCA. Réservé aux membres ayant le droit `canInitiatePayments`.
- Succès : la ligne disparaît d'À venir + toast. Échec : toast, reste sur le détail.

### 2.6 Toasts d'annulation

| Cas | Linear (acté 26/10) | Figma |
|---|---|---|
| Programmé annulé | « Le virement programmé a été annulé » (D-11852) | « Le virement a été annulé » |
| Échec programmé | « Le virement programmé n'a pu être annulé, veuillez recommencer » | « Le virement n'a pas pu être annulé, veuillez recommencer » |
| Récurrent annulé | « Le virement récurrent a été annulé » (D-11851) | « Le virement a été annulé » |
| Échec récurrent | « Le virement récurrent n'a pu être annulé, veuillez recommencer » | « Le virement n'a pas pu être annulé, veuillez recommencer » |

---

## 3. Règles métier des types d'envoi

| Type | Libellé UI | Aide affichée sous les boutons | Mode Swan | Contrôle du solde | Arrive dans |
|---|---|---|---|---|---|
| Instantané (défaut) | **Instantané** | « Le bénéficiaire reçoit l'argent en quelques secondes » | `InstantWithoutFallback` (pas de repli : un échec = rejet, assumé) | Oui | Historique |
| Normal | **Normal** | « Peut prendre de 2 à 3 jours ouvrés. » | `Regular` | Oui | Historique |
| Programmé | **Programmé** | (champs date + heure) | `Regular` | Non (Swan rejette à l'exécution si fonds insuffisants) | À venir |
| Récurrent | **Récurrent** | (fréquence + dates) | `Regular` (pas de choix de mode exposé) | Non (rejet à chaque exécution) | À venir |

Sources : D-11847, D-11849, D-11850, T-4923, commentaires du 26 et 29/10.

**Instantané / Normal** (D-11847, T-5871, T-4923)
- Instantané sélectionné par défaut.
- Plafond instantané : **jusqu'à 100 000,00 € inclus**. Dès 100 000,01 € saisi, le bouton Instantané est **désactivé (grisé)** et le type bascule automatiquement sur **Normal**. API : 400 `wire.instant_amount_above_limit`.
- **Montant > solde disponible** interdit pour Instantané et Normal. Figma (« À valider ») : la ligne « Solde disponible » devient rouge **« Solde insuffisant : {solde} € disponibles »**, le montant passe en rouge, **« Confirmer le virement » désactivé**. T-5871 : contrôle au clic sur « Confirmer le virement », erreur sur le champ montant. API : 400 `wire.amount_above_balance`.
- Solde non chargé ou en erreur : ligne « Solde disponible » masquée, « Confirmer le virement » désactivé ; échec de lecture → toast générique (décision du 06/11).
- Virement vers **son propre compte pro** refusé (IBAN comparé après normalisation) : 400 `wire.beneficiary_is_own_account`. Message UI non défini.
- Libellé : facultatif, **140 caractères max**. Pas de champ « référence ».
- Double clic sur « Confirmer » : un seul virement créé (anti double clic + `idempotencyKey`).

**Programmé** (D-11849, commentaires des 26 et 29/10)
- Champs : **Date de l'envoi** (sélecteur de date) et **Heure de l'envoi** (heure, 24 h).
- Valeurs par défaut : date du jour ; heure : **heure du moment** (acté 26/10). Le corps du ticket dit « heure laissée vide (champ optionnel) » — remplacé par la décision.
- Saisie d'heure hors format 24 h → confirmation bloquée.
- Date min : aujourd'hui, à partir de l'heure actuelle. Date max : **aujourd'hui + 364 jours** (`wire.date_too_far`). Passé refusé (`wire.date_in_past`, tolérance 15 min côté API seulement).
- Annulable tant qu'il est `Upcoming` (§ 2.4).

**Récurrent** (D-11850, commentaires des 26 et 29/10)
- **Fréquence** : **« Chaque mois »** (défaut sur le Figma), **« Chaque semaine »**, **« Chaque jour »** (`MONTHLY`, `WEEKLY`, `DAILY`).
- **Date de début** + **Heure de début** (24 h), défaut : aujourd'hui / heure du moment. Max début : **+365 jours**.
- Lien **« + Ajouter une date de fin »** → affiche **Date de fin** + **Heure de fin** ; lien devient **« − Retirer la date de fin »** (revient à une récurrence sans fin).
- Fin facultative, **≥ début** (fin = début autorisée : une seule exécution), dans le futur, **≤ 10 ans** (`wire.end_date_too_far`, `wire.end_date_before_start_date`, `wire.end_date_in_past`).
- Le Standing Order est créé en `ConsentPending` puis `Enabled` après consentement.

---

## 4. Parcours « Nouveau virement » (tunnel plein écran)

Shell commun (Figma 2650:128713…) : fond clair, sans sidebar ; en haut à gauche **« ← Retour »**, en haut à droite **bouton croix** (rond). Contenu centré (≈600 px). « Retour » revient à l'étape précédente (depuis la 1re étape : ferme le tunnel) ; la croix ferme tout et réinitialise ; on revient toujours **à l'endroit d'où on est parti**. Pendant l'envoi : « Retour » et croix verrouillés (D-11847, T-5871, T-5873).

Points d'entrée : « Effectuer un virement » de l'en-tête, des états vides Historique et À venir → étape 1 ; « Faire un virement » (Bénéficiaires) → étape 3 directement (D-11857).

### Étape 1 — « Quel type de virement ? » (D-11847, D-11853, Figma 2650:128713)
Trois cartes cliquables (icône carrée à gauche, chevron à droite) :

| Carte | Titre | Sous-titre | Action |
|---|---|---|---|
| 1 | **Virement SEPA** (icône ⇄) | « Transférez de l'argent en euros » | → étape 2 |
| 2 | **Virement international** (icône globe) | « Envoyez de l'argent à l'international » | → écran Bientôt disponible |
| 3 | **Virement groupé** (icône documents) | « Plusieurs virement en une seule fois » (sic) | → écran Bientôt disponible |

**Collecte d'intérêt international / groupé** (D-11853, Figma 2650:118883)
- Tant que jamais cliquée : option normale, sans indication.
- Au **premier clic** : l'intérêt est enregistré (flag de dismiss par compte, persistant entre sessions : `PRO_ACCOUNT_INTERNATIONAL_WIRES`, `PRO_ACCOUNT_GROUPED_WIRES`). Décision du 26/10 : on affiche l'**écran « Bientôt disponible »** (à la place du toaster du ticket).
- Écran Bientôt disponible (Figma 4049:112880) : badge cadenas **« Bientôt disponible »** ; illustration ; titre **« Virement international bientôt disponible »** / **« Virement groupé bientôt disponible »** ; texte **« Envoyer de l'argent à l'international n'est pas encore disponible. Restez branché. »** / **« Envoyer des virements groupés n'est pas encore disponible. Restez branché. »** ; CTA **« Effectuer un Virement SEPA »** (relance le parcours SEPA).
- Variante toaster aussi dessinée (Figma 2702:123959) : toast **« Les virements internationaux seront bientôt disponibles sur Abby »** / **« Les virements groupés seront bientôt disponible sur Abby »** (sic).
- Ensuite, à chaque visite : option **grisée**, avec une pastille cadenas **« Bientôt disponible »** à côté du titre, non recliquable. Les deux grisées → seul le Virement SEPA reste actionnable (Figma 2650:118962).
- Aucun appel Swan.

### Étape 2 — « À qui envoyez-vous de l'argent ? » (D-11847, Figma 2650:128815 / 2650:119042)

**2a. Liste** (si l'utilisateur a au moins un bénéficiaire enregistré)
- Champ de recherche : placeholder **« Rechercher un nom... »** (recherche par nom côté API, debounce 300 ms). Une recherche sans résultat garde l'écran liste.
- Carte **« Ajouter un nouveau bénéficiaire »** (chevron) → 2b.
- Liste triée **alphabétiquement**, **regroupée par lettre** (en-têtes de section « B », « R », « T »…). Chaque élément : avatar carré à initiales, **nom**, **IBAN formaté**, chevron. Clic → étape 3.
- Note : le ticket dit « tri par ordre alphabétique du prénom » ; l'API trie par nom complet tel que saisi.

**2b. Formulaire** (directement si aucun bénéficiaire, ou via « Ajouter un nouveau bénéficiaire »)
- Titre identique : « À qui envoyez-vous de l'argent ? »
- **Nom du bénéficiaire** (texte, obligatoire)
- **IBAN** (texte, obligatoire)
- Ligne à interrupteur **« Enregistrer ce bénéficiaire »** / sous-titre **« Pour le retrouver lors de vos prochains virements »** — **activé par défaut**.
- Bouton **« Continuer »** (primary, aligné à droite) → étape 3.
- Erreurs de validation (D-11854) :
  - Nom vide : **« Ce champ est requis »**
  - Nom > 70 caractères ou caractère interdit (autorisés : lettres Unicode, chiffres, espaces, tirets, apostrophes, virgules, points) : **« Ce nom n'est pas valide »**
  - IBAN vide ou mal formé : **« L'IBAN n'est pas valide. Vérifiez qu'il ne manque aucun caractère, inversé ou mal saisi. »**
- **Pas de VoP dans le tunnel de virement** (décision du 06/11 + correction API 29/10) : un virement ponctuel vers nom + IBAN part sans vérification Abby ; Swan peut refaire la VoP sur son écran de consentement, sans bloquer. (Contradiction avec D-11855 qui dit « s'applique à tous les formulaires… y compris dans un parcours de virement » — voir fin.)
- IBAN déjà enregistré : l'API renvoie 409 `beneficiary.duplicate` avec l'id existant ; le front renvoie automatiquement le virement avec ce bénéficiaire, **sans action de l'utilisateur** (un seul renvoi ; un 2e échec → toast générique) (T-5871).

### Étape 3 — « Détails du virement » (D-11847, D-11849, D-11850, Figma 2650:119060…)
De haut en bas :
1. **Récapitulatif bénéficiaire** (carte grisée, non éditable) : nom + IBAN formaté.
2. **Bloc montant** :
   - Ligne grise **« Solde disponible : {solde} € »** (ex. « Solde disponible : 1 250,00 € ») ; en cas de dépassement : **« Solde insuffisant : {solde} € disponibles »** en rouge.
   - Badge **« € EUR »** à gauche, montant saisi en très grand à droite (placeholder **« 0,00 »** gris).
   - **Libellé (facultatif)** : champ texte, placeholder **« ex : loyer bureau »** (décision 26/10 ; le Figma montre encore « Votre motif ici »).
3. **Bloc « Type d'envoi »** : 4 boutons segmentés **Instantané · Normal · Programmé · Récurrent** (sélectionné = fond bleu clair, bordure et texte bleus ; désactivé = texte gris).
   - Instantané : aide « Le bénéficiaire reçoit l'argent en quelques secondes »
   - Normal : aide « Peut prendre de 2 à 3 jours ouvrés. »
   - Programmé : champs **« Date de l'envoi »** (icône calendrier, ex. `19/10/2026`, chevron) et **« Heure de l'envoi »** (icône horloge, ex. `09:00`, chevron), mention **« Heure de Paris »** sous l'heure.
   - Récurrent : **« Fréquence »** (Chaque mois / Chaque semaine / Chaque jour) ; **« Date de début »** + **« Heure de début »** (+ « Heure de Paris ») ; lien **« + Ajouter une date de fin »** → **« Date de fin »** + **« Heure de fin »** + lien **« − Retirer la date de fin »**.
4. Bouton **« Confirmer le virement »** (primary, aligné à droite). Au clic : validations, puis bouton en chargement + désactivé, puis redirection vers le consentement Swan.

Règles : voir § 3 (défaut Instantané, plafond 100 000 €, solde, dates).

Depuis un bénéficiaire (D-11857) : même écran, bénéficiaire prérempli, montant vide, « Retour » ramène à la page Virements (onglet Bénéficiaires).

### Étape 4 — Consentement Swan (SCA) et retour (D-11847, T-5867, T-5872)
- « Confirmer le virement » → création côté API, réponse `{ consentId, consentUrl, expiresAt }` → redirection vers la page Swan de consentement (une seule SCA couvre le virement **et** l'enregistrement du bénéficiaire si l'interrupteur était activé).
- Retour sur Abby (page de callback commune avec les cartes) :

| Résultat | Destination | Retour visuel |
|---|---|---|
| Succès, Instantané / Normal | Onglet **Historique** ; le nouveau virement est en tête (statut renvoyé par Swan, souvent « En cours ») | Toast **« Le virement a été confirmé »** ; historique et liste des bénéficiaires rafraîchis |
| Succès, Programmé / Récurrent | Onglet **À venir** | Même toast « Le virement a été confirmé » (Figma 2650:119253, 2650:131892) |
| Refusé ou expiré | Si l'API renvoie le récapitulatif : tunnel rouvert sur **Détails du virement**, prérempli. Sinon : retour sur `/banking/transfers` | Toast **« Le virement n'a pas pu être confirmé, veuillez recommencer »** |
| Délai dépassé (TIMEOUT) | — | Texte non défini (**à valider**) |
| Statut inconnu | `/banking/transfers` (ou `/banking` si aucun statut) | Toast générique |

Sources : T-5867, T-5872, Figma 2693:41987.

---

## 5. Parcours « Créer un bénéficiaire » (depuis l'onglet Bénéficiaires)

Accès : « + Nouveau bénéficiaire » (état vide ou au-dessus du tableau) (D-11854). Plein écran, même shell (« ← Retour », croix).

### 5.1 Formulaire (D-11854, Figma 2650:119356)
- Titre : **« Créer un bénéficiaire »**
- **Nom du bénéficiaire** (obligatoire), **IBAN** (obligatoire).
- **Pas** d'interrupteur « Enregistrer ce bénéficiaire » (le but est justement d'enregistrer).
- Bouton **« Continuer »**.
- Mêmes messages de validation que § 4 étape 2b, plus :
  - IBAN déjà enregistré : **« Ce bénéficiaire existe déjà. Cet IBAN est déjà enregistré dans vos bénéficiaires. »** (409 `beneficiary.duplicate`, jamais contournable).
  - IBAN du compte pro de l'entreprise : refusé (400 `beneficiary.is_own_account`) — message non défini.
  - Cas limite `InvalidStructure` après validation locale : message générique « IBAN invalide, vérifiez la saisie » (commentaire du 27/10).
- L'IBAN est normalisé (sans espaces, majuscules) avant envoi.

### 5.2 Verification of Payee (VoP) (D-11855, Figma 2650:119378 / 2650:119397)
Au clic sur « Continuer » (nom et IBAN remplis), la vérification nom ↔ IBAN est lancée avant le consentement.

| Résultat Swan | Code API | Affichage | Action |
|---|---|---|---|
| `Match` | — | Rien | Passage direct au consentement |
| `CloseMatch` (quasi-correspondance) | 400 `beneficiary.name_mismatch` + `data.suggestion` | Bannière sous le champ Nom, **fond orange, texte noir**, icône triangle. Titre **« Le nom est légèrement différent »**. Texte : **« La banque indique ce titulaire : {nom suggéré}. Sans correction, un virement vers ce compte pourrait être impossible à récupérer »**. Bouton **« Utiliser "{nom suggéré}" »** | Le bouton remplace instantanément le nom par la suggestion |
| `NoMatch` | 400 `beneficiary.name_no_match` | Même bannière sans suggestion ni bouton. Figma : titre **« Le nom est légèrement différent »**, texte **« Sans correction, un virement vers ce compte pourrait être impossible à récupérer »** | — |
| `NotPossible` | 400 `beneficiary.verification_unavailable` | Même bannière que NoMatch | — |

- **Jamais bloquant** : avec une bannière affichée, l'utilisateur peut re-cliquer sur « Continuer » pour passer outre (l'appel repart avec `force`) ; `force` ne contourne jamais un doublon, un IBAN invalide ou un refus Swan. Cela impose juste une étape de plus.
- Le ticket parle d'un bouton « Corriger » ; le libellé acté et dessiné est « Utiliser "{nom}" ».
- Sandbox Swan : renvoie toujours `Match` (prévoir un mock).

### 5.3 Consentement et retour (D-11854)
- « Continuer » (après VoP) → consentement Swan obligatoire (SCA).
- Succès → retour sur l'onglet **Bénéficiaires**, désormais rempli avec le nouveau bénéficiaire, + toast de confirmation d'ajout (texte non dessiné, **à valider**).
- Le bénéficiaire n'apparaît qu'après un consentement réussi.

---

## 6. Données et messages de référence

### 6.1 Objet virement (WireDTO, T-4923)
`id`, `type` (`INSTANT | STANDARD | UPCOMING | RECURRENT`), `status` (`UPCOMING | PENDING | BOOKED | REJECTED | CANCELED`), `beneficiary { name, iban | null, maskedIban | null }`, `amount` (centimes), `currency` (EUR), `label | null`, `requestedExecutionAt`, `executionDate`, `frequency` (`DAILY | WEEKLY | MONTHLY`), `startDate`, `endDate`, `nextExecutionDate`, `rejectionReason` (code Swan brut).

Correspondance type → libellé « Type d'envoi » : `INSTANT` → Instantané ; `STANDARD` → Normal ; `UPCOMING` → Programmé ; `RECURRENT` → Récurrent.

### 6.2 Bénéficiaire (BeneficiaryDTO)
`id`, `name`, `iban`, `createdAt`.

### 6.3 Toasts et messages récapitulés

| Contexte | Texte | Source |
|---|---|---|
| Virement confirmé | Le virement a été confirmé | Figma, T-5867 |
| Consentement échoué | Le virement n'a pas pu être confirmé, veuillez recommencer | Figma 2693:41987, T-5867 |
| Erreur chargement d'un détail | Une erreur est survenue, veuillez réessayer (Linear) / veuillez recommencer (Figma) | D-11848, D-11851, D-11852 |
| Intérêt international (variante toast) | Les virements internationaux seront bientôt disponibles sur Abby | Figma 2702:123959 |
| Intérêt groupé (variante toast) | Les virements groupés seront bientôt disponible sur Abby | Figma 2702:123959 |
| Annulation | voir § 2.6 | |

### 6.4 Messages de rejet par famille (annexe T-4923, familles validées par le produit le 29/10)
Le bandeau du panneau Rejeté affiche un message selon le code `rejectionReason` ; tout code inconnu → famille 13.

| # | Famille | Codes Swan | Message |
|---|---|---|---|
| 1 | Solde | InsufficientFunds | Solde insuffisant pour ce virement. |
| 2 | Plafond par virement | TransactionAmountLimitExceeded | Ce montant dépasse le plafond autorisé par virement. |
| 3 | Plafond de période | PeriodAmountLimitExceeded, PeriodNbTransactionLimitExceeded | Vous avez atteint le plafond de virements sur la période. Réessayez plus tard. |
| 4 | Coordonnées | BeneficiaryMissingOrIncorrect, BeneficiaryMismatch, IbanInvalid, AccountUnknown | Les coordonnées du bénéficiaire sont incorrectes ou inconnues de sa banque. Vérifiez le nom et l'IBAN. |
| 5 | Compte bénéficiaire inutilisable | AccountClosed, AccountHolderDeceased, AccountSuspended, IbanSuspended | Le compte du bénéficiaire est clos ou bloqué, il ne peut pas recevoir ce virement. |
| 6 | Banque du bénéficiaire | BeneficiaryBankNotReachable, CreditorBankOffline, CreditorBankTimeout, CreditorBankTechnicalErrorOccurred | La banque du bénéficiaire ne répond pas ou n'accepte pas ce type de virement. Réessayez plus tard ou choisissez un virement standard. |
| 7 | Incident technique | SwanOffline, SwanTimeout, SwanTechnicalErrorOccurred, PartnerTechnicalErrorOccurred | Un incident technique a empêché le virement. Il n'a pas été effectué, réessayez plus tard. |
| 8 | Date | DateInvalid, DateMissing, InvalidTransferDate | La date d'exécution demandée n'est pas valide. |
| 9 | Montant | InvalidOrMissingAmount, AmountMismatch | Le montant du virement n'est pas valide. |
| 10 | Doublon | TransactionDuplicated | Un virement identique vient d'être envoyé. |
| 11 | Type non autorisé | TransactionOnAccountTypeNotAllowed, TransactionTypeNotAllowed | Ce type de virement n'est pas autorisé sur votre compte. |
| 12 | Droits | AccountMembershipRefused | Vous n'avez pas les droits nécessaires pour effectuer ce virement. |
| 13 | Refus / inconnu (défaut) | FraudSuspected, RegulatoryReason, BankRefused, SwanRefused, PartnerRefused, ReasonNotSpecifiedByBank, ReasonNotSpecifiedByDebtor | Le virement a été refusé. Contactez le support pour en savoir plus. |

### 6.5 Données de démo utilisées dans le Figma
Bénéficiaires : Benoit Cheyrou (FR10 1741 8000 0100 0118 9338 000), Romain SAGUIN (FR76 1741 8000 0100 0118 9338 377), Taye Taiwo (FR24 1741 8000 0100 0118 9338 888). Détails : Romain Saguin, FR30 1741 8000 0100 0118 1174 552, 1 250,00 €, libellés « Acompte », « Abonnement ». Solde : 1 250,00 € (ou 1 220 250,00 € pour l'exemple > 100 000 €).

---

## 7. Flou et contradictions

1. **Collecte d'intérêt international / groupé** : le ticket D-11853 décrit un toaster ; la décision du 26/10 le remplace par un écran « Bientôt disponible » avec CTA « Effectuer un Virement SEPA ». Le Figma contient les deux variantes. Le prototype devrait suivre l'écran Bientôt (décision la plus récente) ; à confirmer si le toast s'affiche aussi.
2. **Heure par défaut (programmé, récurrent)** : ticket « heure vide, champ optionnel » vs décision 26/10 « heure du moment par défaut ». Le Figma montre 09:00.
3. **Placeholder du libellé** : « ex : loyer bureau » (acté) vs « Votre motif ici » (Figma).
4. **VoP dans le tunnel de virement** : D-11855 dit que l'alerte s'applique aussi au formulaire du parcours de virement ; décisions du 29/10 et du 06/11 : pas de VoP au virement, seulement à la création d'un bénéficiaire depuis l'onglet Bénéficiaires. Et si l'interrupteur « Enregistrer ce bénéficiaire » est activé dans le tunnel, le bénéficiaire est créé sans VoP Abby.
5. **Bouton VoP** : « Corriger » (ticket) vs « Utiliser "{nom}" » (acté + Figma). Titre NoMatch dans le Figma = « Le nom est légèrement différent », peu adapté à une absence de correspondance (le ticket dit « le nom ne correspond pas au titulaire du compte »).
6. **Message de rejet** : le ticket D-11848 dit « message renvoyé par Swan, pas construit par Abby » ; corrigé le 29/10 : Abby traduit le code `rejectionReason` (13 familles). Le Figma n'affiche qu'un texte générique (« Ce virement n'a pas pu être exécuté… »). Lequel afficher : le générique, le message de famille, ou les deux ?
7. **Toasts d'annulation** : libellés Linear (« Le virement programmé/récurrent a été annulé », « …n'a pu être annulé… ») vs Figma (« Le virement a été annulé », « Le virement n'a pas pu être annulé, veuillez recommencer »).
8. **Erreur de chargement d'un détail** : « veuillez réessayer » (Linear) vs « veuillez recommencer » (Figma).
9. **Montant supérieur au solde** : maquette marquée « À valider » (texte rouge « Solde insuffisant : … € disponibles », bouton désactivé) ; T-5871 décrit plutôt un contrôle au clic avec erreur sur le champ ; le commentaire du 26/10 parle d'un contrôle au clic sur « Suivant » (bouton qui n'existe pas).
10. **Mode instantané** : le corps de D-11847 cite `InstantWithFallback` (repli automatique) ; obsolète, remplacé par `InstantWithoutFallback` (pas de repli, rejet assumé).
11. **Limite de date du programmé** : « un an » (ticket) vs **+364 jours** (API) ; début du récurrent **+365 jours**, fin **10 ans** (règles produit, Swan ne limite pas).
12. **Type d'envoi dans le détail historique** pour un virement issu d'un programmé ou d'un récurrent : libellés non dessinés (« Programmé » ? « Récurrent » ? « Issu d'un virement récurrent » ?). Le lien occurrence ↔ ordre permanent est encore à vérifier en sandbox (spike T-4933 / D-14452).
13. **Couleur du statut « En cours »** : ambre (T-5874) vs icône bleue (Figma).
14. **Colonne « Envoi »** (Figma) vs « type d'envoi » (tickets) dans À venir.
15. **Tri d'À venir** : API = échéance la plus proche d'abord ; un écran Figma (retour récurrent, 2650:131892) montre 19/10/2026 avant 16/08/2026.
16. **Tri des bénéficiaires dans le sélecteur** : « par prénom » (ticket) vs tri par nom complet (API). Figma : avatar « SD » pour « Romain SAGUIN » (initiales erronées dans la maquette).
17. **Toast d'ajout de bénéficiaire** et **toast d'attente (TIMEOUT)** du consentement : textes non définis.
18. **Messages d'erreur non dessinés** : virement ou bénéficiaire vers son propre compte pro (`wire.beneficiary_is_own_account`, `beneficiary.is_own_account`), dates hors bornes, plafond instantané renvoyé par l'API.
19. **Récapitulatif après consentement refusé/expiré** : faisabilité en cours d'étude (T-4932) ; par défaut, retour à la page Virements avec toast d'erreur.
20. **Doublon possible À venir / Transactions** : un virement programmé pourrait s'afficher à la fois dans À venir et dans la page Transactions (filtrage `isFuture` non vérifié).
21. **Détail d'un bénéficiaire** : existe sur mobile (D-11883) mais pas sur web ; D-11857 est intitulé « depuis les détails d'un bénéficiaire » alors que sur web l'action est dans la ligne du tableau.
22. **Typos Figma** à corriger ou garder : « Plusieurs virement en une seule fois », « Les virements groupés seront bientôt disponible sur Abby ». Exemples de libellés de démo inadaptés dans les maquettes (à ne pas reprendre).
23. **D-11854** n'a pas de maquette Figma propre : l'écran « Créer un bénéficiaire » vient des frames VoP (2650:119356) ; l'état « bénéficiaires remplis » vient de 2650:119910.
