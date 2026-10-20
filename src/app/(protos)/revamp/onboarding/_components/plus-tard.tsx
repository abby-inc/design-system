"use client";

import { Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAller } from "../_lib/aller";
import { useTailleBouton } from "../_lib/proto";
import { Confirmation } from "./confirmation";

// Specs 4.4 · Vous compléterez plus tard. Ouverte par-dessus la recherche ou « Où en êtes-vous ? ».
export function PlusTard({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const aller = useAller();
  const taille = useTailleBouton();
  return (
    <Confirmation
      open={open}
      onOpenChange={onOpenChange}
      icone={<Clock />}
      titre="Vous compléterez plus tard"
      description="Vous pouvez utiliser Abby dès maintenant. Les informations de votre entreprise vous seront demandées quand elles serviront."
      actions={
        <>
          <Button size={taille} variant="secondary" onClick={() => onOpenChange(false)}>
            Revenir
          </Button>
          <Button size={taille} onClick={() => aller("offre")}>
            C’est parti
          </Button>
        </>
      }
    />
  );
}
