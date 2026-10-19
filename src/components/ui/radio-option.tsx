import type { ComponentProps, ReactNode } from "react";
import { Radio } from "@/components/ui/radio";
import { cn, frTypo } from "@/lib/utils";

type RadioOptionProps = Omit<ComponentProps<typeof Radio>, "children"> & {
  /** Libellé de l'option (« Mensuel », « Annuel »). */
  children: ReactNode;
  /** inline : largeur au contenu (défaut) ; block : toute la largeur. */
  layout?: "inline" | "block";
  /** medium : label-md (défaut) ; normal : body-sm. */
  weight?: "medium" | "normal";
};

/** Option de choix unique : bouton radio + libellé cliquable, dans un RadioGroup. */
export function RadioOption({ children, layout = "inline", weight = "medium", className, ...props }: RadioOptionProps) {
  // Typographie française (frTypo) sur les textes passés en props.
  children = frTypo(children);
  return (
    <label
      className={cn(
        "min-h-6 cursor-pointer items-center gap-2 text-foreground has-disabled:cursor-not-allowed has-disabled:opacity-disabled",
        layout === "block" ? "flex w-full" : "inline-flex",
        weight === "medium" ? "text-label-md" : "text-body-sm",
        className,
      )}
    >
      {/* L'opacité est portée par la ligne entière, pas deux fois par le bouton. */}
      <Radio className="has-disabled:opacity-100" {...props} />
      <span>{children}</span>
    </label>
  );
}
