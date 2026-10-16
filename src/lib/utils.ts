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
