"use client";

import { useState } from "react";
import { CheckboxOption } from "@/components/ui/checkbox-option";

const OPTIONS = ["Factures", "Devis", "Relances"];

/** Case parente : cochée si tout est coché, tiret si une partie seulement ; un clic coche tout. */
export function IndeterminateDemo() {
  const [checked, setChecked] = useState<string[]>(["Factures"]);
  const all = checked.length === OPTIONS.length;
  const some = checked.length > 0 && !all;

  return (
    <div className="flex flex-col gap-2">
      <CheckboxOption
        checked={all}
        indeterminate={some}
        onChange={() => setChecked(all ? [] : OPTIONS)}
      >
        Tous les documents
      </CheckboxOption>
      <div className="flex flex-col gap-2 pl-6">
        {OPTIONS.map((option) => (
          <CheckboxOption
            key={option}
            weight="normal"
            checked={checked.includes(option)}
            onChange={(event) =>
              setChecked((current) =>
                event.target.checked ? [...current, option] : current.filter((item) => item !== option),
              )
            }
          >
            {option}
          </CheckboxOption>
        ))}
      </div>
    </div>
  );
}
