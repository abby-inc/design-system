# À vérifier après la rectification du 2026-10-20

Proto : http://localhost:3000/revamp/onboarding. Dock en bas : vue Web, Web mobile, App (touche M), thème (touche D), replier (touche H).

## 1. Ce que tu dois aller voir

### Connexion web (nouveau, J3)
- [ ] `/connexion` : colonne centrée comme le Figma, Google, OU, e-mail, mot de passe avec l'œil, « Mot de passe oublié ? ».
- [ ] « Mot de passe oublié ? » puis « Envoyer le lien » : arrive sur « Vérifiez votre boîte mail » avec l'adresse saisie.
- [ ] « Renvoyer le lien » : alerte « Nouveau lien envoyé », bouton « Renvoyer dans 30 s ».
- [ ] `/nouveau-mot-de-passe` : moins de 8 caractères, l'aide passe en erreur.
- [ ] En vue App, les mêmes écrans s'ouvrent en version native.

### App native
- [ ] **Découverte** : ne défile plus toute seule. Flèches de chaque côté des points, balayage, le texte glisse avec les pictos.
- [ ] **Retour en haut** : ouvre directement `natif/telephone?vue=app`, touche le retour : arrive sur « Nom et prénom » (avant, il sortait du proto).
- [ ] **Accueil** : notes Google 4,9 et Trustpilot 4,5 (avant, 4,9 partout).
- [ ] **« Tout est prêt »** : après 3 s, un bouton « Continuer » apparaît (avant, l'écran partait seul). Joue le parcours B ou C : le texte ne dit plus « Votre entreprise est configurée ».
- [ ] **Formules** : « Tout de Start » et « Tout de Pro » ouvrent le comparatif.
- [ ] **« Entrez votre adresse e-mail »** (avant : « email »).

### Web et web mobile
- [ ] **Recherche** : avec 4 résultats, « Je ne trouve pas mon entreprise » et « Précédent » ne sont plus sous le dock.
- [ ] **Recherche** : en tapant, la liste reste affichée avec un petit spinner (avant, elle disparaissait à chaque lettre).
- [ ] **Recherche indisponible** (chercher « panne ») : nouveau bouton « Réessayer ».
- [ ] **Où en êtes-vous ?** et **Formules** : nouveau bouton « Précédent ».
- [ ] **Après « Continuer avec Google »** : Précédent sur « Faisons connaissance » revient à l'inscription, plus au code.
- [ ] **Code faux** : le code reste visible et sélectionné, tu retapes les 6 chiffres d'un coup.
- [ ] **Comparatif, web mobile** : en bas, un bouton « Choisir » par formule avec le prix mensuel.
- [ ] **Comparatif, web** : plus de badge « Le plus choisi » dans les en-têtes (les prix sont alignés), le fond rose marque Pro.
- [ ] **Paiement, web mobile** : s'ouvre en plein écran (Modal Stack), plus en fenêtre.
- [ ] **Paiement, thème sombre** : le logo Abby en haut à droite est lisible (blanc, sans la mascotte).
- [ ] **Code promo** : « abby20 » en minuscules marche aussi.

### Trois choix hors specs à valider
- [ ] Texte de « Tout est prêt » sans entreprise : « Votre compte est créé. Vous compléterez votre entreprise depuis l’app et pourrez créer votre première facture quand vous voulez. »
- [ ] Bouton « Réessayer » sur la recherche indisponible.
- [ ] Badge « Le plus choisi » retiré des en-têtes du comparatif web.

## 2. Ce que j'ai modifié et que tu ne peux pas voir

### Accessibilité (lecteur d'écran, clavier)
- Comparatif : chaque coche est lue « Start : inclus », « Pro : non inclus »… (avant : « Inclus » sans nom de formule).
- Découverte : annoncée comme un carrousel ; les flèches du clavier changent d'écran seulement quand le focus est sur les flèches ; cibles de 46 px.
- Notes de l'accueil app : lues « Google, 4,9 sur 5 », « Trustpilot, 4,5 sur 5 ».
- Recherche : une seule zone annoncée, toujours présente (« 4 résultats », « Aucun résultat », « Recherche en cours ») ; avant, les annonces étaient souvent ratées.
- Focus jamais perdu : après « Réessayer » (retour au champ), après « Renvoyer le code » (retour au code), après « Renvoyer le lien » (sur la confirmation).
- « Tout est prêt » : la fin de la synchronisation est annoncée.
- Repère `main` sur toutes les pages ; titres des formules en h2 (avant, saut de h1 à h3).

### Mouvement
- « Réduire les animations » du système : un fondu court de 150 ms reste, sans déplacement ; Billy ne flotte plus (avant : tout coupé net).
- Écrans dont le contenu montait deux fois (16 px cumulés) : une seule montée, les pièces apparaissent en fondu.
- Billy ne rejoue plus son entrée à chaque lettre tapée dans la recherche.

### Robustesse
- Recherche : toute erreur mène à « indisponible » (avant, chargement sans fin hors panne simulée) ; un champ vidé oublie les anciens résultats.
- Illustrations latérales chargées seulement quand le panneau est visible (au-dessus de 1024 px).

### Code
- Un seul champ mot de passe avec l'œil (`_components/champ-mot-de-passe.tsx`), utilisé sur les six champs.
- Retour de l'app décrit écran par écran (`retourApp`, `_lib/natif.ts`) ; le parcours retient si l'inscription vient de Google ou Apple.
- Code mort supprimé : variantes 1 à 3, étapes de progression ; étapes de la création partagées web et app.
- Valeurs en pixels remplacées par l'échelle (logo, paiement, carrousel de formules).
- Placeholder « à venir » de la connexion supprimé.

### Documents
- `contrat.md` : D3 réécrite (le Figma est la référence), décisions D6 à D16 ajoutées, mocks M1 et M9 corrigés, M12 à M16 ajoutés, CA2 à CA5 cochés, J3 noté.
- `audit-ds.md` : points 3, 10 (clos) et 11 mis à jour, points 22 à 27 ajoutés (Carousel, tailles Mascotte et Picto, logo sombre, retour du template Step, Input reveal, fondu en mouvement réduit). Décisions encore à prendre.
- `review.md` : rapport de review et section 7 de re-review (17/20, 30/40).
- Panneau Démo : cas de la connexion ajoutés, « Ce que le proto simule » complété (M2, M3, M11, M13 à M16).

## 3. Pas corrigé (relève du DS)
- Titre « adresse e-mail » coupé « e- / mail » dans les titres étroits (audit DS 9).
- Dans l'app, les Modal Stack (indicatif, comparatif, paiement) passent sous la barre d'état simulée.
