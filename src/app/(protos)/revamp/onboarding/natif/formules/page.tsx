"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronRight, CircleHelp, Scale } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CarouselDots } from "@/components/ui/carousel-dots";
import { PageHeader } from "@/components/ui/page-header";
import { PlanCard } from "@/components/ui/plan-card";
import { ProcessStep, ProcessSteps } from "@/components/ui/process-step";
import { Comparatif } from "../../_components/comparatif";
import { Ecran } from "../../_components/ecran";
import { Paiement } from "../../_components/paiement";
import { ETAPES_CREATION as ETAPES, FORMULES, type FormuleId } from "../../_lib/formules";
import { useParcours } from "../../_lib/parcours";


// App · Formules (specs 6.1 à 6.3, conçu pour l'app : la maquette « Onboarding · App » n'a pas cet écran).
// Les trois formules en carrousel qu'on fait glisser, ouvert sur Création Pro (la plus choisie), avec les points ;
// le comparatif en Modal Stack (tableau compact) ; le paiement en Modal Stack plein écran ; puis les étapes et la FAQ.
export default function FormulesApp() {
  const { modifier } = useParcours();
  const [comparer, setComparer] = useState(false);
  const [aPayer, setAPayer] = useState<FormuleId | null>(null);
  const [visible, setVisible] = useState(1);
  const rail = useRef<HTMLDivElement>(null);
  const cartes = useRef<(HTMLDivElement | null)[]>([]);

  // Ouvre le carrousel sur la formule mise en avant, sans animation.
  useEffect(() => {
    const pro = cartes.current[FORMULES.findIndex((f) => f.enAvant)];
    pro?.scrollIntoView({ block: "nearest", inline: "center", behavior: "instant" });
  }, []);

  function suivre() {
    const r = rail.current;
    if (!r) return;
    const centre = r.scrollLeft + r.clientWidth / 2;
    let proche = 0;
    cartes.current.forEach((carte, i) => {
      if (!carte) return;
      const milieu = carte.offsetLeft + carte.offsetWidth / 2;
      const meilleur = cartes.current[proche];
      if (meilleur && Math.abs(milieu - centre) < Math.abs(meilleur.offsetLeft + meilleur.offsetWidth / 2 - centre)) proche = i;
    });
    setVisible(proche);
  }

  function choisir(id: FormuleId) {
    modifier({ formule: id });
    setComparer(false);
    setAPayer(id);
  }

  return (
    <Ecran>
      <PageHeader
        title={
          <>
            <span className="block">Votre micro-entreprise</span>
            <span className="block font-brand italic">est prête à être créée.</span>
          </>
        }
      />

      <div className="flex flex-col items-center gap-4">
        <div
          ref={rail}
          onScroll={suivre}
          role="region"
          aria-label="Formules de création, faites glisser pour comparer"
          className="-mx-4 flex self-stretch snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-1 [scrollbar-width:none]"
        >
          {FORMULES.map((f, i) => (
            <div
              key={f.id}
              ref={(el) => {
                cartes.current[i] = el;
              }}
              className="flex w-5/6 shrink-0 snap-center"
            >
              <PlanCard
                className="w-full"
                tone={f.enAvant ? "highlight" : "neutral"}
                nameAs="h2"
                name={f.nom}
                price={f.prix}
                mention={`puis ${f.mensuel}, sans engagement`}
                badge={f.enAvant ? "Le plus choisi" : undefined}
                features={[
                  ...(f.renvoi
                    ? [
                        // « Tout de Start » ouvre le comparatif (specs 6.1), comme sur le web.
                        <Button
                          key="renvoi"
                          variant="link"
                          size="xs"
                          iconRight={<ChevronRight />}
                          className="h-auto p-0 text-label-md text-inherit no-underline"
                          onClick={() => setComparer(true)}
                        >
                          {f.renvoi}
                        </Button>,
                      ]
                    : []),
                  ...f.inclus,
                ]}
                action={
                  <Button size="lg" variant={f.enAvant ? "primary" : "outline"} onClick={() => choisir(f.id)}>
                    Choisir
                  </Button>
                }
              />
            </div>
          ))}
        </div>
        <CarouselDots active={visible + 1} count={FORMULES.length} />
        <span className="sr-only" aria-live="polite">
          {FORMULES[visible].nom}, formule {visible + 1} sur {FORMULES.length}
        </span>
        <Button size="lg" variant="secondary" iconLeft={<Scale />} className="w-full" onClick={() => setComparer(true)}>
          Comparer les formules
        </Button>
      </div>

      <Card variant="soft" size="sm">
        <ProcessSteps className="p-2">
          {ETAPES.map((etape, i) => (
            <ProcessStep
              key={etape.titre}
              number={i + 1}
              state={i === 0 ? "current" : "upcoming"}
              title={etape.titre}
              description={etape.detail}
            />
          ))}
        </ProcessSteps>
      </Card>

      <Alert
        variant="outline"
        icon={<CircleHelp />}
        layout="stacked"
        title="Une question avant de choisir ?"
        description="Délais, ACRE, garantie anti-rejet : tout est expliqué dans notre FAQ."
        action={
          <Button asChild variant="outline" size="sm">
            <a href="#">Consulter la FAQ</a>
          </Button>
        }
      />

      <Comparatif open={comparer} onOpenChange={setComparer} onChoisir={choisir} />
      <Paiement formuleId={aPayer} onOpenChange={(open) => !open && setAPayer(null)} />
    </Ecran>
  );
}
