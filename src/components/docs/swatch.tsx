"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

/**
 * Pastille de couleur qui affiche la valeur réelle de la variable CSS dans le thème courant.
 * `token` vise un rôle (`--color-<token>`), `variable` une variable brute (primitive).
 */
export function Swatch({
  token,
  variable,
  label,
  alias,
  darkAlias,
}: {
  token?: string;
  variable?: string;
  label?: string;
  /** Primitive dont le rôle hérite, affichée sous le nom. */
  alias?: string;
  /** Primitive du thème sombre, si elle diffère. */
  darkAlias?: string;
}) {
  const { resolvedTheme } = useTheme();
  const [value, setValue] = useState("");
  const cssVar = variable ?? `--color-${token}`;

  useEffect(() => {
    // Lu après le rendu, une fois la classe de thème appliquée au document.
    const frame = requestAnimationFrame(() => {
      setValue(getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim());
    });
    return () => cancelAnimationFrame(frame);
  }, [cssVar, resolvedTheme]);

  return (
    <div className="flex min-w-0 flex-col gap-2">
      {/* Damier sous la couleur, pour lire les alphas. */}
      <div
        className="h-14 overflow-hidden rounded-md border border-border"
        style={{
          backgroundImage:
            "conic-gradient(var(--color-muted) 25%, var(--color-background) 0 50%, var(--color-muted) 0 75%, var(--color-background) 0)",
          backgroundSize: "12px 12px",
        }}
      >
        <div className="size-full" style={{ background: `var(${cssVar})` }} />
      </div>
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-label-md" title={label ?? token}>
          {label ?? token}
        </span>
        {alias && (
          <span className="truncate text-body-sm text-muted-foreground">
            {resolvedTheme === "dark" && darkAlias ? darkAlias : alias}
          </span>
        )}
        <span className="font-mono text-body-sm text-muted-foreground">{value || "…"}</span>
      </div>
    </div>
  );
}
