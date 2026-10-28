import {
  Bell,
  FileText,
  Flag,
  Landmark,
  Receipt,
  type LucideIcon,
} from "lucide-react";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import type { Element } from "../_lib/compta";

// Icône de la source d'un élément de la boîte : la même dans la liste, le détail et l'accueil.
export const ICONES_SOURCE: Record<Element["source"], LucideIcon> = {
  Facturation: FileText,
  Comptes: Landmark,
  Déclarations: Receipt,
  "Compte pro": Bell,
  "Premiers pas": Flag,
};

export function IconeSource({
  source,
  urgent = false,
}: {
  source: Element["source"];
  urgent?: boolean;
}) {
  const Icone = ICONES_SOURCE[source];
  return (
    <DecorativeIcon
      icon={<Icone />}
      tone={urgent ? "highlight" : "neutral"}
      size="sm"
    />
  );
}
