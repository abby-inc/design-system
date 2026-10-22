"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { Picto, type PictoColor, type PictoName } from "@/components/ui/picto";
import { StoryProgress } from "@/components/ui/story-progress";
import { useAller } from "../../_lib/aller";
import { useParcours } from "../../_lib/parcours";
import "../../_components/mouvement.css";

// App · Découverte, direction C « stories » (choix de Romain, 21 et 22/10) : trois barres de progression roses en
// haut, logo et « Passer » (sauf au dernier écran), au centre les pictos, un titre de marque et le texte, en bas
// « Créer un compte » puis « Se connecter », l'un sous l'autre.
// Avance automatique de story (retour de Romain, 22/10) : 5 s par écran, arrêt au dernier. Balayage, tap sur les
// bords et flèches du clavier la relancent ; appui long, focus et arrière-plan la mettent en pause (WCAG 2.2.2).
// « Créer un compte » et « Passer » mènent à « Créer un compte ». Textes de la maquette (hors specs web).
type Illustration = { grand: [PictoName, PictoColor]; petit: [PictoName, PictoColor] };

// Titre de marque (choix du 22/10) : première ligne en display-lg, la suite en typo de marque italique.
const ECRANS: { illustration: Illustration; titre: string; accent: string; texte: string }[] = [
  {
    illustration: { grand: ["folder", "fluo"], petit: ["mail", "rose"] },
    titre: "Facturez",
    accent: "en deux minutes",
    texte: "Devis, factures, relances : vos documents partent conformes à la facturation électronique.",
  },
  {
    illustration: { grand: ["chart", "cyan"], petit: ["signal", "fluo"] },
    titre: "Votre banque,",
    accent: "dans Abby",
    texte: "Connectez votre compte pro : les opérations se classent toutes seules.",
  },
  {
    illustration: { grand: ["calendar", "rose"], petit: ["bell", "cyan"] },
    titre: "L’URSSAF",
    accent: "sans y penser",
    texte: "Abby calcule vos cotisations, prépare la déclaration et vous rappelle chaque échéance.",
  },
];

