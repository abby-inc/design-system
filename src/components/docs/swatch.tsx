"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

/** Pastille de couleur qui affiche la valeur réelle du token dans le thème courant. */
export function Swatch({ token, label }: { token: string; label?: string }) {
  const { resolvedTheme } = useTheme();
  const [value, setValue] = useState("");

  useEffect(() => {
    // Lu après le rendu, une fois la classe de thème appliquée au document.
    const frame = requestAnimationFrame(() => {
      setValue(getComputedStyle(document.documentElement).getPropertyValue(`--color-${token}`).trim());
    });
    return () => cancelAnimationFrame(frame);
  }, [token, resolvedTheme]);

  return (
    <div className="flex flex-col gap-2">
      <div
        className="h-14 rounded-md border border-border"
        style={{ background: `var(--color-${token})` }}
      />
      <div className="flex flex-col">
        <span className="text-sm font-medium">{label ?? token}</span>
        <span className="font-mono text-sm text-fg-muted">{value || "…"}</span>
      </div>
    </div>
  );
}
