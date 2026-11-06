"use client";

import { useState, type ReactNode } from "react";
import { Ban, ChevronRight, Copy, Eye, Lock, LockOpen, Plus } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item";
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetTitle } from "@/components/ui/sheet";
import { ApiError } from "../../../_backend/client";
import { actions, toast, useDb } from "../../../_data/store";
import type { Card, CardContract } from "../../../_data/types";
import { requestConsent } from "../consent";
import { dateFr } from "../format";
import { CardStatusBadge, CardVisual, hasLivePhysical, masked, physicalOf, unlockDate, useNow, virtualOf } from "./shared";

/*
 * Panneaux de détail des cartes (D-9866, D-9862, D-9867, D-13345, D-9871, D-9872) et leurs modales :
 * voir les numéros, voir le PIN, « Que souhaitez-vous faire ? », blocage temporaire, opposition.
 */

const SWAN_SUPPORT = "https://support.swan.io/hc/fr/requests/new";

export function CardPanel({
  card,
  contract,
  free,
  onClose,
  onOrderPhysical,
  onVirtualOpposed,
}: {
  card: Card | null;
  contract: CardContract;
  free: boolean;
  onClose: () => void;
  onOrderPhysical: () => void;
  /** Opposition sur la virtuelle réussie : le contrat est annulé, la vue affiche la modale de résultat. */
  onVirtualOpposed: (both: boolean) => void;
}) {
  return (
    <Sheet open={!!card} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right">
        {card && (
          <Detail
            key={card.id}
            card={card}
            contract={contract}
            free={free}
            onClose={onClose}
            onOrderPhysical={onOrderPhysical}
            onVirtualOpposed={onVirtualOpposed}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

type Modal = null | "numbers" | "pin" | "choice" | "block" | "oppose";

function Detail({
  card,
  contract,
  free,
  onClose,
  onOrderPhysical,
  onVirtualOpposed,
}: {
  card: Card;
  contract: CardContract;
  free: boolean;
  onClose: () => void;
  onOrderPhysical: () => void;
  onVirtualOpposed: (both: boolean) => void;
}) {
  const db = useDb();
  const [step, setStep] = useState<"detail" | "activate">("detail");
  const [modal, setModal] = useState<Modal>(null);
  const [busy, setBusy] = useState(false);
  const physical = card.kind === "physical";
  const kindLabel = physical ? "Carte physique" : "Carte virtuelle";

  const withConsent = async (action: string, failure: string, then: () => void | Promise<unknown>) => {
    setBusy(true);
    const ok = await requestConsent(action);
    if (!ok) toast(failure, "destructive");
    else await then();
    setBusy(false);
  };

  const seeNumbers = () =>
    withConsent("Voir les numéros de la carte", "La consultation des numéros de la carte a échoué, veuillez recommencer", () => setModal("numbers"));
  const seePin = () => withConsent("Voir le code PIN", "La consultation du code PIN a échoué, veuillez recommencer", () => setModal("pin"));
  const unblock = () =>
    withConsent("Débloquer la carte", "Le déblocage de la carte a échoué, veuillez recommencer", () => actions.banking.unblockCard(card.id));

  if (step === "activate") return <Activation card={card} onBack={() => setStep("detail")} onDone={onClose} />;

  return (
    <>
      <SheetTitle>{kindLabel}</SheetTitle>
      <SheetDescription className="sr-only">Détail de la carte {masked(card.last4)}</SheetDescription>
      <SheetBody className="gap-6">
        <div className="flex items-center justify-between gap-3">
          <span className="text-label-md text-foreground">{db.banking!.holder.toUpperCase()}</span>
          <CardStatusBadge card={card} />
        </div>
        <div className="flex justify-center">
          <CardVisual plan={contract.plan} last4={card.last4} size="lg" locked={card.status === "blocked" || card.status === "canceled"} />
        </div>

        {card.status === "active" && (
          <div className="flex justify-center gap-8">
            <RoundAction icon={<Eye />} label={["Voir les", "numéros"]} disabled={busy} onClick={seeNumbers} />
            {physical && <RoundAction icon={<Lock />} label={["Voir le", "code PIN"]} disabled={busy} onClick={seePin} />}
            <RoundAction icon={<Ban />} label={["Bloquer", "la carte"]} disabled={busy} onClick={() => setModal("choice")} />
          </div>
        )}

        {card.status === "to_activate" && (
          <div className="flex flex-col gap-4">
            {card.deliveryDate && <p className="text-body-md text-foreground">Livraison prévue le {dateFr(card.deliveryDate)}</p>}
            {/* « Suivre le colis » masqué tant que l'API ne fournit pas l'URL de suivi (27/10). */}
            <div className="flex flex-col gap-1 rounded-2xl bg-muted p-4">
              <span className="text-label-md text-foreground">Adresse de livraison</span>
              <span className="text-body-sm text-muted-foreground">{card.address ?? db.banking!.companyAddress}</span>
            </div>
          </div>
        )}

        {card.status === "blocked" && <BlockedNotice card={card} busy={busy} onUnblock={unblock} />}

        {card.status === "canceled" && <CanceledNotice card={card} free={free} />}
      </SheetBody>

      {card.status === "to_activate" && (
        <SheetFooter>
          <Button className="w-full" onClick={() => setStep("activate")}>
            Suivant
          </Button>
        </SheetFooter>
      )}
      {card.status === "canceled" && (
        <SheetFooter>
          {free ? (
            <Button className="w-full" onClick={() => actions.setPlan("start")}>
              Passer au plan Start
            </Button>
          ) : (
            <Button className="w-full" iconLeft={<Plus />} onClick={onOrderPhysical}>
              Commander une nouvelle carte
            </Button>
          )}
        </SheetFooter>
      )}

      {modal === "numbers" && <NumbersDialog card={card} onClose={onClose} />}
      {modal === "pin" && <PinDialog onClose={() => setModal(null)} />}
      {modal === "choice" && (
        <ChoiceDialog
          card={card}
          contract={contract}
          free={free}
          onCancel={() => setModal(null)}
          onBlock={() => setModal("block")}
          onOppose={() => setModal("oppose")}
        />
      )}
      {modal === "block" && <BlockDialog card={card} onCancel={() => setModal(null)} onDone={() => setModal(null)} />}
      {modal === "oppose" && (
        <OpposeDialog
          card={card}
          contract={contract}
          onCancel={() => setModal(null)}
          onDone={(both) => {
            setModal(null);
            onClose();
            if (!physical) onVirtualOpposed(both);
          }}
        />
      )}
    </>
  );
}

/** Action ronde : icône + libellé sur deux lignes. */
function RoundAction({ icon, label, disabled, onClick }: { icon: ReactNode; label: [string, string]; disabled?: boolean; onClick: () => void }) {
  return (
    <div className="flex w-20 flex-col items-center gap-2 text-center">
      <IconButton variant="secondary" size="lg" icon={icon} aria-label={label.join(" ")} disabled={disabled} onClick={onClick} />
      <span aria-hidden className="text-label-sm text-foreground">
        {label[0]}
        <br />
        {label[1]}
      </span>
    </div>
  );
}

// --- Encarts des états bloqué / annulé --------------------------------------------------------

function BlockedNotice({ card, busy, onUnblock }: { card: Card; busy: boolean; onUnblock: () => void }) {
  const now = useNow(5_000);
  const unblockButton = (
    <Button className="w-full" iconLeft={<LockOpen />} loading={busy} onClick={onUnblock}>
      Débloquer la carte
    </Button>
  );

  if (card.blockedBy === "swan") {
    return (
      <div className="flex flex-col gap-4">
        <Alert
          tone="warning"
          title="Cette carte a été bloquée par précaution"
          description="Notre partenaire bancaire a bloqué cette carte par sécurité. Vous ne pouvez pas la débloquer vous-même : notre équipe vous accompagne."
        />
        <Button variant="secondary" className="w-full" asChild>
          <a href={SWAN_SUPPORT} target="_blank" rel="noreferrer">
            Contacter le support
          </a>
        </Button>
      </div>
    );
  }

  if (card.blockedBy === "pin") {
    const waiting = card.pinUnlockAt && Date.parse(card.pinUnlockAt) > now;
    return waiting ? (
      <Alert
        tone="warning"
        title="Bloquée après 3 codes erronés"
        description={`Par sécurité, le déblocage n'est possible que 24h après la dernière tentative. Vous pourrez débloquer cette carte ${unlockDate(card.pinUnlockAt!)}.`}
      />
    ) : (
      <div className="flex flex-col gap-4">
        <Alert
          tone="warning"
          title="Vous pouvez débloquer cette carte"
          description="Le délai de 24 h est écoulé. Vous pouvez débloquer cette carte, après une confirmation par SMS."
        />
        {unblockButton}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <Alert
        tone="warning"
        title="Vous avez bloqué cette carte"
        description="Elle ne peut plus servir à payer. Vous pouvez la débloquer quand vous voulez : elle sera utilisable tout de suite après."
      />
      {unblockButton}
    </div>
  );
}

function CanceledNotice({ card, free }: { card: Card; free: boolean }) {
  if (card.canceledReason === "undelivered") {
    return (
      <Alert
        tone="destructive"
        title="Votre carte physique n'a pas pu être livrée"
        description={
          free
            ? "Votre carte physique n'a pas pu être livrée. Votre carte virtuelle reste active. Pour recevoir une nouvelle carte physique, passez au plan Start."
            : "Commandez une nouvelle carte pour la recevoir. Votre carte virtuelle reste utilisable en attendant."
        }
      />
    );
  }
  return (
    <Alert
      tone="destructive"
      title="Votre carte physique a été annulée"
      description={
        free
          ? "Après vérification, notre partenaire bancaire a confirmé un risque de fraude et a annulé votre carte physique. Votre carte virtuelle reste active. Pour recevoir une nouvelle carte physique, passez au plan Start."
          : "Après vérification, notre partenaire bancaire a confirmé un risque de fraude et a annulé votre carte physique. Votre carte virtuelle n'est pas concernée."
      }
    />
  );
}

// --- Activation ----------------------------------------------------------------------------------

function Activation({ card, onBack, onDone }: { card: Card; onBack: () => void; onDone: () => void }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string>();
  const [sending, setSending] = useState(false);
  // Texte d'erreur non spécifié (spec § Flous 15) : celui du backend simulé.
  const FORMAT_ERROR = "Saisissez les 10 chiffres inscrits au dos de votre carte";

  const submit = async () => {
    if (!/^\d{10}$/.test(value.trim())) {
      setError(FORMAT_ERROR);
      return;
    }
    setSending(true);
    const ok = await requestConsent("Activer la carte physique");
    if (!ok) {
      toast("L'activation de la carte a échoué, veuillez recommencer", "destructive");
      setSending(false);
      return;
    }
    try {
      await actions.banking.activateCard(card.id, value.trim());
      toast("Votre carte physique a été activée");
      onDone();
    } catch (e) {
      const field = e instanceof ApiError ? e.data?.identifier : undefined;
      if (typeof field === "string") setError(field);
      else toast("L'activation de la carte a échoué, veuillez recommencer", "destructive");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <SheetTitle>Activation de la carte physique</SheetTitle>
      <SheetDescription>Saisissez le numéro à 10 chiffres figurant au dos de votre carte.</SheetDescription>
      <SheetBody className="gap-6">
        <div aria-hidden className="flex h-50 w-full max-w-80 flex-col justify-end self-center rounded-2xl bg-muted p-5 inset-ring inset-ring-border">
          <div className="mb-auto -mx-5 mt-4 h-10 bg-foreground/80" />
          <span className="text-label-md text-foreground">Identifier : ••••••••••</span>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <Field label="Identifiant" error={error}>
            <Input
              value={value}
              placeholder="Saisissez l'identifiant"
              inputMode="numeric"
              maxLength={10}
              autoComplete="off"
              onChange={(e) => {
                setValue(e.target.value);
                setError(undefined);
              }}
            />
          </Field>
        </form>
      </SheetBody>
      <SheetFooter>
        <Button variant="secondary" disabled={sending} onClick={onBack}>
          Retour
        </Button>
        <Button loading={sending} onClick={submit}>
          Activer la carte
        </Button>
      </SheetFooter>
    </>
  );
}

// --- Modales -------------------------------------------------------------------------------------

/** Numéros fictifs : dans le produit, contenu Swan (iframe), jamais reconstruit par Abby ; fenêtre de 5 min. */
function NumbersDialog({ card, onClose }: { card: Card; onClose: () => void }) {
  const rows = [
    { label: "Numéro de carte", value: `5355 8312 4471 ${card.last4}` },
    { label: "Date d'expiration", value: "09/29" },
    { label: "CVV", value: "481" },
  ];
  const copy = (v: string) => {
    void navigator.clipboard?.writeText(v.replace(/\s/g, "")).catch(() => undefined);
    toast("Copié avec succès");
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogTitle>{masked(card.last4)}</DialogTitle>
        <DialogDescription className="sr-only">Numéros de la carte, affichés par notre partenaire Swan</DialogDescription>
        <DialogBody>
          {rows.map((r) => (
            <div key={r.label} className="flex items-center justify-between gap-4 rounded-2xl bg-muted p-4">
              <div className="flex flex-col">
                <span className="text-body-sm text-muted-foreground">{r.label}</span>
                <span className="text-label-lg text-foreground">{r.value}</span>
              </div>
              <IconButton variant="ghost" size="sm" icon={<Copy />} aria-label={`Copier : ${r.label}`} onClick={() => copy(r.value)} />
            </div>
          ))}
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}

/** Sur desktop, le PIN n'est jamais affiché : il s'affiche sur le téléphone après validation. */
function PinDialog({ onClose }: { onClose: () => void }) {
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogTitle>Voir le code PIN</DialogTitle>
        <DialogDescription>
          Poursuivez sur votre téléphone : le code PIN s&apos;y affiche après votre validation. Il n&apos;est jamais affiché sur ordinateur.
        </DialogDescription>
        <DialogFooter>
          <Button onClick={onClose}>J&apos;ai compris</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ChoiceDialog({
  card,
  contract,
  free,
  onCancel,
  onBlock,
  onOppose,
}: {
  card: Card;
  contract: CardContract;
  free: boolean;
  onCancel: () => void;
  onBlock: () => void;
  onOppose: () => void;
}) {
  const physical = card.kind === "physical";
  const both = hasLivePhysical(contract);
  const opposeText = physical
    ? "La carte physique est désactivée définitivement. Votre carte virtuelle reste active."
    : free
      ? both
        ? "Vos deux cartes sont désactivées définitivement. Pour en créer une nouvelle, il faudra passer au plan Start."
        : "Votre carte virtuelle sera désactivée définitivement. Pour en créer une nouvelle, il faudra passer au plan Start."
      : both
        ? "Vos deux cartes sont désactivées définitivement. Vous devrez créer une nouvelle carte."
        : "Votre carte virtuelle sera désactivée définitivement. Vous devrez créer une nouvelle carte.";

  return (
    <Dialog open onOpenChange={(o) => !o && onCancel()}>
      <DialogContent>
        <DialogTitle>Que souhaitez-vous faire ?</DialogTitle>
        <DialogDescription className="sr-only">Bloquer temporairement la carte ou faire opposition</DialogDescription>
        <ItemGroup>
          <Item asChild variant="outline" align="center">
            <button type="button" disabled={!physical} onClick={onBlock}>
              <ItemContent>
                <ItemTitle>Bloquer temporairement</ItemTitle>
                <ItemDescription>
                  {physical ? "Les paiements sont suspendus. Vous pouvez débloquer la carte à tout moment." : "Possible uniquement sur la carte physique."}
                </ItemDescription>
              </ItemContent>
              <ItemActions>
                <ChevronRight aria-hidden className="text-muted-foreground" />
              </ItemActions>
            </button>
          </Item>
          <Item asChild variant="outline" align="center">
            <button type="button" onClick={onOppose}>
              <ItemContent>
                <ItemTitle>Faire opposition</ItemTitle>
                <ItemDescription>{opposeText}</ItemDescription>
              </ItemContent>
              <ItemActions>
                <ChevronRight aria-hidden className="text-muted-foreground" />
              </ItemActions>
            </button>
          </Item>
        </ItemGroup>
      </DialogContent>
    </Dialog>
  );
}

function BlockDialog({ card, onCancel, onDone }: { card: Card; onCancel: () => void; onDone: () => void }) {
  const [sending, setSending] = useState(false);
  const submit = async () => {
    setSending(true);
    // Sans SCA : blocage immédiat, toast du store.
    const res = await actions.banking.blockCard(card.id);
    setSending(false);
    if (res) onDone();
  };
  return (
    <Dialog open onOpenChange={(o) => !o && !sending && onCancel()}>
      <DialogContent>
        <DialogTitle>Bloquer temporairement la carte ?</DialogTitle>
        <DialogDescription>Les paiements sont suspendus. Vous pouvez débloquer la carte à tout moment.</DialogDescription>
        <DialogFooter>
          <Button variant="secondary" disabled={sending} onClick={onCancel}>
            Annuler
          </Button>
          <Button loading={sending} onClick={submit}>
            Bloquer la carte
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function OpposeDialog({
  card,
  contract,
  onCancel,
  onDone,
}: {
  card: Card;
  contract: CardContract;
  onCancel: () => void;
  onDone: (both: boolean) => void;
}) {
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);
  const [sending, setSending] = useState(false);
  const physical = card.kind === "physical";
  const both = !physical && hasLivePhysical(contract);
  const virtual = virtualOf(contract);
  const phys = physicalOf(contract);

  const submit = async () => {
    // Correspondance exacte, en majuscules ; les espaces autour sont tolérés.
    if (value.trim() !== "OPPOSITION") {
      setError(true);
      return;
    }
    setSending(true);
    // Sans SCA. Échec : la confirmation reste ouverte (toast du store).
    const res = await actions.banking.opposeCard(card.id, physical);
    setSending(false);
    if (res) onDone(both);
  };

  return (
    <Dialog open onOpenChange={(o) => !o && !sending && onCancel()}>
      <DialogContent>
        <DialogTitle>Faire opposition ?</DialogTitle>
        <DialogDescription className="sr-only">Confirmer l&apos;opposition sur la carte {masked(card.last4)}</DialogDescription>
        <DialogBody>
          {physical ? (
            <Alert
              tone="neutral"
              title="Ce qui va se passer"
              description={`Cette carte ne pourra plus servir à payer. Vérifiez vos abonnements et vos cartes enregistrées sur Apple Pay/Google Pay avant de continuer. Votre carte virtuelle ${masked(virtual?.last4 ?? "")} continue de fonctionner normalement. Vous pouvez commander une nouvelle carte physique tout de suite, sans frais.`}
            />
          ) : both ? (
            <Alert
              tone="destructive"
              title="Votre carte physique sera aussi supprimée"
              description={`Vos deux cartes (${masked(card.last4)} et ${masked(phys?.last4 ?? "")}) seront définitivement bloquées. Vérifiez vos abonnements et vos cartes enregistrées sur Apple Pay/Google Pay avant de continuer.`}
            />
          ) : (
            <Alert
              tone="neutral"
              title="Ce qui va se passer"
              description="Cette carte ne pourra plus servir à payer. Vérifiez vos abonnements et vos cartes enregistrées sur Apple Pay/Google Pay avant de continuer."
            />
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
          >
            <Field label="Confirmation" required hint="Saisir OPPOSITION pour confirmer" error={error ? "Saisissez OPPOSITION pour confirmer" : undefined}>
              <Input
                value={value}
                autoComplete="off"
                onChange={(e) => {
                  setValue(e.target.value);
                  setError(false);
                }}
              />
            </Field>
          </form>
        </DialogBody>
        <DialogFooter>
          <Button variant="secondary" disabled={sending} onClick={onCancel}>
            Annuler
          </Button>
          <Button tone="destructive" loading={sending} onClick={submit}>
            Faire opposition
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
