"use client";

import { useState } from "react";
import { ChevronRight, CreditCard, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Radio, RadioGroup } from "@/components/ui/radio";
import { Select, SelectItem } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { CARD_PLANS } from "../../../_backend/banking";
import { actions, toast, useDb } from "../../../_data/store";
import type { CardPlan } from "../../../_data/types";
import { ProtoTunnel } from "../../../_ui/tunnel";
import { requestConsent } from "../consent";
import { CardVisual, PerkList, PlanSummary } from "./shared";

/*
 * Tunnels de commande (D-9859, D-9861, D-9860, D-13264).
 * - initial : formule → type → récap (virtuelle), ou formule → type → adresse → PIN → récap (virtuelle + physique) ;
 * - physical : adresse → PIN → récap, formule figée (carte complémentaire, ou après une annulation Swan).
 * Une SCA unique couvre la commande (et le choix du PIN).
 */

type Step = "plan" | "type" | "address" | "pin" | "recap";
type Address = { street: string; complement: string; city: string; postalCode: string; country: string };

const COUNTRIES = ["France", "Belgique", "Luxembourg", "Monaco", "Suisse"];
const TITLES: Record<Step, string> = {
  plan: "Choisissez votre formule",
  type: "Quel type de carte voulez-vous ?",
  address: "Votre adresse de livraison",
  pin: "Vous souhaitez choisir votre code PIN ?",
  recap: "Récapitulatif",
};

/** « 12 rue de l'Exemple, 75011 Paris » → champs pré-remplis. */
function parseAddress(s: string): Address {
  const m = s.match(/^(.*?),\s*(\d{5})\s+(.+)$/);
  return m
    ? { street: m[1], complement: "", city: m[3], postalCode: m[2], country: "France" }
    : { street: s, complement: "", city: "", postalCode: "", country: "France" };
}

/** « 223 avenue Général Leclerc, 54000 Nancy » */
function formatAddress(a: Address) {
  const parts = [a.street.trim(), a.complement.trim(), `${a.postalCode.trim()} ${a.city.trim()}`];
  if (a.country !== "France") parts.push(a.country);
  return parts.filter(Boolean).join(", ");
}

export function OrderTunnel({
  mode,
  open,
  onClose,
}: {
  mode: "initial" | "physical";
  open: boolean;
  onClose: () => void;
}) {
  return open ? <Tunnel key={mode} mode={mode} onClose={onClose} /> : null;
}

function Tunnel({ mode, onClose }: { mode: "initial" | "physical"; onClose: () => void }) {
  const db = useDb();
  const banking = db.banking!;
  const [step, setStep] = useState<Step>(mode === "initial" ? "plan" : "address");
  const [plan, setPlan] = useState<CardPlan>(banking.contract?.plan ?? "STANDARD");
  const [withPhysical, setWithPhysical] = useState(mode === "physical");
  const [address, setAddress] = useState<Address>(() => parseAddress(banking.companyAddress));
  const [choosePin, setChoosePin] = useState(true);
  // « Modifier » l'adresse depuis le récap : « Suivant » y revient directement, sans repasser par le PIN.
  const [editingFromRecap, setEditingFromRecap] = useState(false);
  const [sending, setSending] = useState(false);

  const back = () => {
    if (sending) return;
    switch (step) {
      case "plan":
        return onClose();
      case "type":
        return setStep("plan");
      case "address":
        if (editingFromRecap) {
          setEditingFromRecap(false);
          return setStep("recap");
        }
        return mode === "physical" ? onClose() : setStep("type");
      case "pin":
        return setStep("address");
      case "recap":
        return setStep(withPhysical ? "pin" : "type");
    }
  };

  const submit = async () => {
    setSending(true);
    const both = mode === "initial" && withPhysical;
    const failure =
      both ? "La commande de vos cartes n'a pu aboutir, veuillez recommencer" : "La commande de la carte n'a pu aboutir, veuillez recommencer";
    const ok = await requestConsent(mode === "physical" ? "Commander la carte physique" : "Commander la carte");
    if (!ok) {
      toast(failure, "destructive");
      setSending(false);
      onClose();
      return;
    }
    const where = formatAddress(address);
    if (mode === "physical") await actions.banking.orderPhysical({ address: where, choosePin });
    else await actions.banking.orderCard({ plan, withPhysical, address: withPhysical ? where : undefined, choosePin: withPhysical ? choosePin : undefined });
    setSending(false);
    // Succès comme échec : retour sur l'onglet (vue Cartes ou empty state), le toast dit le résultat.
    onClose();
  };

  return (
    <ProtoTunnel
      open
      title={TITLES[step]}
      onBack={back}
      onClose={onClose}
      locked={sending}
      width={step === "plan" ? "wide" : "narrow"}
    >
      {step === "plan" && (
        <PlanStep
          onChoose={(p) => {
            setPlan(p);
            setStep("type");
          }}
        />
      )}
      {step === "type" && (
        <TypeStep
          plan={plan}
          onChoose={(physical) => {
            setWithPhysical(physical);
            setStep(physical ? "address" : "recap");
          }}
        />
      )}
      {step === "address" && (
        <AddressStep
          initial={address}
          onCancel={onClose}
          onNext={(a) => {
            setAddress(a);
            if (editingFromRecap) {
              setEditingFromRecap(false);
              setStep("recap");
            } else setStep("pin");
          }}
        />
      )}
      {step === "pin" && <PinStep initial={choosePin} onCancel={onClose} onNext={(v) => {
        setChoosePin(v);
        setStep("recap");
      }} />}
      {step === "recap" && (
        <Recap
          plan={plan}
          address={withPhysical ? formatAddress(address) : undefined}
          sending={sending}
          onEditCard={
            mode === "initial"
              ? () => {
                  // Il faut refaire toutes les étapes.
                  setWithPhysical(false);
                  setStep("plan");
                }
              : undefined
          }
          onEditAddress={() => {
            setEditingFromRecap(true);
            setStep("address");
          }}
          onSubmit={submit}
        />
      )}
    </ProtoTunnel>
  );
}

