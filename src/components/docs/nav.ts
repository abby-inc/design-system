// Plan de la doc, rangé comme le Figma : Fondations, puis Atomes → Molécules → Organismes → Templates → Métier.
// La sidebar et l'accueil lisent cette liste ; un groupe vide n'est pas affiché.
// Ajouter un composant = une ligne dans son groupe, et sa page dans src/app/(docs)/<groupe>/<nom>/.

export type NavItem = { href: string; label: string; text: string };
export type NavGroup = { title: string; description: string; items: NavItem[] };

export const NAV: NavGroup[] = [
  {
    title: "Fondations",
    description: "Les valeurs de base : couleurs, texte, espaces, icônes, ombres, assets.",
    items: [
      { href: "/fondations/couleurs", label: "Couleurs", text: "Palettes Abby et rôles sémantiques, en clair et en sombre." },
      { href: "/fondations/typographie", label: "Typographie", text: "Averta CY et Playfair Display, un style par rôle." },
      { href: "/fondations/espacements", label: "Espacements et rayons", text: "Échelle de 4 px, 9 rayons, bordures de 1 px." },
      { href: "/fondations/icones", label: "Icônes", text: "Icônes lucide-react et leurs tailles." },
      { href: "/fondations/ombres", label: "Ombres", text: "7 ombres de 2xs à 2xl, et l'anneau de focus." },
      { href: "/fondations/assets", label: "Assets", text: "Logos, drapeaux, moyens de paiement, réseaux, stores." },
      { href: "/fondations/illustrations", label: "Illustrations", text: "11 pictos, la mascotte Abby en 10 expressions, 4 collages." },
      { href: "/fondations/autres-tokens", label: "Autres tokens", text: "Mouvement, z-index, points de rupture, opacité." },
    ],
  },
  {
    title: "Atomes",
    description: "Les plus petits composants, utilisables seuls.",
    items: [
      { href: "/atomes/badge", label: "Badge", text: "Statut, catégorie ou mise en avant : solid, soft, outline." },
      { href: "/atomes/button", label: "Button", text: "5 variantes, 2 tones, 4 tailles, avec icône ou chargement." },
      { href: "/atomes/icon-button", label: "Icon Button", text: "Bouton carré à icône seule : fermer, options, retour." },
      { href: "/atomes/social-button", label: "Social Button", text: "Connexion par Google, Apple… avec le logo du fournisseur." },
      { href: "/atomes/carousel-dots", label: "Carousel Dots", text: "Où l'on est dans un carrousel court de 3 écrans." },
      { href: "/atomes/story-progress", label: "Story Progress", text: "Barres d'un carrousel façon stories, qui avance seul." },
      { href: "/atomes/choice-chip", label: "Choice Chip", text: "Pastille de choix : une réponse courte parmi beaucoup, qui passe à la ligne." },
      { href: "/atomes/checkbox", label: "Checkbox", text: "Case à cocher, avec ou sans libellé, et état indéterminé." },
      { href: "/atomes/decorative-icon", label: "Decorative Icon", text: "Icône sur pastille de couleur, qui illustre sans se cliquer." },
      { href: "/atomes/hint", label: "Hint", text: "Aide ou erreur sous un champ, avec son icône." },
      { href: "/atomes/input", label: "Input", text: "Champ d'une ligne, avec icône ou texte fixe avant et après." },
      { href: "/atomes/label", label: "Label", text: "Nom d'un champ ou d'une option, avec obligatoire et aide." },
      { href: "/atomes/radio", label: "Radio", text: "Un seul choix parmi 2 à 5 options, en groupe avec libellés." },
      { href: "/atomes/select", label: "Select & Combobox", text: "Liste déroulante, avec recherche ou choix multiple en tags." },
      { href: "/atomes/separator", label: "Separator", text: "Filet qui sépare deux groupes, avec ou sans « OU »." },
      { href: "/atomes/slider", label: "Slider", text: "Curseur pour une valeur approximative ou une plage." },
      { href: "/atomes/spinner", label: "Spinner", text: "Chargement en cours, sans durée connue." },
      { href: "/atomes/textarea", label: "Textarea", text: "Champ de saisie sur plusieurs lignes." },
    ],
  },
  {
    title: "Molécules",
    description: "Des atomes assemblés : Field, Card, Alert…",
    items: [
      { href: "/molecules/accordion", label: "Accordion", text: "Un libellé qui ouvre un contenu secondaire." },
      { href: "/molecules/action-bar", label: "Action Bar", text: "Les boutons d'un écran, rangés par importance." },
      { href: "/molecules/alert", label: "Alert", text: "Message dans la page : information, succès, attention, erreur." },
      { href: "/molecules/card", label: "Card", text: "Surface qui regroupe un titre, un contenu, des actions." },
      { href: "/molecules/empty", label: "Empty", text: "État vide : ce qui manque, et comment le remplir." },
      { href: "/molecules/field", label: "Field", text: "Un champ complet : libellé, contrôle, aide ou erreur." },
      { href: "/molecules/form", label: "Form", text: "Pile de champs à 24 px, et Form Row pour deux champs côte à côte." },
      { href: "/molecules/input-otp", label: "Input OTP", text: "Code à 6 chiffres reçu par SMS ou e-mail, vérifié sans bouton." },
      { href: "/molecules/input-phone", label: "Input Phone", text: "Indicatif pays et numéro, formaté par paires pendant la saisie." },
      { href: "/molecules/item", label: "Item", text: "Ligne de liste : pour aller quelque part, ou pour choisir." },
      { href: "/molecules/navigation-header", label: "Navigation Header", text: "En-tête de page : titre, retour, actions." },
      { href: "/molecules/page-header", label: "Page Header", text: "Titre et phrase d'un écran de parcours." },
      { href: "/molecules/plan-card", label: "Plan Card", text: "Formule tarifaire à comparer : nom, prix, inclus, bouton." },
      { href: "/molecules/process-step", label: "Process Step", text: "Étape d'un dossier suivi : faite, en cours ou à venir." },
      { href: "/molecules/testimonial", label: "Testimonial", text: "Témoignage de client sur photo, pour rassurer." },
    ],
  },
  {
    title: "Organismes",
    description: "Des blocs complets : Dialog, Sheet, Auth Form…",
    items: [
      { href: "/organismes/auth-form", label: "Auth Form", text: "Le corps des écrans d'inscription, de connexion et de mot de passe oublié." },
      { href: "/organismes/dialog", label: "Dialog", text: "Dialogue modal desktop : une décision courte qui bloque la page." },
      { href: "/organismes/dropdown-menu", label: "Dropdown Menu", text: "Menu d'actions ancré sous un bouton, sur desktop." },
      { href: "/organismes/modal-stack", label: "Modal Stack", text: "Modale presque plein écran du mobile, empilable." },
      { href: "/organismes/payment-form", label: "Payment Form", text: "Le panneau de paiement du Paywall : prix, code promo, Google Pay, PayPal ou carte." },
      { href: "/organismes/sheet", label: "Sheet", text: "Panneau par le bas sur mobile, à droite sur desktop." },
    ],
  },
  {
    title: "Templates",
    description: "Des écrans types : Auth, Step, Offer, Paywall, Success.",
    items: [
      { href: "/templates/auth", label: "Auth", text: "Inscription et connexion : logo, titre centré, Auth Form, illustration." },
      { href: "/templates/step", label: "Step", text: "Étape de parcours : titre à gauche, contenu, Précédent et Continuer." },
      { href: "/templates/offer", label: "Offer", text: "Offre de fin de parcours : titre de marque, trois blocs, deux actions." },
      { href: "/templates/success", label: "Success", text: "Réussite : visuel, titre centré, une action pour continuer." },
    ],
  },
  { title: "Métier", description: "Les composants propres à Abby.", items: [] },
];
