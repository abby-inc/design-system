# Transactions : refonte du bloc (6 nov. 2026)

Premier bloc fonctionnel repris en détail. Spec à jour : `SPEC.md` §8.3 et règles 8 à 13 du §9.

## Ce qu'on garde de l'existant et du compte pro

| Source | Ce qu'on reprend |
|---|---|
| D-4810 / D-4946 (Linear, compte pro) | Les transactions Swan ont le même rendu et les mêmes actions de compta que celles de Bridge. Sélecteur de compte en dropdown, avec solde et heure de mise à jour. |
| D-5626 | Section « À venir » en tête, icône horloge, sans action. Masquée s'il n'y en a pas. |
| D-13843 | Sous Pro : rien n'est bloqué côté banque, seule la compta passe en lecture seule. Encart « Comptabilité automatisée avec le plan Pro » sur une transaction jamais catégorisée, bandeau « Modifiable avec le plan Pro » sur une transaction déjà catégorisée. Justificatifs consultables, ni ajout ni retrait. |
| D-13429 (parité v1/v2, fonctionnement actuel) | Liste groupée par jour, compteur « à annoter », recherche par libellé et montant, filtres (justificatif, Pro / Perso), ventilation (somme égale au montant, message « Différence entre le montant de la transaction et la ventilation »), TVA, moyen de paiement, fournisseur, facture associée, transaction verrouillée, « Tout y est ». |
| Existant (plans) | Synchronisation bancaire en Pro, plusieurs banques en Business, règles de catégorisation en Business. |
| Contrat de Romain (`revamp/boite-documents-comptes`) | Bandeau « catégories proposées par Abby, à confirmer ». (Sa règle « jamais de total avec le compte manuel » est écartée : la vue agrégée additionne tout.) |

## Ce qui change

1. **Pas de navigateur de comptes tant qu'il ne sert à rien.** La colonne « Mes comptes » disparaît. Le nom du compte, dans le titre, ouvre un menu. Avec un seul compte, ce menu ne propose que « Ajouter un compte ».
2. **Compte actif.** Le compte manuel existe toujours, mais il reste invisible tant qu'il n'est pas activé ou qu'il n'a pas de transaction. Un freelance avec son compte pro voit un seul compte.
3. **Vue agrégée.** Dès deux comptes actifs, « Tous les comptes » devient la vue par défaut : toutes les transactions, le compte indiqué sur chaque ligne, la somme des soldes de tous les comptes.
4. **Toute la compta dans la vue Transactions** : catégorie (aussi directement dans le tableau), ventilation, TVA, client ou fournisseur, justificatif. Les catégories sont celles du produit actuel : familles Professionnelles et Personnelles, même sélecteur. Une opération est perso parce que sa catégorie est personnelle, pas par une case à part. On enchaîne avec « Confirmer et suivante » sans quitter la liste.
5. **Pas de bouton à côté du solde** : l'action principale est dans la barre du haut.
6. **Le compte manuel se renomme.**
7. **Suggestions tacites** : Abby remplit catégorie, TVA, ventilation, fournisseur et justificatif (facture encaissée) ; rien à confirmer. Tag « Suggérée » sur ce qu'elle a posé. L'invitation à vérifier passe par la Boîte de réception, pas par un bandeau dans la liste.
8. **Détail restructuré** : contexte en une ligne (sans cadre ni « transaction verrouillée »), puis seulement les champs actionnables, sans titre « Comptabilité ».
9. **Ordre du détail : justificatif → fournisseur → ventilation.** Le justificatif vient en premier parce qu'Abby le lit pour préremplir le reste (fournisseur, lignes, TVA). La ventilation vient en dernier parce que c'est elle qui grandit quand on ajoute des lignes ; les informations figées restent au-dessus. Un filet sépare chaque bloc, chaque ligne de ventilation est une carte.
10. **Suggestion au niveau du bloc** : un seul tag « Suggérée », avec sa source (libellé, justificatif, facture), sur le bloc entier ; plus de tag répété sur le sélecteur de catégorie.

Retiré le 6 nov. : les transactions similaires (rapprochement automatique, plus tard) et le filtre « Perso » et la case « Opération personnelle » : les catégories personnelles du produit actuel font ce travail.

## À tester dans le proto

- Scénario **Freelance** (Pro) : un seul compte, pas de sélecteur. Ouvrir une transaction à catégoriser, confirmer, enchaîner.
- Scénario **Multi-comptes** (Business) : vue agrégée, sélecteur, filtres, catégorie changée dans le tableau, ventilation (CB FNAC PARIS), renommer « Saisie manuelle ».
- Scénario **Freelance**, transaction **CB SUMUP *ETAL** (à catégoriser) : déposer un justificatif → Abby remplit « Primeur du Marché » et deux lignes (5,5 % et 20 %), tag « Suggérée d'après le justificatif ».
- Passer en **Start** (panneau de démo) : compta en lecture seule sur le compte pro.
- Passer en **Free**, puis « Ajouter un compte » : invitations au bon plan (Start pour le compte pro, Pro puis Business pour les banques).

## Questions ouvertes

- Faut-il afficher le sélecteur dès qu'il y a deux comptes, même si l'un est vide ?
- Les règles de catégorisation (Business) et le rapprochement automatique : à reprendre dans une prochaine itération.
- « Tout confirmer » sans revue : garde-fou à prévoir (montant élevé, catégorie peu sûre) ?
- TVA : la masquer pour une entreprise non assujettie (franchise en base), comme dans l'existant.
- Catégories : seuls les groupes Revenus et Abonnements sont repris à l'identique des captures ; les autres sous-catégories sont approchées, à recaler sur le plan comptable d'Abby. Pas encore de « Favoris » ni de « Personnaliser vos catégories ».