// --- Étapes -------------------------------------------------------------------------------------

function PlanStep({ onChoose }: { onChoose: (p: CardPlan) => void }) {
  return (
    <div className="grid grid-cols-2 gap-6">
      {(["STANDARD", "PREMIUM"] as const).map((key) => {
        const p = CARD_PLANS[key];
        return (
          <div key={key} className="flex flex-col gap-4 rounded-2xl bg-card p-6 inset-ring inset-ring-border">
            <CardVisual plan={key} bare />
            <div className="flex flex-col gap-1">
              <span className="text-heading-sm text-foreground">{p.label}</span>
              <span className="text-label-lg text-foreground">{p.price}</span>
            </div>
            <Button className="w-full" onClick={() => onChoose(key)}>
              Choisir
            </Button>
            <Separator spacing="none" />
            <PerkList plan={key} />
          </div>
        );
      })}
    </div>
  );
}

function TypeStep({ plan, onChoose }: { plan: CardPlan; onChoose: (physical: boolean) => void }) {
  return (
    <div className="flex flex-col gap-6">
      <PlanSummary plan={plan} />
      <ItemGroup>
        <Item asChild variant="outline" align="center">
          <button type="button" onClick={() => onChoose(false)}>
            <ItemMedia>
              <DecorativeIcon icon={<Zap />} />
            </ItemMedia>
            <ItemContent>
              <span className="flex flex-wrap items-center gap-2">
                <ItemTitle>Carte virtuelle</ItemTitle>
                <Badge variant="soft" tone="info" size="sm">
                  Suffit à 82 % de nos utilisateurs
                </Badge>
              </span>
              <ItemDescription>Disponible immédiatement, pour tous vos paiements en ligne ou avec Apple Pay et Google Pay.</ItemDescription>
            </ItemContent>
            <ItemActions>
              <ChevronRight aria-hidden className="text-muted-foreground" />
            </ItemActions>
          </button>
        </Item>
        <Item asChild variant="outline" align="center">
          <button type="button" onClick={() => onChoose(true)}>
            <ItemMedia>
              <DecorativeIcon icon={<CreditCard />} />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Carte virtuelle+ physique</ItemTitle>
              <ItemDescription>
                Toutes les fonctionnalités d&apos;une carte virtuelle, ainsi qu&apos;une version physique livrée chez vous sous 5 jours ouvrés.
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <ChevronRight aria-hidden className="text-muted-foreground" />
            </ItemActions>
          </button>
        </Item>
      </ItemGroup>
    </div>
  );
}

