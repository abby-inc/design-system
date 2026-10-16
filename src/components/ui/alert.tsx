import type { ComponentProps, ReactNode } from "react";
import { CircleAlert, CircleCheck, Info, Star, TriangleAlert, X } from "lucide-react";
import { cva } from "class-variance-authority";
import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "info" | "success" | "warning" | "destructive" | "highlight";

const alertVariants = cva("flex gap-3 rounded-2xl p-4 inset-ring", {
  variants: {
    variant: { soft: "", outline: "bg-card inset-ring-border" },
    tone: {
      neutral: "",
      info: "bg-info-soft inset-ring-info text-info-soft-foreground",
      success: "bg-success-soft inset-ring-success text-success-soft-foreground",
      warning: "bg-warning-soft inset-ring-warning text-warning-soft-foreground",
      destructive: "bg-destructive-soft inset-ring-destructive text-destructive-soft-foreground",
      highlight: "bg-highlight-subtle inset-ring-highlight text-highlight-soft-foreground",
    },
    layout: { inline: "items-start", stacked: "flex-col" },
  },
  compoundVariants: [{ variant: "soft", tone: "neutral", className: "bg-muted inset-ring-border" }],
  defaultVariants: { variant: "soft", tone: "info", layout: "inline" },
});

// Icône par défaut de chaque tone ; icon={null} la retire.
const ICONS: Record<Tone, ReactNode> = {
  neutral: <Info />,
  info: <Info />,
  success: <CircleCheck />,
  warning: <TriangleAlert />,
  destructive: <CircleAlert />,
  highlight: <Star />,
};

type AlertProps = Omit<ComponentProps<"div">, "title"> & {
  /** outline : note neutre sur fond blanc (tone neutral seulement). */
  variant?: "soft" | "outline";
  tone?: Tone;
  /** stacked : bouton sous le texte, pour un texte long ou un écran étroit. */
  layout?: "inline" | "stacked";
  /** Ce qui se passe, en quelques mots. */
  title?: ReactNode;
  /** Quoi faire ensuite, en une ou deux phrases. */
  description?: ReactNode;
  /** Icône lucide-react ; par défaut celle de la tone, null pour aucune. */
  icon?: ReactNode | null;
  /** Action facultative : un <Button variant="outline" size="sm">. */
  action?: ReactNode;
  /** Affiche la croix de fermeture, seulement si l'on peut ignorer le message. */
  onClose?: () => void;
};

/**
 * Message qui reste dans la page, près de ce qu'il concerne : information, succès, attention, erreur.
 * Annoncé aux lecteurs d'écran : role="alert" pour Destructive et Warning, role="status" sinon.
 */
export function Alert({
  variant = "soft",
  tone = variant === "outline" ? "neutral" : "info",
  layout = "inline",
  title,
  description,
  icon,
  action,
  onClose,
  className,
  role,
  ...props
}: AlertProps) {
  const shownIcon = icon === undefined ? ICONS[tone] : icon;
  const neutral = tone === "neutral";
  const close = onClose && (
    <IconButton
      size="sm"
      variant="ghost"
      aria-label="Fermer le message"
      icon={<X />}
      onClick={onClose}
      className="-my-1.5 -mr-1.5 text-current"
    />
  );

  const head = (
    <div className="flex min-w-0 flex-1 items-start gap-3">
      {shownIcon && <span className="flex h-4.5 shrink-0 items-center [&_svg]:icon-md">{shownIcon}</span>}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {title && <p className={cn("text-label-md", neutral && "text-foreground")}>{title}</p>}
        {description && <div className={cn("text-body-sm", neutral && "text-muted-foreground")}>{description}</div>}
      </div>
    </div>
  );

  return (
    <div
      role={role ?? (tone === "destructive" || tone === "warning" ? "alert" : "status")}
      className={cn(alertVariants({ variant, tone, layout }), neutral && "text-foreground", className)}
      {...props}
    >
      {layout === "inline" ? (
        <>
          {head}
          {action && <div className="-my-1.5 shrink-0">{action}</div>}
          {close}
        </>
      ) : (
        <>
          <div className="flex items-start gap-3">
            {head}
            {close}
          </div>
          {action && <div className={cn("flex", shownIcon && "pl-7.5")}>{action}</div>}
        </>
      )}
    </div>
  );
}
