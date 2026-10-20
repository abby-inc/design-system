"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CarouselDots } from "@/components/ui/carousel-dots";
import { IconButton } from "@/components/ui/icon-button";
import { Picto, type PictoColor, type PictoName } from "@/components/ui/picto";
import { NatifAccueil } from "../../_components/natif";

// App · Découverte (Figma 219:19256) : carrousel de trois écrans au premier lancement. Il avance au balayage, aux
// flèches (boutons et clavier), jamais tout seul (WCAG 2.2.2) ; les actions d'inscription restent en bas. Textes de
// la maquette (hors specs web). Illustrations : deux pictos du DS par écran (le grand au centre, le petit qui flotte).
// Pas de Carousel dans le DS : geste, flèches et annonce composés ici (audit DS, point 22).
type Illustration = { grand: [PictoName, PictoColor]; petit: [PictoName, PictoColor] };

const ECRANS: { illustration: Illustration; titre: string; texte: string }[] = [
  {
    illustration: { grand: ["folder", "fluo"], petit: ["mail", "rose"] },
    titre: "Facturez en deux minutes",
    texte: "Devis, factures, relances : vos documents partent conformes à la facturation électronique.",
  },
  {
    illustration: { grand: ["chart", "cyan"], petit: ["signal", "fluo"] },
    titre: "Votre banque, dans Abby",
    texte: "Connectez votre compte pro : les opérations se classent toutes seules.",
  },
  {
    illustration: { grand: ["calendar", "rose"], petit: ["bell", "cyan"] },
    titre: "L’URSSAF sans y penser",
    texte: "Abby calcule vos cotisations, prépare la déclaration et vous rappelle chaque échéance.",
  },
];

export default function Decouverte() {
  const [actif, setActif] = useState(0);
  const [sens, setSens] = useState<1 | -1>(1);
  const depart = useRef<number | null>(null);

  function aller(pas: 1 | -1) {
    setSens(pas);
    setActif((actif + pas + ECRANS.length) % ECRANS.length);
  }

  function clavier(event: KeyboardEvent) {
    if (event.key === "ArrowRight") aller(1);
    else if (event.key === "ArrowLeft") aller(-1);
  }

  const { illustration, titre, texte } = ECRANS[actif];

  return (
    <div
      role="region"
      aria-roledescription="carrousel"
      aria-label="Découvrir Abby"
      className="flex min-h-full flex-1 flex-col"
      onPointerDown={(event) => (depart.current = event.clientX)}
      onPointerUp={(event) => {
        if (depart.current === null) return;
        const ecart = event.clientX - depart.current;
        depart.current = null;
        if (Math.abs(ecart) >= 40) aller(ecart < 0 ? 1 : -1);
      }}
    >
      <NatifAccueil
        visuel={
          // key : pictos et texte glissent ensemble dans le sens du balayage.
          <div
            key={actif}
            aria-hidden
            className="ob-glisse relative mx-auto mt-2 h-48 w-60"
            style={{ "--ob-sens": sens } as CSSProperties}
          >
            <span className="absolute top-4 left-6 -rotate-6">
              <Picto name={illustration.grand[0]} color={illustration.grand[1]} size={150} />
            </span>
            <span className="absolute top-0 right-0 rotate-12">
              <span className="ob-flotte block">
                <Picto name={illustration.petit[0]} color={illustration.petit[1]} size={84} />
              </span>
            </span>
          </div>
        }
        titre={titre}
        texte={texte}
        entree={{ cle: actif, sens }}
        apres={
          // Flèches du clavier : seulement sur les boutons du carrousel, pas sur Google, Apple ou e-mail.
          // md (42 px) agrandi de 2 px de chaque côté : cible de 46 px, au-dessus des 44 pt de l'app.
          <div className="flex items-center gap-4" onKeyDown={clavier}>
            <IconButton
              variant="ghost"
              aria-label="Écran précédent"
              icon={<ChevronLeft />}
              onClick={() => aller(-1)}
              className="relative before:absolute before:-inset-0.5"
            />
            <CarouselDots active={actif + 1} count={ECRANS.length} />
            <IconButton
              variant="ghost"
              aria-label="Écran suivant"
              icon={<ChevronRight />}
              onClick={() => aller(1)}
              className="relative before:absolute before:-inset-0.5"
            />
            <span className="sr-only" aria-live="polite">
              Écran {actif + 1} sur {ECRANS.length} : {titre}
            </span>
          </div>
        }
      />
    </div>
  );
}