function AddressStep({ initial, onCancel, onNext }: { initial: Address; onCancel: () => void; onNext: (a: Address) => void }) {
  const [a, setA] = useState(initial);
  const [tried, setTried] = useState(false);
  const set = (patch: Partial<Address>) => setA((x) => ({ ...x, ...patch }));
  // Messages de validation de l'adresse non spécifiés (spec § Flous 15) : message minimal.
  const missing = (v: string) => (tried && !v.trim() ? "Champ obligatoire" : undefined);
  const valid = a.street.trim() && a.city.trim() && a.postalCode.trim();

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        if (valid) onNext(a);
      }}
    >
      <div className="flex flex-col gap-4">
        <Field label="Adresse" required error={missing(a.street)}>
          <Input value={a.street} onChange={(e) => set({ street: e.target.value })} autoComplete="address-line1" />
        </Field>
        <Field label="Complément d'adresse">
          <Input value={a.complement} onChange={(e) => set({ complement: e.target.value })} autoComplete="address-line2" />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Ville" required error={missing(a.city)}>
            <Input value={a.city} onChange={(e) => set({ city: e.target.value })} autoComplete="address-level2" />
          </Field>
          <Field label="Code postal" required error={missing(a.postalCode)}>
            <Input value={a.postalCode} onChange={(e) => set({ postalCode: e.target.value })} autoComplete="postal-code" inputMode="numeric" />
          </Field>
        </div>
        <Field label="Pays" required>
          <Select value={a.country} onValueChange={(v) => set({ country: v })}>
            {COUNTRIES.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </Select>
        </Field>
      </div>
      <div className="flex justify-end gap-3">
        <Button variant="secondary" onClick={onCancel}>
          Annuler
        </Button>
        <Button type="submit">Suivant</Button>
      </div>
    </form>
  );
}

function PinStep({ initial, onCancel, onNext }: { initial: boolean; onCancel: () => void; onNext: (choose: boolean) => void }) {
  const [value, setValue] = useState(initial ? "choose" : "auto");
  const options = [
    { value: "choose", title: "Oui, je vais choisir mon code PIN", description: "Swan enverra un SMS pour définir le code." },
    { value: "auto", title: "Non, attribuez-moi un code PIN", description: "Swan attribue un code automatiquement." },
  ];
  return (
    <div className="flex flex-col gap-6">
      <RadioGroup name="card-pin" legend="Vous souhaitez choisir votre code PIN ?" hideLegend value={value} onValueChange={setValue}>
        {options.map((o) => (
          <Item key={o.value} asChild variant="outline">
            <label>
              <ItemMedia>
                <Radio value={o.value} />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{o.title}</ItemTitle>
                <ItemDescription>{o.description}</ItemDescription>
              </ItemContent>
            </label>
          </Item>
        ))}
      </RadioGroup>
      <div className="flex justify-end gap-3">
        <Button variant="secondary" onClick={onCancel}>
          Annuler
        </Button>
        <Button onClick={() => onNext(value === "choose")}>Suivant</Button>
      </div>
    </div>
  );
}

function Recap({
  plan,
  address,
  sending,
  onEditCard,
  onEditAddress,
  onSubmit,
}: {
  plan: CardPlan;
  address?: string;
  sending: boolean;
  onEditCard?: () => void;
  onEditAddress: () => void;
  onSubmit: () => void;
}) {
  return (
    <div className="flex flex-col gap-6">
      <PlanSummary plan={plan} />
      <section className="flex flex-col gap-3">
        <h2 className="text-label-lg text-foreground">Compris avec votre carte</h2>
        <PerkList plan={plan} icon="check" />
      </section>
      {address && (
        <section className="flex items-start justify-between gap-4 rounded-2xl p-4 inset-ring inset-ring-border">
          <div className="flex min-w-0 flex-col gap-1">
            <h2 className="text-label-md text-foreground">Adresse de livraison</h2>
            <p className="text-body-sm text-muted-foreground">{address}</p>
          </div>
          <Button variant="link" size="sm" disabled={sending} onClick={onEditAddress}>
            Modifier
          </Button>
        </section>
      )}
      <div className="flex justify-end gap-3">
        {onEditCard && (
          <Button variant="secondary" disabled={sending} onClick={onEditCard}>
            Modifier la carte
          </Button>
        )}
        <Button loading={sending} onClick={onSubmit}>
          Valider la création de carte
        </Button>
      </div>
    </div>
  );
}