const DUREE = 5000;
const APPUI_LONG = 300;
export default function Decouverte() {
  const aller = useAller();
  const { modifier } = useParcours();
  const [actif, setActif] = useState(0);
  const [sens, setSens] = useState<1 | -1>(1);
  // Glissement pour le balayage et l'avance automatique ; coupe franche au tap et au clavier (taps rapides : le
  // texte ne clignote pas, review du 22/10).
  const [glisse, setGlisse] = useState(true);
  // Changement voulu (geste, clavier) : seul annoncé au lecteur d'écran, l'avance automatique reste silencieuse.
  const [manuel, setManuel] = useState(false);
  const depart = useRef<{ x: number; t: number } | null>(null);
  // Pauses (WCAG 2.2.2) : appui long, focus dans la zone, app en arrière-plan.
  const [appui, setAppui] = useState(false);
  const [focus, setFocus] = useState(false);
  const [cache, setCache] = useState(false);
  const enPause = appui || focus || cache;

  useEffect(() => {
    const changer = () => setCache(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", changer);
    return () => document.removeEventListener("visibilitychange", changer);
  }, []);

  function aller_(suivant: number, pas: 1 | -1, voulu: boolean, avecGlissement = true) {
    if (suivant < 0 || suivant >= ECRANS.length) return;
    setSens(pas);
    setGlisse(avecGlissement);
    setManuel(voulu);
    setActif(suivant);
  }

  // Geste ou clavier : le minuteur repart de zéro (la barre de l'écran suivant est remontée par sa key).
  const avancer = (pas: 1 | -1, avecGlissement = false) => aller_(actif + pas, pas, true, avecGlissement);

  function clavier(event: KeyboardEvent) {
    if (event.key === "ArrowRight") avancer(1);
    else if (event.key === "ArrowLeft") avancer(-1);
  }

  // Balayage de plus de 40 px, sinon tap : tiers gauche pour revenir, le reste pour avancer (comme des stories).
  // Un appui long met en pause et ne change pas d'écran au relâcher.
  function relacher(event: PointerEvent<HTMLDivElement>) {
    setAppui(false);
    if (depart.current === null) return;
    const ecart = event.clientX - depart.current.x;
    const long = event.timeStamp - depart.current.t >= APPUI_LONG;
    depart.current = null;
    if (Math.abs(ecart) >= 40) return avancer(ecart < 0 ? 1 : -1, true);
    if (long) return;
    const zone = event.currentTarget.getBoundingClientRect();
    avancer(event.clientX - zone.left < zone.width / 3 ? -1 : 1);
  }

  const { illustration, titre, accent, texte } = ECRANS[actif];

  return (
    // Focus n'importe où dans l'écran (zone, « Passer », boutons du bas) : pause (WCAG 2.2.2).
    <div
      className="flex min-h-full flex-1 flex-col"
      // Focus clavier seulement (:focus-visible) : un tap focalise aussi la zone, et la pause ne se lèverait plus.
      onFocus={(event) => setFocus((event.target as HTMLElement).matches(":focus-visible"))}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocus(false);
      }}
    >
      {/* Story Progress du DS : barre active remplie en 5 s puis écran suivant, sauf au dernier ; en pause, elle
          s'arrête où elle en est ; « réduire les animations » : pleine d'un coup, sans avance automatique. */}
      <StoryProgress
        active={actif + 1}
        count={ECRANS.length}
        duration={DUREE}
        paused={enPause}
        onComplete={() => aller_(actif + 1, 1, false)}
        className="px-4 pt-4"
      />
      <div className="flex items-center justify-between px-4 pt-4">
        <Logo mascotte={false} size="small" />
        {actif < ECRANS.length - 1 && (
          <Button
            variant="ghost"
            className="relative before:absolute before:inset-x-0 before:-inset-y-0.5"
            onClick={() => aller("natif/accueil")}
          >
            Passer
          </Button>
        )}
      </div>

      <div
        role="region"
        aria-roledescription="carrousel"
        aria-label="Découvrir Abby"
        aria-describedby="decouverte-aide"
        tabIndex={0}
        onKeyDown={clavier}
        onPointerDown={(event) => {
          depart.current = { x: event.clientX, t: event.timeStamp };
          setAppui(true);
        }}
        onPointerUp={relacher}
        onPointerCancel={() => {
          depart.current = null;
          setAppui(false);
        }}
        onPointerLeave={() => setAppui(false)}
        className="flex flex-1 cursor-pointer flex-col justify-center gap-8 px-6 outline-none select-none focus-visible:ring-3 focus-visible:ring-ring"
      >
        {/* key : pictos et texte glissent ensemble dans le sens du changement. */}
        <div
          key={actif}
          className={glisse ? "ob-glisse flex flex-col gap-8" : "flex flex-col gap-8"}
          style={{ "--ob-sens": sens } as CSSProperties}
        >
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
            <h1 className="text-display-lg">
              {titre}
              <br />
              <span className="font-brand font-black italic">{accent}</span>
            </h1>
            <p className="text-body-lg text-muted-foreground">{texte}</p>
          </div>
        </div>
        <span id="decouverte-aide" className="sr-only">
          Flèches gauche et droite pour changer d’écran.
        </span>
        <span className="sr-only" aria-live="polite">
          {manuel ? `Écran ${actif + 1} sur ${ECRANS.length}` : ""}
        </span>
      </div>

      <div className="flex flex-col gap-3 px-4 pt-4 pb-4">
        <Button size="lg" onClick={() => aller("natif/accueil")}>
          Créer un compte
        </Button>
        <Button
          variant="secondary"
          size="lg"
          onClick={() => {
            modifier({ origineConnexion: "decouverte" });
            aller("natif/connexion");
          }}
        >
          Se connecter
        </Button>
      </div>
    </div>
  );
}
