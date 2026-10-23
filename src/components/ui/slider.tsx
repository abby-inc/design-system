"use client";

import type { ComponentProps } from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { focusRing } from "@/components/ui/focus";
import { cn } from "@/lib/utils";

type SliderProps = ComponentProps<typeof SliderPrimitive.Root> & {
  /**
   * Nom lu par les lecteurs d'écran pour chaque poignée (ex. ["Minimum", "Maximum"] pour une plage).
   * Avec une seule poignée, aria-label ou aria-labelledby suffit : il est passé à la poignée (aria-describedby aussi,
   * à chaque poignée).
   */
  thumbLabels?: string[];
};

/**
 * Curseur pour choisir une valeur approximative (une poignée) ou une plage (deux poignées : defaultValue={[20, 60]}).
 * Clavier : flèches ±1 pas, Page ±10 %, Origine / Fin (géré par Radix).
 */
export function Slider({
  className,
  thumbLabels,
  defaultValue,
  value,
  min = 0,
  max = 100,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  "aria-describedby": ariaDescribedby,
  ...props
}: SliderProps) {
  const count = (value ?? defaultValue ?? [min]).length;
  // Le nom va sur la poignée (role=slider), pas sur le conteneur.
  const single = count === 1 && !thumbLabels;
  return (
    <SliderPrimitive.Root
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      className={cn(
        // Au doigt, le défilement de la page passe dans l'autre axe (audit du 19/10) : seul le geste du curseur est pris.
        "relative flex items-center select-none data-disabled:pointer-events-none data-disabled:opacity-disabled-strong",
        "data-[orientation=horizontal]:touch-pan-y data-[orientation=vertical]:touch-pan-x",
        "data-[orientation=horizontal]:h-4 data-[orientation=horizontal]:w-full",
        "data-[orientation=vertical]:h-60 data-[orientation=vertical]:w-4 data-[orientation=vertical]:flex-col",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track className="relative grow overflow-hidden rounded-full bg-muted data-[orientation=horizontal]:h-1 data-[orientation=vertical]:w-1">
        <SliderPrimitive.Range className="absolute bg-primary data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full" />
      </SliderPrimitive.Track>
      {Array.from({ length: count }, (_, i) => (
        <SliderPrimitive.Thumb
          key={i}
          aria-label={thumbLabels?.[i] ?? (single ? ariaLabel : undefined)}
          aria-labelledby={single ? ariaLabelledby : undefined}
          aria-describedby={ariaDescribedby}
          className={cn(
            // 12 px visibles, zone à toucher de 28 px. Fond de page + bordure primary : se détache du remplissage dans les deux thèmes.
            "relative block size-3 cursor-grab rounded-full border border-primary bg-background transition-[box-shadow] duration-fast",
            "before:absolute before:-inset-2 active:cursor-grabbing",
            focusRing,
          )}
        />
      ))}
    </SliderPrimitive.Root>
  );
}
