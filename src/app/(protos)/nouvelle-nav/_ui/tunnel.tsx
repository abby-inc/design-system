"use client";

import type { ReactNode } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ArrowLeft, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";

/**
 * Tunnel plein écran du compte pro (nouveau virement, créer un bénéficiaire, commander une carte) : sans menu
 * latéral, « ← Retour » en haut à gauche, croix en haut à droite, contenu centré sur 600 px.
 * Pendant un envoi (locked), Retour, croix et Échap sont sans effet (D-11847, D-13241).
 * Manque du DS : pas de dialogue plein écran (voir ds-gaps.md).
 */
export function ProtoTunnel({
  open,
  title,
  description,
  onBack,
  onClose,
  locked = false,
  width = "narrow",
  children,
}: {
  open: boolean;
  /** Titre de l'étape en cours (« Quel type de virement ? »). */
  title: ReactNode;
  description?: ReactNode;
  onBack: () => void;
  onClose: () => void;
  locked?: boolean;
  /** narrow : 600 px (formulaires) ; wide : 880 px (choix de formule côte à côte). */
  width?: "narrow" | "wide";
  children: ReactNode;
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={(o) => !o && !locked && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Content
          className="fixed inset-0 z-modal flex flex-col overflow-y-auto bg-background outline-none"
          onEscapeKeyDown={(e) => locked && e.preventDefault()}
        >
          <div className="sticky top-0 z-10 flex items-center justify-between bg-background px-6 py-4">
            <Button variant="ghost" iconLeft={<ArrowLeft />} disabled={locked} onClick={onBack}>
              Retour
            </Button>
            <IconButton variant="secondary" icon={<X />} aria-label="Fermer" disabled={locked} onClick={onClose} />
          </div>
          <div className={`mx-auto flex w-full flex-col gap-8 px-6 pt-6 pb-16 ${width === "wide" ? "max-w-220" : "max-w-150"}`}>
            <div className="flex flex-col gap-2">
              <DialogPrimitive.Title className="text-heading-lg text-foreground">{title}</DialogPrimitive.Title>
              {description ? (
                <DialogPrimitive.Description className="text-body-md text-muted-foreground">{description}</DialogPrimitive.Description>
              ) : (
                <DialogPrimitive.Description className="sr-only">Étape du parcours</DialogPrimitive.Description>
              )}
            </div>
            {children}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
