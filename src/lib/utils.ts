import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// tailwind-merge doit connaître nos tailles de texte pour ne pas les confondre avec des couleurs.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        "display-xl", "display-lg",
        "heading-lg", "heading-md", "heading-sm",
        "label-xl", "label-lg", "label-md", "label-sm",
        "body-lg", "body-md", "body-sm", "body-xs",
        "brand-xl", "brand-lg", "brand-md",
      ],
      "font-weight": ["regular", "semibold", "bold"],
    },
    // Tokens nommés (page Autres tokens) : z-modal, opacity-disabled, duration-fast…
    classGroups: {
      z: [{ z: ["sticky", "header", "overlay", "modal", "popover", "toast"] }],
      opacity: [{ opacity: ["disabled"] }],
      duration: [{ duration: ["fast", "normal", "slow"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Typographie française (décision du 19/10) : espace insécable dans « … » et avant « : », espace fine
 * insécable avant « ; ? ! ». Ainsi « oublié ? » ou « Délai : » ne se coupent jamais en fin de ligne.
 * Trait d'union insécable (U+2011) dans « e-mail », « E-mail », « e-mails » (décision du 20/10) : jamais
 * « e- / mail » dans un titre étroit. Une adresse ou une URL (« e-mail@… », « /e-mail ») reste intacte.
 * Ne touche que le texte brut (chaîne ou tableau de chaînes) : un élément React passe tel quel.
 */
export function frTypo<T>(node: T): T {
  if (typeof node === "string") {
    return node
      .replace(/« +/g, "« ")
      .replace(/ +»/g, " »")
      .replace(/ +:/g, " :")
      .replace(/ +([;?!])/g, " $1")
      .replace(/(?<![\p{L}./])(e)-(mails?)(?![\p{L}@])/giu, "$1‑$2") as T;
  }
  if (Array.isArray(node)) return node.map((child) => frTypo(child)) as T;
  return node;
}
