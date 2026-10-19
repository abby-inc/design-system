import type { ComponentProps } from "react";
import { CircleAlert, Info } from "lucide-react";
import { cn, frTypo } from "@/lib/utils";

type HintProps = ComponentProps<"p"> & {
  /** Erreur : icône circle-alert et texte destructive. Sinon aide : icône info et texte muted-foreground. */
  invalid?: boolean;
};

/**
 * Message sous un champ : aide avant la saisie, ou erreur qui dit comment corriger.
 * Relier au champ : <input aria-describedby={id} /> + <Hint id={id}>. Annoncé quand il change (aria-live).
 */
export function Hint({ invalid = false, className, children, ...props }: HintProps) {
  const Icon = invalid ? CircleAlert : Info;
  return (
    <p
      aria-live="polite"
      className={cn(
        "flex items-start gap-1.5 text-body-sm",
        invalid ? "text-destructive" : "text-muted-foreground",
        className,
      )}
      {...props}
    >
      <Icon aria-hidden className="mt-px icon-sm shrink-0" />
      <span>{frTypo(children)}</span>
    </p>
  );
}
