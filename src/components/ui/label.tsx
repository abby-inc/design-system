import type { ComponentProps } from "react";
import { CircleHelp } from "lucide-react";
import { focusRing } from "@/components/ui/focus";
import { cn, frTypo } from "@/lib/utils";

type LabelProps = ComponentProps<"label"> & {
  /** semibold : libellé d'un champ (défaut, label-md). regular : libellé d'une option, case ou radio (body-sm). */
  weight?: "semibold" | "regular";
  /** Champ en erreur : libellé en destructive. */
  invalid?: boolean;
  /** Astérisque « obligatoire ». Mettre aussi required sur le champ. */
  required?: boolean;
  /** Texte d'aide, ouvert par l'icône (?) à droite. */
  help?: string;
};

/**
 * Libellé d'un champ ou d'un contrôle. Relié par htmlFor à l'id du champ : cliquer le libellé place le curseur dans
 * le champ.
 */
export function Label({
  weight = "semibold",
  invalid = false,
  required = false,
  help,
  className,
  children,
  ...props
}: LabelProps) {
  return (
    <span className="inline-flex max-w-full items-center gap-1">
      <label
        className={cn(
          "min-w-0 break-words",
          weight === "semibold" ? "text-label-md" : "text-body-sm",
          invalid ? "text-destructive" : "text-foreground",
          className,
        )}
        {...props}
      >
        {frTypo(children)}
        {required && <span aria-hidden> *</span>}
      </label>
      {help && <HelpButton help={help} />}
    </span>
  );
}

/** Icône (?) qui ouvre un texte d'aide, à droite d'un libellé. Partagée par Label et Field (nom de groupe). */
export function HelpButton({ help }: { help: string }) {
  return (
    // En attendant le composant Tooltip : bulle native du navigateur, et le texte est lu au clavier.
    <button
      type="button"
      title={help}
      aria-label={help}
      className={cn("inline-flex shrink-0 rounded-full text-muted-foreground hover:text-foreground", focusRing)}
    >
      <CircleHelp aria-hidden className="icon-xs" />
    </button>
  );
}
