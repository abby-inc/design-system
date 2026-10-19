import type { ComponentProps, ReactNode } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { cn, frTypo } from "@/lib/utils";

type CheckboxOptionProps = Omit<ComponentProps<typeof Checkbox>, "children"> & {
  /** Libellé à la forme affirmative (« Recevoir les actualités »). */
  children: ReactNode;
  /** inline : largeur au contenu (défaut) ; block : toute la largeur. */
  layout?: "inline" | "block";
  /** medium : label-md (défaut) ; normal : body-sm. */
  weight?: "medium" | "normal";
};

/** Option de choix multiple : case à cocher + libellé cliquable. Seule pour un consentement, ou dans un Field. */
export function CheckboxOption({
  children,
  layout = "inline",
  weight = "medium",
  className,
  ...props
}: CheckboxOptionProps) {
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
      {/* L'opacité est portée par la ligne entière, pas deux fois par la case. */}
      <Checkbox className="has-disabled:opacity-100" {...props} />
      <span>{children}</span>
    </label>
  );
}
