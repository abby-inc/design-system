"use client";

import { ChevronRight, Lock, Plus } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Separator } from "@/components/ui/separator";
import { CARD_PLANS } from "../../../_backend/banking";
import { actions } from "../../../_data/store";
import type { Card as BankCard, CardContract } from "../../../_data/types";
import { dateFr, euros } from "../format";
import { CardStatusBadge, CardVisual, isClickable, masked, remainingSentence, useNow } from "./shared";

/** Vue Cartes, contrat actif (§3) : en-tête de contrat, cartes, limite, paramètres. Bandeau Basique au plan free. */
export function CardsView({
  contract,
  free,
  plural,
  onOpenContract,
  onOpenCard,
  onOpenLimit,
  onOpenSettings,
  onOrderPhysical,
}: {
  contract: CardContract;
  free: boolean;
  plural: boolean;
  onOpenContract: () => void;
  onOpenCard: (id: string) => void;
  onOpenLimit: () => void;
  onOpenSettings: () => void;
  onOrderPhysical: () => void;
}) {
  const now = useNow(60_000);
  const hasPhysical = contract.cards.some((c) => c.kind === "physical");
  const ratio = contract.limit.amount > 0 ? Math.min(1, contract.spent / contract.limit.amount) : 0;
  // Cartes dans l'ordre : virtuelle d'abord.
  const cards = [...contract.cards].sort((a, b) => (a.kind === b.kind ? 0 : a.kind === "virtual" ? -1 : 1));

  return (
    <div className="mx-auto flex w-full max-w-157.5 flex-col gap-4">
      {free && (
        <Alert
          tone="info"
          title="Vous êtes passé au plan Basique"
          description="Votre compte pro, vos cartes et vos virements restent actifs mais certaines fonctionnalités sont restreintes."
          action={
            <Button size="sm" onClick={() => actions.setPlan("start")}>
              Passez au plan Start
            </Button>
          }
        />
      )}

      <div className="flex items-baseline gap-3 px-1">
        <h2 className="text-heading-sm text-foreground">Contrat {CARD_PLANS[contract.plan].label}</h2>
        <Button variant="link" size="sm" onClick={onOpenContract}>
          Voir en détail
        </Button>
      </div>

      <Card className="gap-1 p-2">
        {cards.map((card) => (
          <CardRow key={card.id} card={card} contract={contract} onOpen={() => onOpenCard(card.id)} />
        ))}
        {!hasPhysical && (
          <>
            <Separator spacing="none" className="mx-2" />
            {free ? (
              <div aria-disabled className="flex items-center gap-2 px-4 py-3 text-label-md text-muted-foreground [&_svg]:icon-md">
                <Lock aria-hidden />
                Carte physique disponible avec le plan Start
              </div>
            ) : (
              <Button variant="ghost" className="justify-start self-start" iconLeft={<Plus />} onClick={onOrderPhysical}>
                Commander une carte physique
              </Button>
            )}
          </>
        )}
      </Card>

      <Card className="gap-3 px-6 py-4">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-label-lg text-foreground">{plural ? "Limite de dépenses des cartes" : "Limite de dépenses de la carte"}</h3>
          <Button variant="secondary" size="sm" onClick={onOpenLimit}>
            Modifier
          </Button>
        </div>
        <p className="text-label-md text-foreground">
          {euros(contract.spent)} / {euros(contract.limit.amount)}
        </p>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={contract.limit.amount}
          aria-valuenow={contract.spent}
          aria-label="Dépenses sur la limite"
          className="h-2 w-full overflow-hidden rounded-full bg-muted"
        >
          <div className="h-full rounded-full bg-primary" style={{ width: `${ratio * 100}%` }} />
        </div>
        <p className="text-body-sm text-muted-foreground">{remainingSentence(contract, now)}</p>
      </Card>

      <Item asChild variant="outline" align="center" className="px-6">
        <button type="button" onClick={onOpenSettings}>
          <ItemContent>
            <ItemTitle className="text-label-lg">{plural ? "Paramètres des cartes" : "Paramètres de la carte"}</ItemTitle>
            <ItemDescription>Paiement en ligne, retraits aux distributeurs automatiques…</ItemDescription>
          </ItemContent>
          <ItemActions>
            <ChevronRight aria-hidden className="text-muted-foreground" />
          </ItemActions>
        </button>
      </Item>
    </div>
  );
}

function CardRow({ card, contract, onOpen }: { card: BankCard; contract: CardContract; onOpen: () => void }) {
  const clickable = isClickable(card);
  const body = (
    <>
      <ItemMedia>
        <CardVisual plan={contract.plan} size="thumb" locked={card.status === "blocked" || card.status === "canceled"} />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>{masked(card.last4)}</ItemTitle>
        <ItemDescription>{card.kind === "virtual" ? "Carte virtuelle" : "Carte physique"}</ItemDescription>
      </ItemContent>
      <ItemActions>
        <span className="flex flex-col items-end gap-1">
          <CardStatusBadge card={card} />
          {card.status === "to_activate" && card.deliveryDate && (
            <span className="text-body-xs text-muted-foreground">Livraison prévue le {dateFr(card.deliveryDate)}</span>
          )}
        </span>
        {clickable && <ChevronRight aria-hidden className="text-muted-foreground" />}
      </ItemActions>
    </>
  );
  return clickable ? (
    <Item asChild align="center">
      <button type="button" onClick={onOpen}>
        {body}
      </button>
    </Item>
  ) : (
    <Item align="center">{body}</Item>
  );
}
