// Catégories de transactions, reprises du produit actuel : deux familles, Professionnelles et Personnelles,
// chacune en groupes puis sous-catégories. Une transaction est « perso » quand sa catégorie est personnelle :
// pas d'autre concept. Les groupes Revenus et Abonnements sont repris tels quels des captures du produit ;
// le contenu des autres groupes est approché (à recaler sur le plan comptable d'Abby).

export type CategoryFamily = "pro" | "perso";

export type CategoryGroup = {
  id: string;
  label: string;
  icon: string; // nom d'icône lucide, résolu par l'interface
  items: string[];
};

export const CATEGORY_TREE: Record<CategoryFamily, CategoryGroup[]> = {
  pro: [
    {
      id: "revenus",
      label: "Revenus",
      icon: "piggy-bank",
      items: [
        "Vente de marchandises (BIC)",
        "Vente de produits fabriqués (BIC)",
        "Prestations de services artisanales ou commerciales (BIC)",
        "Prestations de services (BNC)",
        "Apport personnel",
        "Autre gain divers",
        "Vente d’une immobilisation",
        "Emprunt",
        "Caution reçue",
        "Subvention d’exploitation",
        "Recettes de produits financiers",
      ],
    },
    {
      id: "rh",
      label: "Ressources Humaines",
      icon: "smile",
      items: ["Salaires", "Charges sociales", "Rémunération du dirigeant", "Formation"],
    },
    {
      id: "fonctionnement",
      label: "Fonctionnement",
      icon: "arrow-left-right",
      items: [
        "Achats de marchandises",
        "Fournitures et petit équipement",
        "Abonnements logiciels",
        "Matériel informatique",
        "Publicité et marketing",
        "Honoraires",
        "Frais bancaires",
        "Autres frais",
      ],
    },
    {
      id: "deplacements",
      label: "Déplacements",
      icon: "plane-takeoff",
      items: ["Transports et déplacements", "Carburant", "Péages et parking", "Hébergement", "Repas hors domicile"],
    },
    {
      id: "frais-fixes",
      label: "Frais fixes",
      icon: "receipt",
      items: ["Loyer et charges", "Assurances", "Téléphone et internet", "Énergie"],
    },
    {
      id: "cotisations",
      label: "Cotisations et taxes",
      icon: "landmark",
      items: ["Cotisations URSSAF", "CFE", "TVA reversée", "Autres impôts et taxes"],
    },
  ],
  perso: [
    { id: "abonnements", label: "Abonnements", icon: "tag", items: ["Téléphonie mobile", "Câble / Satellite", "Autres abonnements", "Internet", "Téléphonie fixe"] },
    { id: "shopping", label: "Achats et shopping", icon: "store", items: ["Vêtements", "High-tech", "Cadeaux", "Autres achats"] },
    { id: "alimentation", label: "Alimentation et restaurant", icon: "utensils", items: ["Courses", "Restaurant", "Café, bar"] },
    { id: "auto", label: "Auto et transports", icon: "bike", items: ["Carburant perso", "Transports en commun", "Entretien véhicule"] },
    { id: "banques", label: "Banques", icon: "wallet", items: ["Frais bancaires perso", "Épargne"] },
    { id: "divers", label: "Divers", icon: "shapes", items: ["Dons", "Autres dépenses perso"] },
    { id: "soins", label: "Esthétiques et soins", icon: "heart-pulse", items: ["Pharmacie", "Médecin", "Coiffeur, esthétique"] },
    { id: "impots", label: "Taxes et impôts", icon: "credit-card", items: ["Impôt sur le revenu", "Taxe foncière"] },
    { id: "logement", label: "Logement", icon: "house", items: ["Loyer perso", "Électricité, gaz", "Assurance habitation"] },
    { id: "loisirs", label: "Loisirs & sorties", icon: "clapperboard", items: ["Sorties", "Voyages / Vacances", "Sport"] },
    { id: "retraits", label: "Retrait chèque & virement", icon: "banknote", items: ["Retrait d’espèces", "Virement perso"] },
  ],
};

export const FAMILY_LABEL: Record<CategoryFamily, string> = { pro: "Professionnelles", perso: "Personnelles" };

/** Où se range une catégorie : sa famille et son groupe. */
export function findCategory(name?: string) {
  if (!name) return undefined;
  for (const family of ["pro", "perso"] as CategoryFamily[]) {
    const group = CATEGORY_TREE[family].find((g) => g.items.includes(name));
    if (group) return { family, group };
  }
  return undefined;
}

export const isPersoCategory = (name?: string) => findCategory(name)?.family === "perso";

/** Mouvements pro qui ne sont ni une recette ni une charge : hors des livres. */
export const OUT_OF_BOOKS = ["Apport personnel", "Emprunt", "Caution reçue"];

/** Catégorie posée par Abby sur une facture payée. */
export const SALES_CATEGORY = "Prestations de services (BNC)";
