"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { routes } from "../../_layout/routes";
import { ProtoPage, ProtoTopBar } from "../../_layout/top-bar";

export type FacturationSection = "factures" | "devis" | "clients" | "articles";

const SECTIONS: { id: FacturationSection; label: string }[] = [
  { id: "factures", label: "Factures" },
  { id: "devis", label: "Devis" },
  { id: "clients", label: "Clients" },
  { id: "articles", label: "Articles" },
];

export const sectionHref = (id: FacturationSection) =>
  id === "factures" ? routes.facturation : `${routes.facturation}?onglet=${id}`;

/**
 * Facturation : une seule bande en haut de page. Le titre, les 4 sections juste à côté, le bouton principal à
 * droite. Rien n'est empilé dessous : pas de sous-menu dans le menu latéral, pas de rangée d'onglets dans la page.
 * Les avoirs vivent dans Factures (ils annulent une facture), les bons de commande sont retirés.
 */
export function FacturationLayout({
  current = "factures",
  actions,
  children,
}: {
  current?: FacturationSection;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <ProtoTopBar
        title="Facturation"
        actions={actions}
        nav={
          <nav aria-label="Sections de Facturation" className="flex items-stretch gap-1">
            {SECTIONS.map((s) => {
              const active = s.id === current;
              return (
                <Link
                  key={s.id}
                  href={sectionHref(s.id)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex items-center px-3 text-label-md outline-none transition-colors duration-fast",
                    "focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-inset",
                    "after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full",
                    active ? "text-foreground after:bg-primary" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {s.label}
                </Link>
              );
            })}
          </nav>
        }
      />
      <ProtoPage>{children}</ProtoPage>
    </>
  );
}
