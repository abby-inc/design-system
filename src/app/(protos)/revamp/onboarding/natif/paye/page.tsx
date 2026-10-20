"use client";

import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Mascotte } from "@/components/ui/mascotte";
import { NatifFin } from "../../_components/natif";
import { RACINE } from "../../_lib/ecrans";
import { formule } from "../../_lib/formules";
import { useParcours } from "../../_lib/parcours";

// App · Paiement confirmé (Figma 308:51605) : specs 6.4 dans le gabarit de fin de l'app, Billy fier sur fond rose.
export default function Paye() {
  const { parcours } = useParcours();
  const router = useRouter();
  const f = formule(parcours.formule ?? "pro");

  return (
    <NatifFin
      visuel={
        <span className="ob-pop">
          <Mascotte expression="fier" size={140} />
        </span>
      }
      titre={`${f.nom}, c’est payé.`}
      texte="On vous emmène dans l’app Abby : la déclaration de votre entreprise vous y attend."
      pied={
        <Button size="lg" iconRight={<ArrowRight />} onClick={() => router.push(`${RACINE}/app`)}>
          Continuer dans l’app
        </Button>
      }
    />
  );
}
