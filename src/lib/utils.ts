import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// tailwind-merge doit connaître nos tailles de texte pour ne pas les confondre avec des couleurs.
const twMerge = extendTailwindMerge({
  extend: {
    theme: { text: ["sm", "base", "lg", "xl", "2xl"] },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
