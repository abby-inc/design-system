"use client";

import type { CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Mascotte } from "@/components/ui/mascotte";
import { Picto, type PictoColor, type PictoName } from "@/components/ui/picto";
import { Ecran } from "../../_components/ecran";
import { RACINE } from "../../_lib/ecrans";
import { useParcours } from "../../_lib/parcours";

// App · Tout est prêt (Figma 219:26153), direction B « célébration » (choix de Romain, 21/10) : fin des parcours
// A, B et C, dans le template Success du DS. Billy, fier, fait un pop ; quatre pictos jaillissent du centre vers les coins ; puis le titre et
// « Continuer » montent. « Réduire les animations » : fondu seul, pictos déjà en place.
// Texte : celui de la maquette quand une entreprise est retrouvée (parcours A) ; sinon (B et C), sans promettre une
// entreprise configurée (M15).
const PICTOS: { name: PictoName; color: PictoColor; x: number; y: number; r: number }[] = [
  { name: "folder", color: "fluo", x: -120, y: -90, r: -12 },
  { name: "chart", color: "cyan", x: 120, y: -80, r: 10 },
  { name: "mail", color: "rose", x: -110, y: 90, r: 8 },
  { name: "calendar", color: "creme", x: 115, y: 95, r: -8 },
];

export default function Pret() {
  const router = useRouter();
  const { parcours } = useParcours();

  const texte = parcours.entreprise
    ? "Votre entreprise est configurée. Créez votre première facture quand vous voulez."
    : "Votre compte est créé. Créez votre première facture quand vous voulez.";

  return (
    <Ecran
      gabarit="succes"
      delaiTexte={700}
      visuel={
        <div aria-hidden className="relative flex items-center justify-center">
          {PICTOS.map((p, i) => (
            <span
              key={p.name}
              className="ob-jaillit absolute"
              style={{ "--ob-x": `${p.x}px`, "--ob-y": `${p.y}px`, "--ob-r": `${p.r}deg`, "--ob-i": i } as CSSProperties}
            >
              <Picto name={p.name} color={p.color} size="sm" />
            </span>
          ))}
          <span className="ob-celebre relative">
            <Mascotte expression="fier" size="lg" />
          </span>
        </div>
      }
      titre="Tout est prêt"
      sousTitre={texte}
      actions={
        <Button size="lg" onClick={() => router.push(`${RACINE}/app`)}>
          Continuer
        </Button>
      }
    />
  );
}
