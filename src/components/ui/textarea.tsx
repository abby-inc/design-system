import type { ComponentProps } from "react";
import { focusField, focusFieldDestructive } from "@/components/ui/focus";
import { cn } from "@/lib/utils";

type TextareaProps = ComponentProps<"textarea"> & {
  /** Valeur refusée : bordure rouge et halo rouge. */
  invalid?: boolean;
  /** Poignée en bas à droite pour agrandir vers le bas (défaut : true). */
  resizable?: boolean;
};

/** Champ de saisie sur plusieurs lignes. Une seule taille (md), comme Input ; hauteur de départ : 3 lignes. */
export function Textarea({ invalid = false, resizable = true, className, ...props }: TextareaProps) {
  return (
    <textarea
      aria-invalid={invalid || undefined}
      className={cn(
        "block min-h-21 w-full min-w-0 rounded-2xl bg-background px-4 py-3 text-body-sm text-foreground transition-[box-shadow] duration-fast",
        "inset-ring inset-ring-input placeholder:text-muted-foreground hover:inset-ring-input-hover",
        focusField,
        "disabled:pointer-events-none disabled:opacity-disabled",
        resizable ? "resize-y" : "resize-none",
        invalid && ["inset-ring-destructive hover:inset-ring-destructive-hover", focusFieldDestructive],
        className,
      )}
      {...props}
    />
  );
}
