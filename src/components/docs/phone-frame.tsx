"use client";

import { useState, type ReactNode } from "react";
import { NavigationHeader } from "@/components/ui/navigation-header";

/**
 * Écran de téléphone (390 × 760) pour les démos de surcouches mobiles (Sheet, Modal Stack). translate-z-0 en
 * fait le bloc de référence des éléments fixed : passée en container, la surcouche et son voile restent dans
 * l'écran au lieu de couvrir la fenêtre. children reçoit l'écran (null au premier rendu).
 * bare : écran nu qui défile, pour un template qui porte son propre en-tête (title sert alors de nom au cadre).
 */
export function PhoneFrame({
  title,
  subtitle,
  bare = false,
  children,
}: {
  title: string;
  subtitle?: string;
  /** Écran nu : pas d'en-tête ni de marges, le contenu remplit l'écran et défile. */
  bare?: boolean;
  children: (screen: HTMLDivElement | null) => ReactNode;
}) {
  const [screen, setScreen] = useState<HTMLDivElement | null>(null);

  return (
    <div
      ref={setScreen}
      className="relative mx-auto flex h-190 w-full max-w-97.5 translate-z-0 flex-col overflow-hidden rounded-3xl border border-border bg-background"
    >
      {bare ? (
        <div role="group" aria-label={title} className="flex flex-1 flex-col overflow-y-auto">
          {children(screen)}
        </div>
      ) : (
        <>
          <NavigationHeader as="h3" title={title} subtitle={subtitle} />
          <div className="flex flex-col gap-3 p-4">{children(screen)}</div>
        </>
      )}
    </div>
  );
}
