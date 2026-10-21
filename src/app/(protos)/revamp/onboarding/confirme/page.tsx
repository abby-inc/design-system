"use client";

import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Mascotte } from "@/components/ui/mascotte";
import { PageHeader } from "@/components/ui/page-header";
import { Ecran } from "../_components/ecran";
import { useAller } from "../_lib/aller";
import { formule } from "../_lib/formules";
import { useParcours } from "../_lib/parcours";

// Specs 6.4 · Paiement confirmé (Figma 308:51351 et 308:51513) : Billy fier, titre, phrase, une action.
export default function Confirme() {
  const { parcours } = useParcours();
  const aller = useAller();
  const f = formule(parcours.formule ?? "pro");

  return (
    <Ecran gabarit="libre">
      <div className="flex flex-1 flex-col items-center justify-center gap-6 py-16 text-center">
        <span className="ob-pop">
          <Mascotte expression="fier" color="rose" size="lg" />
        </span>
        <PageHeader
          align="center"
          title={`${f.nom}, c’est payé.`}
          subtitle="On vous emmène dans l’app Abby : la déclaration de votre entreprise vous y attend."
        />
        <Button iconRight={<ArrowRight />} onClick={() => aller("app")}>
          Continuer dans l’app
        </Button>
      </div>
    </Ecran>
  );
}
