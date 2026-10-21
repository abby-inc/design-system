"use client";

import { useState } from "react";
import { ChevronRight, CircleHelp } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PlanCard } from "@/components/ui/plan-card";
import { ProcessStep, ProcessSteps } from "@/components/ui/process-step";
import { Comparatif } from "../_components/comparatif";
import { Ecran } from "../_components/ecran";
import { Paiement } from "../_components/paiement";
import { ETAPES_CREATION as ETAPES, FORMULES, type FormuleId } from "../_lib/formules";
import { useParcours } from "../_lib/parcours";
import { useMobile } from "../_lib/proto";


// Specs 6.1 · Formules (parcours D), d'après le Figma (277:39982 et 295:45754), avec le comparatif (6.2) et le
// paiement (6.3) par-dessus. Composants du DS : PageHeader, Process Steps, Plan Card, Alert, Button.
export default function Formules() {
  const { modifier } = useParcours();
  const mobile = useMobile();
  const [comparer, setComparer] = useState(false);
  const [aPayer, setAPayer] = useState<FormuleId | null>(null);

  function choisir(id: FormuleId) {
    modifier({ formule: id });
    setComparer(false);
    setAPayer(id);
  }

  // Mobile : la formule mise en avant passe en premier (Figma mobile).
  const ordre = mobile ? [...FORMULES].sort((a, b) => Number(Boolean(b.enAvant)) - Number(Boolean(a.enAvant))) : FORMULES;

  const lienComparer = (
    <Button variant={mobile ? "outline" : "link"} onClick={() => setComparer(true)}>
      Comparer les formules
    </Button>
  );

  return (
    <Ecran gabarit="offre" titre="Votre micro-entreprise" titreAccent="est prête à être créée." retour="situation" actions={lienComparer}>
      {/* Template Offer : trois colonnes sur ordinateur ; les étapes et la FAQ prennent toute la largeur. */}
      <Card variant="soft" size="sm" className="ob-monte @3xl:col-span-3">
        <ProcessSteps className="p-2 md:flex-row">
          {ETAPES.map((etape, i) => (
            <ProcessStep
              key={etape.titre}
              number={i + 1}
              state={i === 0 ? "current" : "upcoming"}
              title={etape.titre}
              description={etape.detail}
              className="md:flex-1"
            />
          ))}
        </ProcessSteps>
      </Card>

      {ordre.map((f, i) => (
        <PlanCard
          key={f.id}
          style={{ "--ob-i": i + 1 } as React.CSSProperties}
          className="ob-monte"
          tone={f.enAvant ? "highlight" : "neutral"}
          nameAs="h2"
          name={f.nom}
          price={f.prix}
          mention={`puis ${f.mensuel}, sans engagement`}
          badge={f.enAvant ? "Le plus choisi" : undefined}
          features={[
            ...(f.renvoi
              ? [
                  // « Tout de Start » ouvre le comparatif (specs 6.1).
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
            <Button variant={f.enAvant ? "primary" : "outline"} onClick={() => choisir(f.id)}>
              Choisir
            </Button>
          }
        />
      ))}

      <Alert
        className="@3xl:col-span-3"
        variant="outline"
        icon={<CircleHelp />}
        layout={mobile ? "stacked" : "inline"}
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
