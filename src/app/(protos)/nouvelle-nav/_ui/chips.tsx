"use client";

import { useId } from "react";
import { ChoiceChip, ChoiceChipGroup } from "@/components/ui/choice-chip";

/** Choix unique contrôlé, en pastilles du DS (filtres, Entrée / Sortie, années). */
export function Chips<T extends string>({
  legend,
  options,
  value,
  onChange,
  hideLegend = true,
}: {
  legend: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  hideLegend?: boolean;
}) {
  const name = useId();
  return (
    <ChoiceChipGroup legend={legend} hideLegend={hideLegend}>
      {options.map((o) => (
        <ChoiceChip key={o.value} name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)}>
          {o.label}
        </ChoiceChip>
      ))}
    </ChoiceChipGroup>
  );
}
