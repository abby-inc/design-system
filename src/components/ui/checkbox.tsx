"use client";

import { useEffect, useRef, type ComponentProps } from "react";
import { Check, Minus } from "lucide-react";
import { focusPeer, focusPeerDestructive } from "@/components/ui/focus";
import { cn } from "@/lib/utils";

type CheckboxProps = Omit<ComponentProps<"input">, "type" | "size"> & {
  /** Case parente quand une partie seulement des sous-options est cochée : affiche un tiret. */
  indeterminate?: boolean;
  /** Case en erreur (ex. CGU non acceptées). */
  invalid?: boolean;
};

/**
 * Case à cocher 16 px : activer une option, ou en choisir plusieurs.
 * Une case native invisible de 24 px (zone de clic, Espace, libellé via <label>) pilote la case dessinée.
 */
export function Checkbox({ indeterminate = false, invalid = false, className, ref, ...props }: CheckboxProps) {
  const inner = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inner.current) inner.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <span className={cn("relative inline-flex size-4 shrink-0 has-disabled:opacity-disabled", className)}>
      <input
        ref={(node) => {
          inner.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        type="checkbox"
        aria-invalid={invalid || undefined}
        className="peer absolute -inset-1 z-10 cursor-pointer opacity-0 disabled:cursor-not-allowed"
        {...props}
      />
      <span
        aria-hidden
        className={cn(
          "pointer-events-none flex size-4 items-center justify-center rounded-xs border bg-background text-primary-foreground transition-colors",
          "border-muted-foreground peer-hover:border-primary",
          "peer-checked:border-primary peer-checked:bg-primary peer-checked:peer-hover:border-primary-hover peer-checked:peer-hover:bg-primary-hover",
          "peer-indeterminate:border-primary peer-indeterminate:bg-primary peer-indeterminate:peer-hover:border-primary-hover peer-indeterminate:peer-hover:bg-primary-hover",
          focusPeer,
          "peer-disabled:peer-hover:border-muted-foreground",
          invalid && [
            "border-destructive peer-hover:border-destructive-hover peer-checked:border-destructive peer-checked:peer-hover:border-destructive peer-indeterminate:border-destructive peer-indeterminate:peer-hover:border-destructive",
            focusPeerDestructive,
          ],
          "[&_svg]:hidden peer-checked:[&_.check]:block peer-indeterminate:[&_.check]:hidden peer-indeterminate:[&_.minus]:block",
        )}
      >
        <Check className="check size-3.5" />
        <Minus className="minus size-3.5" />
      </span>
    </span>
  );
}
