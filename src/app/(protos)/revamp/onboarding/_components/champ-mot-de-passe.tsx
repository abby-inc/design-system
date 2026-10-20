"use client";

import { useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";

// Champ mot de passe avec l'œil pour afficher ou masquer la saisie (retour de Romain du 2026-10-19). Composé avec
// Input et IconButton ; candidat à une option « reveal » d'Input (audit DS, point Input reveal).
export function ChampMotDePasse(props: Omit<ComponentProps<typeof Input>, "type" | "append">) {
  const [voir, setVoir] = useState(false);
  return (
    <Input
      {...props}
      type={voir ? "text" : "password"}
      append={
        <IconButton
          variant="ghost"
          size="xs"
          aria-label={voir ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          aria-pressed={voir}
          icon={voir ? <EyeOff /> : <Eye />}
          onClick={() => setVoir(!voir)}
        />
      }
    />
  );
}
