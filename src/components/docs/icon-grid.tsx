"use client";

import { focusRing } from "@/components/ui/focus";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Check, Search } from "lucide-react";
import { ICONS } from "@/components/docs/icon-library";

/** Grille des icônes du Figma, filtrable par nom ; un clic copie le nom du composant React. */
export function IconGrid() {
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const q = query.trim().toLowerCase();
  const list = q ? ICONS.filter(([name]) => name.includes(q)) : ICONS;

  async function copy(name: string) {
    const component = name
      .split("-")
      .map((part) => part[0].toUpperCase() + part.slice(1))
      .join("");
    await navigator.clipboard.writeText(component === "Image" ? "ImageIcon" : component);
    setCopied(name);
    setTimeout(() => setCopied((current) => (current === name ? null : current)), 1200);
  }

  return (
    <div className="flex flex-col gap-4">
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Rechercher une icône (ex. calendar, euro…)"
        className={cn("h-10 w-full max-w-sm rounded-md border border-input bg-background px-3 text-body-sm placeholder:text-muted-foreground hover:border-input-hover", focusRing)}
      />
      <p className="text-body-xs text-muted-foreground">
        {list.length} icône{list.length > 1 ? "s" : ""} · un clic copie le nom du composant.
      </p>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-8">
        {list.map(([name, Icon]) => (
          <button
            key={name}
            type="button"
            onClick={() => copy(name)}
            title={`Copier ${name}`}
            className={cn("group flex flex-col items-center gap-2 rounded-md border border-border p-3 text-foreground transition-colors hover:bg-muted", focusRing)}
          >
            <Icon className="icon-xl" />
            <span className="flex w-full items-center justify-center gap-1 truncate text-body-xs text-muted-foreground">
              {copied === name ? <Check className="icon-xs shrink-0 text-foreground" /> : null}
              <span className="truncate">{name}</span>
            </span>
          </button>
        ))}
      </div>
      {list.length === 0 && (
        <p className="flex items-center gap-2 text-body-sm text-muted-foreground">
          <Search className="icon-sm" />
          Absente de la sélection : la réimporter depuis lucide.dev dans « Icons — composant source ».
        </p>
      )}
    </div>
  );
}
