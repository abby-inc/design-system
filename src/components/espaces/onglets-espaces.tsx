"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ESPACES, espaceDe } from "./espaces";

/** Onglets des trois espaces, au centre de l'en-tête de la doc. */
export function OngletsEspaces() {
  const actif = espaceDe(usePathname());
  const onglet = "rounded-full px-3 py-1 text-body-sm transition-colors";

  return (
    <nav aria-label="Espaces" className="flex items-center gap-1 rounded-full bg-muted p-1">
      {ESPACES.map((espace) =>
        espace.disponible ? (
          <Link
            key={espace.id}
            href={espace.href}
            title={espace.aide}
            aria-current={espace.id === actif ? "page" : undefined}
            className={cn(
              onglet,
              espace.id === actif
                ? "bg-background text-label-sm text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {espace.libelle}
          </Link>
        ) : (
          <span
            key={espace.id}
            aria-disabled="true"
            title={`${espace.aide} (bientôt : pas encore dans main)`}
            className={cn(onglet, "cursor-not-allowed text-muted-foreground opacity-disabled")}
          >
            {espace.libelle}
          </span>
        ),
      )}
    </nav>
  );
}
