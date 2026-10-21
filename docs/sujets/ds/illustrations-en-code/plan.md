# Illustrations en code : plan et pilote (21/10)

Constat de la QA du 21/10 : le panneau d'illustration restait beige clair en sombre (rôle `illustration` fixe), ce qui obligeait à contourner le bouton retour posé dessus (`onIllustration`) et tranchait avec le reste du thème. Décision de Romain : les illustrations deviennent des composants en code dont les couleurs suivent le thème.

Ce document couvre l'étape 1 : inventaire, système proposé, pilote, coût de la migration. La migration complète n'est pas faite.

## 1. Inventaire

| Famille | Où | Format | Couleurs | Ce qui change d'un coloris à l'autre |
|---|---|---|---|---|
| Picto | `public/illustrations/picto/` | 11 dessins × 4 coloris = 44 SVG, cadre 161 × 161, uniquement des `<path>` remplis (aucun `stroke`, `g`, masque ni dégradé) | noir (trait), blanc (blancs des yeux, reflets), une couleur d'aplat : cyan `#1EB9FF` (cyan-400), rose `#FF98F7` (bubblegum-200), crème `#EFF0E4` (beige-100), fluo `#D1FF00` (fluo-500) ; `arrow` et `message` ont en plus un accent fluo fixe | seule la couleur d'aplat ; les tracés sont les mêmes (écarts de coordonnées < 0,001 px, bruit d'export) |
| Mascotte | `public/illustrations/mascotte/` | 10 expressions × 2 coloris = 20 SVG, cadre 262 × 161, mêmes règles que les pictos | noir, blanc, aplat crème ou rose | seule la couleur d'aplat |
| Composants | `src/components/ui/picto.tsx`, `mascotte.tsx` | `<img>` vers le fichier `{nom}-{coloris}.svg` ; props `name`/`expression`, `color`, `size` (échelle sm à hero), `alt` | | |
| Collages du proto onboarding | `src/app/(protos)/revamp/onboarding/_illustrations/` (lecture seule) | 4 WebP exportés du Figma (fond transparent), mis à l'échelle par `CadreIllustration` | texte marine, cartes blanches, photos incrustés dans l'image | sans objet ; le proto pose son panneau en primitive `beige-100` en dur, il n'est donc pas touché par ce pilote |
| Rôles | `src/styles/tokens.css` | `illustration` (beige-100) et `illustration-foreground` (marine-800), identiques en clair et en sombre avant ce pilote | | |
| Panneau | `src/components/ui/templates/template-layout.tsx` (web, Auth et Step), `auth-template.tsx` (app) | `bg-illustration text-illustration-foreground` ; sur app, le bouton retour recevait l'astuce `onIllustration` (couleurs claires reposées en sombre) | | |

Anatomie d'un dessin (capture `captures/0-roles-des-traces.png`) : un halo extérieur de la couleur d'aplat (le liseré qui détache le dessin de son fond), un contour noir, l'aplat, les blancs, puis les détails noirs (yeux, bouche). Le halo est parfois un tracé à part (folder), parfois fusionné avec l'aplat (bell, Mascotte).

## 2. Système proposé

Un dessin = une entrée de données (`viewBox` et liste de tracés `{ d, role }`), rendue par un composant SVG unique, sur le modèle déjà en place pour le logo (`logo-art.ts`). Chaque tracé lit un rôle de couleur au lieu d'une couleur en dur.

| Rôle | Tracés | Clair | Sombre (proposé) |
|---|---|---|---|
| `illustration` (panneau) | | beige-100 | **beige-900** (comme `canvas`) |
| `illustration-foreground` | texte posé sur le panneau | marine-800 | **grey-100** (14,6:1) |
| `illustration-line` | contour noir | black | black |
| `illustration-detail` | yeux, bouche | black | black |
| `illustration-light` | blancs | white | white |
| `illustration-cyan` | aplat + halo, coloris cyan | cyan-400 | cyan-400 |
| `illustration-rose` | aplat + halo, coloris rose | bubblegum-200 | bubblegum-200 |
| `illustration-creme` | aplat + halo, coloris crème | beige-100 | beige-100 |
| `illustration-fluo` | aplat + halo, coloris fluo ; accent fixe d'arrow et message | fluo-500 | fluo-500 |

Le coloris choisi par la prop `color` remplit une variable locale `--illustration-fill` que lisent les tracés `fill`. Le trait n'est pas en `currentColor` : il doit rester noir sur un aplat clair (le crème), sinon il disparaît (direction 3 ci-dessous).

Recommandation pour le sombre : **direction 1, « Autocollant »**. Les dessins gardent leurs couleurs ; c'est le halo de couleur qui détache le trait noir du fond sombre (contraste trait noir sur beige-900 : 1,2:1, mais aplat cyan sur beige-900 : 7,6:1, crème : 14,7:1). Les rôles permettent quand même d'ajuster plus tard (direction 2) en changeant cinq lignes dans `.dark`, sans toucher aux dessins.

Ce qui est fait dans ce lot :
- les rôles `illustration-*` du tableau, valeurs claires (et sombres identiques) ;
- le panneau suit le thème : `illustration` passe en beige-900 et `illustration-foreground` en grey-100 dans `.dark` ;
- le bouton retour d'Auth (app) perd `onIllustration` : un IconButton outline ordinaire (captures 4 et 5) ;
- docs Couleurs (rôles et contraste) et Auth (ligne Thème) mises à jour.

## 3. Pilote

`folder`, `bell` et la Mascotte `content` reconstruits en code : `src/components/ui/illustration-art.ts` (données, générées par `convert.mjs`) et `src/components/ui/illustration.tsx` (composant). Page temporaire : `/fondations/illustrations-pilote` (dans la nav, sous Illustrations).

Fidélité, mesurée pixel à pixel à 96 px de haut (original `<img>` contre version code) :
- pictos : **0 pixel d'écart**, en clair comme en sombre ;
- Mascotte : 0,4 % des pixels (bord du dessin, anticrénelage) : la largeur est arrondie à 157 px au lieu de 156,2. Même arrondi que l'actuel composant `Mascotte`.

Captures :
- `captures/1-pilote-clair.png` : clair, fond de page et panneau, original puis code ;
- `captures/2-pilote-sombre-panneaux.png` : sombre, fond de page, ancien panneau clair, panneau beige-900, panneau night-700 ;
- `captures/3-sombre-directions.png` : les trois directions du dessin en sombre ;
- `captures/4-auth-retour-avant.png` et `5-auth-retour-apres.png` : écran Auth app, clair et sombre ;
- `captures/6-collages-onboarding.png` : les 4 collages du proto sur le panneau clair et sombre.

## 4. Coût de la migration

- **Dessins** : 21 (11 pictos, 10 expressions) au lieu de 64 fichiers. Les 21 sources (coloris cyan pour les pictos, rose pour la Mascotte) passent le script de conversion sans erreur.
- **Méthode** : script (`convert.mjs`) pour les tracés et les rôles évidents (aplat, blanc, fluo, noir) ; à la main, seulement le partage du noir entre `line` et `detail` (yeux, bouche), repéré sur un rendu coloré tracé par tracé. Environ 5 min par dessin.
- **Composants** : `Picto` et `Mascotte` gardent leur API (`name`/`expression`, `color`, `size`, `alt`) et rendent `Illustration` au lieu d'un `<img>`. Les protos et les docs qui les utilisent ne changent pas. Une page (`molecules/card`) pointe un fichier de Mascotte en direct : à reprendre.
- **Variantes de couleur** : la prop `color` reste (cyan, rose, crème, fluo pour Picto ; crème, rose pour Mascotte), elle choisit le rôle d'aplat. Les 64 fichiers SVG sont supprimés une fois la migration vérifiée.
- **Vérification** : le script de comparaison pixel du pilote, sur les 64 combinaisons, en clair et en sombre.
- **Estimation** : une demi-journée à une journée.
- **Risques** :
  - traits fins : aucun `stroke` dans les fichiers, tous les traits sont des formes remplies : pas d'épaisseur qui varie avec la taille ;
  - aplats superposés : sur bell et la Mascotte, halo et aplat sont un seul tracé. Ils prennent forcément la même couleur ; les séparer demanderait de redessiner ;
  - petits tracés parasites dans la Mascotte (content : 3 tracés noirs quasi invisibles), conservés tels quels ;
  - poids : environ 180 Ko de tracés pour les 21 dessins. Rendus dans un composant serveur, ils ne partent que dans le HTML ; importés dans un composant client, ils entrent dans le bundle : prévoir un module par dessin si un écran client en a besoin ;
  - collages WebP de l'onboarding : texte marine incrusté, illisible sur le panneau sombre (capture 6). Ils ne passent pas en code avec ce système (ce sont des maquettes, pas des dessins vectoriels). Le proto n'est pas touché aujourd'hui (il pose `beige-100` en dur).

## Décisions de Romain (21/10)

1. **Dessin en sombre : Autocollant.** Les aplats gardent leurs valeurs claires en sombre (`captures/3-sombre-directions.png`).
2. **Panneau en sombre : beige-900**, comme canvas (`captures/2-pilote-sombre-panneaux.png`). Appliqué dans `2e1a7da`.
3. **Bouton retour : la version après**, IconButton outline ordinaire, sans `onIllustration` (`captures/5-auth-retour-apres.png`). Appliqué dans `2e1a7da`.
4. **Collages de l'onboarding : oui**, à reconstruire en composants (texte réel, cartes en Card, notes en Badge) quand ils passeront au panneau du DS (`captures/6-collages-onboarding.png`). Hors de ce lot : le proto n'est pas modifié.

Point d'audit DS : `illustration` et `canvas` ont désormais les mêmes valeurs dans les deux thèmes. Garder deux rôles (sens différent) ou fusionner.

## 5. Migration faite (21/10)

- **Données** : `src/components/ui/picto-art.ts` (11 pictos, 56 Ko) et `mascotte-art.ts` (10 expressions, 112 Ko), générés par `build.mjs` (qui appelle `convert.mjs`) depuis les SVG du coloris cyan (pictos) et rose (Mascotte). Le script vérifie que les 64 fichiers ont les mêmes tracés et les mêmes rôles que leur source : aucun écart.
- **Partage line / detail** : detail = yeux et bouche ; contours, pattes, ondes de signal, Z du sommeil, cases du calendrier restent en line. Indices dans `build.mjs`.
- **Composants** : `Illustration` (socle, prend `art`) ; `Picto` et `Mascotte` gardent leur API (`name` ou `expression`, `color`, `size`, `alt`) et rendent un `<svg>` au lieu d'un `<img>`. La page `molecules/card` utilise `Mascotte`. La page pilote est retirée ; la page Illustrations gagne les règles « Couleurs liées » et « Thème ».
- **Vérification au pixel** : 64 combinaisons × clair et sombre = 128 comparaisons à 96 px, original `<img>` contre composant. 88 identiques ; les autres sous 0,22 % des pixels (20 px au pire, calendar fluo et crème), de l'anticrénelage dû aux écarts de coordonnées (< 0,001) entre les fichiers de coloris.
- **Fichiers** : les 64 SVG de `public/illustrations/` sont supprimés, et `/illustrations` sort de l'exclusion du proxy.
- **Captures** : `captures/7-migration-avant-{clair,sombre}.png` et `8-migration-apres-{clair,sombre}.png`.
- **Poids** : les tracés partent dans le bundle quand un composant client importe Picto (picto-art) ou Mascotte (mascotte-art) ; dans un composant serveur, seulement dans le HTML.
