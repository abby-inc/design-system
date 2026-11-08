"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Radio, RadioGroup } from "@/components/ui/radio";
import { Select, SelectItem } from "@/components/ui/select";
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetTitle } from "@/components/ui/sheet";
import { CARD_PLANS, defaultLimit } from "../../../_backend/banking";
import { actions, toast } from "../../../_data/store";
import type { CardContract, SpendingLimit } from "../../../_data/types";
import { requestConsent } from "../consent";
import { euros } from "../format";

/** Modifier la limite de dépenses (D-9863, D-13317, D-13319, D-13320). */
export function LimitPanel({
  contract,
  plural,
  open,
  onClose,
}: {
  contract: CardContract;
  plural: boolean;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="max-w-140">
        {open && <LimitForm contract={contract} plural={plural} onClose={onClose} />}
      </SheetContent>
    </Sheet>
  );
}

type Draft = Omit<SpendingLimit, "amount"> & { amount: string };

const WEEKDAYS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
const HOURS = Array.from({ length: 24 }, (_, h) => h);
const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
const hourLabel = (h: number) => `${String(h).padStart(2, "0")}:00`;
const parseAmount = (s: string) => Number(s.replace(/\s/g, "").replace(",", "."));
const toDraft = (l: SpendingLimit): Draft => ({ ...l, amount: String(l.amount) });

