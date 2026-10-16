"use client";

import { Building2 } from "lucide-react";
import { Combobox, MultiCombobox, type ComboboxOption } from "@/components/ui/combobox";
import { Hint } from "@/components/ui/hint";
import { Select, SelectItem } from "@/components/ui/select";

export const PAYS: ComboboxOption[] = [
  "Allemagne", "Autriche", "Belgique", "Canada", "Espagne", "France", "Île Maurice", "Italie",
  "Luxembourg", "Maroc", "Pays-Bas", "Portugal", "Royaume-Uni", "Sénégal", "Suisse", "Tunisie",
].map((label) => ({ value: label.toLowerCase(), label }));

export const ACTIVITES: ComboboxOption[] = [
  "Conseil", "Développement web", "Design graphique", "Formation", "Photographie", "Rédaction",
  "Traduction", "Coaching", "Artisanat", "Commerce en ligne", "Événementiel", "Services à la personne",
].map((label) => ({ value: label.toLowerCase(), label }));

const STATUTS = ["Micro-entreprise", "EI", "EURL", "SASU", "SARL", "SAS"];

export function SelectDemo() {
  return (
    <Select placeholder="Choisir un statut" aria-label="Statut juridique">
      {STATUTS.map((statut) => (
        <SelectItem key={statut} value={statut}>
          {statut}
        </SelectItem>
      ))}
    </Select>
  );
}

export function SelectFilled() {
  return (
    <Select defaultValue="SASU" iconLeft={<Building2 />} aria-label="Statut juridique">
      {STATUTS.map((statut) => (
        <SelectItem key={statut} value={statut}>
          {statut}
        </SelectItem>
      ))}
    </Select>
  );
}

export function SelectStates() {
  return (
    <div className="grid w-full max-w-sm gap-3">
      <div className="grid gap-2">
        <Select invalid aria-label="Statut, en erreur" aria-describedby="statut-erreur">
          {STATUTS.map((statut) => (
            <SelectItem key={statut} value={statut}>
              {statut}
            </SelectItem>
          ))}
        </Select>
        <Hint id="statut-erreur" invalid>
          Choisissez votre statut juridique
        </Hint>
      </div>
      <Select disabled defaultValue="EI" aria-label="Statut, désactivé">
        {STATUTS.map((statut) => (
          <SelectItem key={statut} value={statut}>
            {statut}
          </SelectItem>
        ))}
      </Select>
    </div>
  );
}

export function ComboboxDemo() {
  return <Combobox options={PAYS} placeholder="Choisir un pays" aria-label="Pays" />;
}

export function MultiComboboxDemo() {
  return (
    <MultiCombobox
      options={ACTIVITES}
      defaultValue={["conseil", "formation"]}
      placeholder="Choisir des activités"
      aria-label="Activités"
    />
  );
}
