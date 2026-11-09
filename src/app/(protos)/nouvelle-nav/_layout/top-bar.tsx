"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, Search, Sparkles } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useStore } from "../_data/store";
import { openAssistant } from "../_features/intelligence/intelligence";
import { openSearch } from "./command-palette";

// PROVISOIRE (ds-gaps.md) : barre du haut d'application (titre, sections, recherche globale, actions de page).

export function ProtoTopBar({
  title,
  subtitle,
  actions,
  backHref,
  nav,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  backHref?: string;
  /** Sections de la page, dans la barre même (à côté du titre) plutôt qu'en deuxième rangée. */
  nav?: ReactNode;
}) {
  const pending = useStore((s) => s.pending);
  return (
    <header className="sticky top-0 z-header flex h-18 shrink-0 items-center gap-4 border-b border-border bg-background px-8">
      {backHref && (
        <IconButton asChild variant="ghost" size="sm" icon={<ArrowLeft />} aria-label="Retour">
          <Link href={backHref} />
        </IconButton>
      )}
      <div className="flex min-w-0 flex-col">
        <h1 className="truncate text-heading-sm text-foreground">{title}</h1>
        {subtitle && <p className="truncate text-body-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {nav && <div className="flex h-full items-stretch self-stretch border-l border-border pl-4">{nav}</div>}
      <span className="flex w-5 justify-center" aria-live="polite">
        {pending > 0 && <Spinner size="sm" label="Synchronisation" />}
      </span>
      <div className="ml-auto flex items-center gap-3">
        <IconButton variant="ghost" icon={<Sparkles />} aria-label="Demander à Abby" onClick={openAssistant} />
        <div className="w-64">
          {/* Recherche globale : le champ ouvre la palette (⌘K). */}
          <Input
            iconLeft={<Search />}
            placeholder="Rechercher   ⌘K"
            aria-label="Rechercher"
            readOnly
            onFocus={(e) => {
              e.currentTarget.blur();
              openSearch();
            }}
          />
        </div>
        {actions}
      </div>
    </header>
  );
}

/** Corps de page sous la barre du haut. */
export function ProtoPage({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`flex flex-col gap-6 px-8 py-6 ${className}`}>{children}</div>;
}
