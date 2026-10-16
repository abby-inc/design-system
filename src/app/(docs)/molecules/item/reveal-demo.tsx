"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Label } from "@/components/ui/label";
import { Radio } from "@/components/ui/radio";

const OPTIONS = [
  { value: "rcs", title: "Registre du commerce (RCS)", description: "Activité commerciale" },
  { value: "rne", title: "Registre national des entreprises", description: "Activité artisanale ou libérale" },
];

/**
 * Choix unique dont la ligne choisie révèle un champ (greffe sous RCS). Un fieldset simple et non un RadioGroup :
 * un groupe de boutons radio (role radiogroup) ne doit contenir que des boutons radio. Le nom commun suffit à
 * rendre le choix exclusif et à garder les flèches du clavier.
 */
export function RevealDemo() {
  const [value, setValue] = useState("rcs");
  return (
    <fieldset className="flex w-full max-w-sm min-w-0 flex-col gap-2">
      <legend className="mb-2 text-label-md text-foreground">Où votre entreprise est-elle immatriculée ?</legend>
      {OPTIONS.map((option) => (
        <div key={option.value} className="flex flex-col gap-2">
          <Item variant="outline" asChild>
            <label>
              <ItemMedia>
                <Radio
                  name="registre"
                  value={option.value}
                  checked={value === option.value}
                  onChange={() => setValue(option.value)}
                />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{option.title}</ItemTitle>
                <ItemDescription>{option.description}</ItemDescription>
              </ItemContent>
            </label>
          </Item>
          {option.value === "rcs" && value === "rcs" && (
            // Aligné sur le titre de la ligne : 16 (padding) + 16 (Radio) + 16 (écart).
            <div className="flex flex-col gap-2 pr-4 pb-2 pl-12">
              <Label htmlFor="greffe">Greffe</Label>
              <Input id="greffe" placeholder="Ex. Paris" />
            </div>
          )}
        </div>
      ))}
    </fieldset>
  );
}
