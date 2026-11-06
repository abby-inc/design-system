"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyActions, EmptyContent, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { actions, toast } from "../../../_data/store";
import { longDateParis, TwoCardsIllustration } from "./shared";

/** Écrans sans contrat actif : aucune carte (§1, §14.2), annulé par Swan (§10.4, §14.6), résilié (§12.3). */

function Frame({ title, description, action }: { title: string; description: string; action: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-170 py-10">
      <Empty>
        <EmptyMedia>
          <TwoCardsIllustration />
        </EmptyMedia>
        <EmptyContent>
          <EmptyTitle as="h2" className="text-heading-md">
            {title}
          </EmptyTitle>
          <EmptyDescription>{description}</EmptyDescription>
        </EmptyContent>
        <EmptyActions>{action}</EmptyActions>
      </Empty>
    </div>
  );
}

const upgrade = (label: string) => <Button onClick={() => actions.setPlan("start")}>{label}</Button>;

export function NoCardEmpty({ free, onOrder }: { free: boolean; onOrder: () => void }) {
  return free ? (
    <Frame
      title="Créez votre carte avec le plan Start"
      description="Votre plan actuel n'inclut pas la création de carte. Passez au plan Start pour créer ou commander la vôtre."
      action={upgrade("Passez au plan Start")}
    />
  ) : (
    <Frame
      title="Votre carte pro, prête en quelques minutes"
      description="Payez en ligne et en boutique, suivez et plafonnez vos dépenses. Créée en un instant, utilisable tout de suite."
      action={<Button onClick={onOrder}>Créer ma carte</Button>}
    />
  );
}

export function SwanCanceledEmpty({ both, free, onOrder }: { both: boolean; free: boolean; onOrder: () => void }) {
  const title = both ? "Vos deux cartes ont été annulées" : "Votre carte a été annulée";
  const base = both
    ? "Notre partenaire bancaire a détecté un risque et a annulé vos deux cartes définitivement. Vos paiements récurrents ne passeront plus."
    : "Notre partenaire bancaire a détecté un risque et a annulé votre carte définitivement. Vos paiements récurrents ne passeront plus.";
  return free ? (
    <Frame title={title} description={`${base} Pour créer de nouvelles cartes, passez au plan Start.`} action={upgrade("Passer au plan Start")} />
  ) : (
    <Frame title={title} description={base} action={<Button onClick={onOrder}>{both ? "Recréer mes cartes" : "Recréer ma carte"}</Button>} />
  );
}

export function TerminatedEmpty({ until }: { until: string }) {
  return (
    <Frame
      title="Votre contrat a été résilié"
      description={`Vous pourrez créer une nouvelle carte à partir du ${longDateParis(until)}. Si vous en avez besoin avant cette date, contactez notre support.`}
      // Intercom Abby (pas le support Swan) : simulé par un toast dans le prototype.
      action={
        <Button variant="secondary" onClick={() => toast("Ouverture du support Abby (Intercom)", "info")}>
          Contacter le support
        </Button>
      }
    />
  );
}
