"use client";

import { useRef, type ComponentProps, type ReactNode } from "react";
import {
  CircleAlert,
  CircleCheck,
  Info,
  Star,
  TriangleAlert,
  X,
} from "lucide-react";
import { cva } from "class-variance-authority";
import { IconButton } from "@/components/ui/icon-button";
import { cn, frTypo } from "@/lib/utils";

type Tone =
  "neutral" | "info" | "success" | "warning" | "destructive" | "highlight";

const alertVariants = cva("flex gap-3 rounded-2xl p-4 inset-ring", {
  variants: {
    variant: { soft: "", outline: "bg-card inset-ring-border" },
    tone: {
      neutral: "",
      info: "bg-info-soft inset-ring-info text-info-soft-foreground",
      success:
        "bg-success-soft inset-ring-success text-success-soft-foreground",
      warning:
        "bg-warning-soft inset-ring-warning text-warning-soft-foreground",
      destructive:
        "bg-destructive-soft inset-ring-destructive text-destructive-soft-foreground",
      highlight:
        "bg-highlight-subtle inset-ring-highlight text-highlight-soft-foreground",
    },
    layout: { inline: "items-start", stacked: "flex-col" },
  },
  compoundVariants: [
    {
      variant: "soft",
      tone: "neutral",
      className: "bg-muted inset-ring-border",
    },
  ],
  defaultVariants: { variant: "soft", tone: "info", layout: "inline" },
});

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Icône par défaut de chaque tone ; icon={null} la retire.
const ICONS: Record<Tone, ReactNode> = {
  neutral: <Info />,
  info: <Info />,
  success: <CircleCheck />,
  warning: <TriangleAlert />,
  destructive: <CircleAlert />,
  highlight: <Star />,
};

type AlertProps = Omit<ComponentProps<"div">, "title"> &
  // outline : note neutre sur fond blanc, tone neutral seulement.
  (
    { variant?: "soft"; tone?: Tone } | { variant: "outline"; tone?: "neutral" }
  ) & {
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
  const ref = useRef<HTMLDivElement>(null);

  // Le message va disparaître : le focus passe d'abord à l'élément suivant (sinon au précédent),
  // pour ne pas retomber en haut de la page.
  const handleClose = () => {
    const root = ref.current;
    if (root && root.contains(document.activeElement)) {
      const focusables = [
        ...document.querySelectorAll<HTMLElement>(FOCUSABLE),
      ].filter((el) => !root.contains(el) && el.offsetParent !== null);
      const next = focusables.find(
        (el) =>
          root.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING,
      );
      (
        next ??
        focusables.findLast(
          (el) =>
            root.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING,
        )
      )?.focus();
    }
    onClose?.();
  };
  const close = onClose && (
    <IconButton
      size="sm"
      variant="ghost"
      aria-label="Fermer le message"
      icon={<X />}
      onClick={handleClose}
      className="-my-1.75 -mr-1.5 text-current"
    />
  );

  const head = (
    <div className="flex min-w-0 flex-1 items-start gap-3">
      {shownIcon && (
        <span
          className={cn(
            "flex h-4.5 shrink-0 items-center [&_svg]:icon-md",
            tone === "destructive" && "text-destructive",
          )}
        >
          {shownIcon}
        </span>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {title && (
          <p className={cn("text-label-md", neutral && "text-foreground")}>
            {frTypo(title)}
          </p>
        )}
        {description && (
          <div
            className={cn("text-body-sm", neutral && "text-muted-foreground")}
          >
            {frTypo(description)}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div
      ref={ref}
      role={
        role ??
        (tone === "destructive" || tone === "warning" ? "alert" : "status")
      }
      className={cn(
        alertVariants({ variant, tone, layout }),
        // Titre seul : la rangée entière est centrée, l'Alert garde la hauteur d'une ligne (50 px).
        layout === "inline" && !description && "items-center",
        neutral && "text-foreground",
        className,
      )}
      {...props}
    >
      {layout === "inline" ? (
        <>
          {head}
          {/* Bouton centré verticalement sur l'Alert ; sans description, il déborde sur le padding (32 px dans une ligne de 18). */}
          {action && (
            <div
              className={cn("shrink-0 self-center", !description && "-my-1.75")}
            >
              {action}
            </div>
          )}
          {close}
        </>
      ) : (
        <>
          <div className="flex items-start gap-3">
            {head}
            {close}
          </div>
          {action && (
            // Bouton sous le texte, sur toute la largeur.
            <div className="flex [&>*]:w-full">{action}</div>
          )}
        </>
      )}
    </div>
  );
}