function LimitForm({ contract, plural, onClose }: { contract: CardContract; plural: boolean; onClose: () => void }) {
  const ceiling = CARD_PLANS[contract.plan].ceiling;
  const [d, setD] = useState<Draft>(() => toDraft(contract.limit));
  const [sending, setSending] = useState(false);
  const set = (patch: Partial<Draft>) => setD((x) => ({ ...x, ...patch }));

  const amount = parseAmount(d.amount);
  const above = amount > ceiling;
  // Limite à 0 € : erreur spécifique non trouvée (T-5832), texte du backend simulé.
  const zero = d.amount.trim() !== "" && !(amount > 0);
  const empty = d.amount.trim() === "";
  const def = defaultLimit(contract.plan);
  const isDefault = d.kind === "rolling" && d.rollingPeriod === "month" && amount === def.amount;

  const save = async () => {
    if (above || zero || empty || Number.isNaN(amount)) return;
    setSending(true);
    const ok = await requestConsent(plural ? "Modifier la limite de dépenses des cartes" : "Modifier la limite de dépenses de la carte");
    if (!ok) {
      toast(
        plural
          ? "La limite de dépenses des cartes n'a pas été mise à jour, veuillez recommencer"
          : "La limite de dépenses de la carte n'a pas été mise à jour, veuillez recommencer",
        "destructive",
      );
    } else {
      await actions.banking.updateLimit({ ...d, amount }, plural);
    }
    setSending(false);
    // Retour sur la vue Cartes, panneau fermé, le toast dit le résultat.
    onClose();
  };

  return (
    <>
      <SheetTitle>{plural ? "Limite de dépenses des cartes" : "Limite de dépenses de la carte"}</SheetTitle>
      <SheetDescription className="sr-only">Montant et réinitialisation de la limite</SheetDescription>
      <SheetBody className="gap-6">
        <Field
          label="Montant du plafond de dépenses"
          hint={`${euros(ceiling)} maximum`}
          error={above ? `${euros(ceiling)} maximum` : zero ? "La limite doit être supérieure à 0 €" : undefined}
        >
          <Input value={d.amount} inputMode="numeric" append="€" onChange={(e) => set({ amount: e.target.value })} />
        </Field>

        <RadioGroup
          name="limit-kind"
          legend="Type de limite"
          value={d.kind}
          onValueChange={(v) => set({ kind: v as SpendingLimit["kind"] })}
        >
          {(
            [
              { value: "rolling", title: "Glissant", description: "Se réinitialise automatiquement en fonction du temps écoulé" },
              { value: "calendar", title: "Calendrier", description: "Se réinitialise à un moment précis" },
            ] as const
          ).map((o) => (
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

        {d.kind === "rolling" ? (
          <div className="flex flex-col gap-4">
            <Field label="Période">
              <Select
                value={d.rollingPeriod}
                onValueChange={(v) => set({ rollingPeriod: v as SpendingLimit["rollingPeriod"], rollingCount: 1 })}
              >
                <SelectItem value="day">Jour</SelectItem>
                <SelectItem value="week">Semaine</SelectItem>
                <SelectItem value="month">Mois</SelectItem>
              </Select>
            </Field>
            {d.rollingPeriod === "day" && (
              <Field
                label="Se réinitialise tous les"
                hint={d.rollingCount <= 1 ? "La limite sera réinitialisée tous les jours" : `La limite sera réinitialisée tous les ${d.rollingCount} jours`}
              >
                <Select value={String(d.rollingCount)} onValueChange={(v) => set({ rollingCount: Number(v) })}>
                  {range(30).map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n === 1 ? "1 jour" : `${n} jours`}
                    </SelectItem>
                  ))}
                </Select>
              </Field>
            )}
            {d.rollingPeriod === "week" && (
              <Field
                label="Se réinitialise toutes les"
                hint={
                  d.rollingCount <= 1
                    ? "La limite sera réinitialisée toutes les semaines"
                    : `La limite sera réinitialisée toutes les ${d.rollingCount} semaines`
                }
              >
                <Select value={String(d.rollingCount)} onValueChange={(v) => set({ rollingCount: Number(v) })}>
                  {range(4).map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n === 1 ? "1 semaine" : `${n} semaines`}
                    </SelectItem>
                  ))}
                </Select>
              </Field>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <Field label="Fréquence de réinitialisation">
              <Select
                value={d.calendarFrequency}
                onValueChange={(v) => set({ calendarFrequency: v as SpendingLimit["calendarFrequency"] })}
              >
                <SelectItem value="daily">Quotidien</SelectItem>
                <SelectItem value="weekly">Hebdomadaire</SelectItem>
                <SelectItem value="monthly">Mensuel</SelectItem>
              </Select>
            </Field>
            {d.calendarFrequency === "weekly" && (
              <Field label="Jour de réinitialisation">
                <Select value={String(d.weekday)} onValueChange={(v) => set({ weekday: Number(v) })}>
                  {WEEKDAYS.map((w, i) => (
                    <SelectItem key={w} value={String(i + 1)}>
                      {w}
                    </SelectItem>
                  ))}
                </Select>
              </Field>
            )}
            {d.calendarFrequency === "monthly" && (
              <Field label="Jour de réinitialisation" hint="Se réinitialise le dernier jour si ce jour n'existe pas">
                <Select value={String(d.monthDay)} onValueChange={(v) => set({ monthDay: Number(v) })}>
                  {range(31).map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n === 1 ? "1er" : String(n)}
                    </SelectItem>
                  ))}
                </Select>
              </Field>
            )}
            <Field label="Heure de réinitialisation" hint="Heure de Paris">
              <Select value={String(d.hour)} onValueChange={(v) => set({ hour: Number(v) })}>
                {HOURS.map((h) => (
                  <SelectItem key={h} value={String(h)}>
                    {hourLabel(h)}
                  </SelectItem>
                ))}
              </Select>
            </Field>
          </div>
        )}
      </SheetBody>
      <SheetFooter>
        <Button variant="link" className="mr-auto" disabled={isDefault || sending} onClick={() => setD(toDraft(def))}>
          Réinitialiser les paramètres
        </Button>
        <Button variant="secondary" disabled={sending} onClick={onClose}>
          Annuler
        </Button>
        <Button loading={sending} onClick={save}>
          Enregistrer
        </Button>
      </SheetFooter>
    </>
  );
}
