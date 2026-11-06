"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { actions, useDb } from "../../../_data/store";
import { CardPanel } from "./card-panel";
import { CardsView } from "./cards-view";
import { ContractPanel } from "./contract-panel";
import { NoCardEmpty, SwanCanceledEmpty, TerminatedEmpty } from "./empty-states";
import { LimitPanel } from "./limit-panel";
import { OrderTunnel } from "./order-tunnel";
import { SettingsPanel } from "./settings-panel";
import { hasLivePhysical, useNow } from "./shared";

/*
 * Onglet Cartes du compte pro (docs/sujets/nouvelle-nav/compte-pro-cartes.md), sous l'en-tête de compte.
 * Choix de l'écran (§0.5) : aucune carte → annulé par Swan → résilié (carence de 30 j) → vue Cartes.
 * Plan free = « Basique » de la spec : commande bloquée, bandeau, empty state d'upgrade.
 */

type Panel = null | { kind: "contract" } | { kind: "limit" } | { kind: "settings" } | { kind: "card"; id: string };

export function CardsTab() {
  const db = useDb();
  const now = useNow(60_000);
  const [panel, setPanel] = useState<Panel>(null);
  const [tunnel, setTunnel] = useState<null | "initial" | "physical">(null);
  const [opposed, setOpposed] = useState<null | { both: boolean }>(null);

  const banking = db.banking;
  if (!banking) return null;

  const free = db.plan.tier === "free";
  const contract = banking.contract;
  const close = () => setPanel(null);
  const order = () => setTunnel("initial");

  let screen;
  if (banking.contractState === "active" && contract) {
    const plural = hasLivePhysical(contract);
    const card = panel?.kind === "card" ? (contract.cards.find((c) => c.id === panel.id) ?? null) : null;
    screen = (
      <>
        <CardsView
          contract={contract}
          free={free}
          plural={plural}
          onOpenContract={() => setPanel({ kind: "contract" })}
          onOpenCard={(id) => setPanel({ kind: "card", id })}
          onOpenLimit={() => setPanel({ kind: "limit" })}
          onOpenSettings={() => setPanel({ kind: "settings" })}
          onOrderPhysical={() => setTunnel("physical")}
        />
        <ContractPanel contract={contract} open={panel?.kind === "contract"} onClose={close} />
        <LimitPanel contract={contract} plural={plural} open={panel?.kind === "limit"} onClose={close} />
        <SettingsPanel contract={contract} plural={plural} withPhysical={plural} open={panel?.kind === "settings"} onClose={close} />
        <CardPanel
          card={card}
          contract={contract}
          free={free}
          onClose={close}
          onOrderPhysical={() => {
            close();
            setTunnel("physical");
          }}
          onVirtualOpposed={(both) => setOpposed({ both })}
        />
      </>
    );
  } else if (banking.contractState === "swan_canceled") {
    screen = <SwanCanceledEmpty both={!!banking.swanCanceledBoth} free={free} onOrder={order} />;
  } else if (banking.contractState === "terminated" && banking.terminatedUntil && Date.parse(banking.terminatedUntil) > now) {
    screen = <TerminatedEmpty until={banking.terminatedUntil} />;
  } else {
    screen = <NoCardEmpty free={free} onOrder={order} />;
  }

  return (
    <>
      {screen}
      <OrderTunnel mode={tunnel ?? "initial"} open={!!tunnel} onClose={() => setTunnel(null)} />
      {opposed && (
        <OppositionResult
          both={opposed.both}
          free={free}
          onClose={() => setOpposed(null)}
          onCreate={() => {
            setOpposed(null);
            order();
          }}
        />
      )}
    </>
  );
}

/** Modale de résultat après une opposition sur la virtuelle (§11.1, §14.5). */
function OppositionResult({ both, free, onClose, onCreate }: { both: boolean; free: boolean; onClose: () => void; onCreate: () => void }) {
  const title = both ? "Opposition réalisée sur vos cartes" : "Opposition réalisée sur votre carte virtuelle";
  const head = both
    ? "Vos cartes virtuelle et physique viennent d'être supprimées. Il n'est plus possible de les utiliser."
    : "Votre carte virtuelle vient d'être supprimée. Il n'est plus possible de l'utiliser.";
  const tail = free ? "Pour créer une nouvelle carte, passez au plan Start." : "Vous pouvez créer une nouvelle carte dès maintenant.";
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{`${head} ${tail}`}</DialogDescription>
        <DialogFooter>
          <Button variant="secondary" onClick={onClose}>
            Plus tard
          </Button>
          {free ? (
            <Button
              onClick={() => {
                onClose();
                void actions.setPlan("start");
              }}
            >
              Passez au plan Start
            </Button>
          ) : (
            <Button onClick={onCreate}>Créer une nouvelle carte</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
