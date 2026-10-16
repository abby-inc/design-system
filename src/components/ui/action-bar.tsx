import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type ActionBarProps = ComponentProps<"div"> & {
  /**
   * app : boutons pleine largeur empilés, l'action principale en premier ; collée en bas de l'écran.
   * web : boutons côte à côte alignés à droite, l'action principale en dernier (à droite).
   */
  platform?: "app" | "web";
  /** App seulement : collée en bas pendant que le contenu défile derrière (défaut : true). */
  sticky?: boolean;
};

/** Les actions d'un écran, dans l'ordre d'importance. Un seul bouton Primary par barre. */
export function ActionBar({ platform = "web", sticky = true, className, ...props }: ActionBarProps) {
  return (
    <div
      className={cn(
        "flex gap-3",
        platform === "app"
          ? [
              // Au-dessus de la zone sûre (barre d'accueil du téléphone).
              "flex-col bg-background p-4 pb-[max(--spacing(4),env(safe-area-inset-bottom))] [&>*]:w-full",
              sticky && "sticky bottom-0 z-sticky",
            ]
          : "flex-wrap items-center justify-end",
        className,
      )}
      {...props}
    />
  );
}
