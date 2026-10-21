"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { Picto, type PictoColor, type PictoName } from "@/components/ui/picto";
import { useAller } from "../../_lib/aller";
import "../../_components/mouvement.css";

// App · Découverte, direction C « stories » (choix de Romain, 21/10) : trois barres de progression en haut, logo et
// « Passer », au centre les pictos, un grand titre et le texte, en bas « Se connecter » et « Créer un compte ».
// Jamais d'avance automatique (WCAG 2.2.2) : balayage, tap sur les bords et flèches du clavier ; la barre se remplit
// d'un coup. « Créer un compte » et « Passer » mènent à l'Accueil. Textes de la maquette (hors specs web).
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
  const aller = useAller();
  const [actif, setActif] = useState(0);
  const [sens, setSens] = useState<1 | -1>(1);
  const depart = useRef<number | null>(null);

  function avancer(pas: 1 | -1) {
    const suivant = actif + pas;
    if (suivant < 0 || suivant >= ECRANS.length) return;
    setSens(pas);
    setActif(suivant);
  }

  function clavier(event: KeyboardEvent) {
    if (event.key === "ArrowRight") avancer(1);
    else if (event.key === "ArrowLeft") avancer(-1);
  }

  // Balayage de plus de 40 px, sinon tap : tiers gauche pour revenir, le reste pour avancer (comme des stories).
  function relacher(event: PointerEvent<HTMLDivElement>) {
    if (depart.current === null) return;
    const ecart = event.clientX - depart.current;
    depart.current = null;
    if (Math.abs(ecart) >= 40) return avancer(ecart < 0 ? 1 : -1);
    const zone = event.currentTarget.getBoundingClientRect();
    avancer(event.clientX - zone.left < zone.width / 3 ? -1 : 1);
  }

  const { illustration, titre, texte } = ECRANS[actif];

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <div aria-hidden className="flex gap-1 px-4 pt-4">
        {ECRANS.map((e, i) => (
          <span key={e.titre} className="h-1 flex-1 overflow-hidden rounded-full bg-border">
            <span className={i <= actif ? "block h-full bg-foreground" : "block h-full"} />
          </span>
        ))}
      </div>
      <div className="flex items-center justify-between px-4 pt-4">
        <Logo mascotte={false} size="small" />
        <Button variant="ghost" size="sm" onClick={() => aller("natif/accueil")}>
          Passer
        </Button>
      </div>

      <div
        role="region"
        aria-roledescription="carrousel"
        aria-label="Découvrir Abby, flèches gauche et droite pour changer d’écran"
        tabIndex={0}
        onKeyDown={clavier}
        onPointerDown={(event) => (depart.current = event.clientX)}
        onPointerUp={relacher}
        className="flex flex-1 cursor-pointer flex-col justify-center gap-8 px-6 outline-none select-none focus-visible:ring-3 focus-visible:ring-ring"
      >
        {/* key : pictos et texte glissent ensemble dans le sens du changement. */}
        <div key={actif} className="ob-glisse flex flex-col gap-8" style={{ "--ob-sens": sens } as CSSProperties}>
          <div aria-hidden className="relative mx-auto h-48 w-60">
            <span className="absolute top-4 left-6 -rotate-6">
              <Picto name={illustration.grand[0]} color={illustration.grand[1]} size="xl" />
            </span>
            <span className="absolute top-0 right-0 rotate-12">
              <span className="ob-flotte block">
                <Picto name={illustration.petit[0]} color={illustration.petit[1]} size="md" />
              </span>
            </span>
          </div>
          <div className="flex flex-col gap-3">
            <h1 className="text-display-lg">{titre}</h1>
            <p className="text-body-lg text-muted-foreground">{texte}</p>
          </div>
        </div>
        <span className="sr-only" aria-live="polite">
          Écran {actif + 1} sur {ECRANS.length}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 px-4 pt-4 pb-4">
        <Button variant="secondary" size="lg" onClick={() => aller("natif/connexion")}>
          Se connecter
        </Button>
        <Button size="lg" onClick={() => aller("natif/accueil")}>
          Créer un compte
        </Button>
      </div>
    </div>
  );
}
