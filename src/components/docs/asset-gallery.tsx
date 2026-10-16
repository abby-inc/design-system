"use client";

import { useState, type ReactNode } from "react";
import { Flag } from "@/components/ui/flag";
import { PaymentIcon } from "@/components/ui/payment-icon";
import { SocialIcon } from "@/components/ui/social-icon";
import { StoreBadge } from "@/components/ui/store-badge";
import {
  FLAGS,
  PAYMENT_METHODS,
  SOCIAL_ICONS,
  SOCIAL_ICONS_WITHOUT_NEUTRAL,
  STORES,
} from "@/components/ui/asset-names";
import { focusRing } from "@/components/ui/focus";
import { cn } from "@/lib/utils";

type Family = "social" | "payment" | "store" | "flag";

/** Catalogue filtrable d'une famille d'assets ; un clic copie le nom à passer au composant. */
export function AssetGallery({ family }: { family: Family }) {
  const [query, setQuery] = useState("");
  const [variant, setVariant] = useState<"a" | "b">("a");
  const [copied, setCopied] = useState<string | null>(null);

  const names: readonly string[] =
    family === "social" ? SOCIAL_ICONS : family === "payment" ? PAYMENT_METHODS : family === "store" ? STORES : FLAGS;
  const q = query.trim().toLowerCase();
  const list = names.filter(
    (name) =>
      (!q || name.toLowerCase().includes(q)) &&
      !(family === "social" && variant === "b" && SOCIAL_ICONS_WITHOUT_NEUTRAL.includes(name as never)),
  );
  const toggle =
    family === "social" ? (["Original", "Neutral"] as const) : family === "store" ? (["Black", "Outline"] as const) : null;

  async function copy(name: string) {
    await navigator.clipboard.writeText(name);
    setCopied(name);
    setTimeout(() => setCopied((current) => (current === name ? null : current)), 1200);
  }

  function render(name: string): ReactNode {
    if (family === "social") return <SocialIcon name={name as never} colors={variant === "a" ? "original" : "neutral"} />;
    if (family === "payment") return <PaymentIcon name={name as never} />;
    if (family === "store") return <StoreBadge store={name as never} variant={variant === "a" ? "black" : "outline"} />;
    return <Flag name={name as never} />;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Rechercher…"
          className={cn("h-10 w-full max-w-xs rounded-md border border-input bg-background px-3 text-body-sm placeholder:text-muted-foreground hover:border-input-hover", focusRing)}
        />
        {toggle && (
          <div className="flex rounded-md border border-border p-0.5">
            {toggle.map((label, i) => {
              const value = i === 0 ? "a" : "b";
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setVariant(value)}
                  className={cn(
                    "rounded-sm px-3 py-1 text-label-sm text-muted-foreground transition-colors",
                    variant === value && "bg-muted text-foreground",
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}
        <span className="text-body-xs text-muted-foreground">
          {list.length} · un clic copie le nom
        </span>
      </div>
      {/* Suit le thème : logos noirs passés en blanc et icônes Neutral teintées en sombre. */}
      <div
        className={cn(
          "grid gap-2 rounded-2xl border border-border bg-background p-3",
          family === "store" ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3 sm:grid-cols-6 lg:grid-cols-8",
        )}
      >
        {list.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => copy(name)}
            title={`Copier « ${name} »`}
            className={cn("flex flex-col items-center gap-2 rounded-md p-2 transition-colors hover:bg-muted", focusRing)}
          >
            {render(name)}
            <span className="w-full truncate text-center text-body-xs text-muted-foreground">
              {copied === name ? "Copié" : name}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
