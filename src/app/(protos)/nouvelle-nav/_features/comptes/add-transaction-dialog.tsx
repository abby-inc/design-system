"use client";

import { useState } from "react";
import { Paperclip, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Empty, EmptyActions, EmptyContent, EmptyDescription } from "@/components/ui/empty";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Item, ItemActions, ItemContent, ItemMedia, ItemTitle } from "@/components/ui/item";
import { actions } from "../../_data/store";
import { CategoryField } from "./category-picker";
import { Chips } from "../../_ui/chips";

const today = () => new Date().toISOString().slice(0, 10);

/** Ajout manuel (compte manuel uniquement, règle 1). */
export function AddTransactionDialog({
  accountId,
  open,
  onOpenChange,
}: {
  accountId: string;
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const [direction, setDirection] = useState<"in" | "out">("out");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(today());
  const [label, setLabel] = useState("");
  const [category, setCategory] = useState("");
  const [hasReceipt, setHasReceipt] = useState(false);
  const [loading, setLoading] = useState(false);
  const [tried, setTried] = useState(false);

  const value = Number(amount.replace(",", "."));
  const errors = {
    amount: tried && !(value > 0) ? "Indiquez un montant supérieur à 0" : undefined,
    label: tried && !label.trim() ? "Indiquez un libellé, par exemple « Vente marché »" : undefined,
  };

  const reset = () => {
    setDirection("out");
    setAmount("");
    setDate(today());
    setLabel("");
    setCategory("");
    setHasReceipt(false);
    setTried(false);
  };

  const submit = async () => {
    setTried(true);
    if (!(value > 0) || !label.trim()) return;
    setLoading(true);
    const ok = await actions.addManualTransaction(accountId, {
      direction,
      amount: value,
      date: new Date(`${date}T12:00:00`).toISOString(),
      label,
      category: category || undefined,
      hasReceipt,
    });
    setLoading(false);
    if (ok) {
      reset();
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Ajouter une transaction</DialogTitle>
        <DialogDescription>Elle part dans votre compta dès que vous l’enregistrez.</DialogDescription>
        <DialogBody>
          <Chips
            legend="Type"
            options={[
              { value: "out", label: "Sortie" },
              { value: "in", label: "Entrée" },
            ]}
            value={direction}
            onChange={setDirection}
          />
          <div className="grid grid-cols-2 gap-4">
            <Field label="Montant" required error={errors.amount}>
              <Input inputMode="decimal" placeholder="0,00" append="€" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </Field>
            <Field label="Date" required>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </Field>
          </div>
          <Field label="Libellé" required error={errors.label}>
            <Input placeholder={direction === "in" ? "Vente marché du samedi" : "Achat fournitures"} value={label} onChange={(e) => setLabel(e.target.value)} />
          </Field>
          <Field label="Catégorie" hint="Facultatif : vous pourrez la choisir plus tard.">
            <CategoryField value={category || undefined} onChange={setCategory} />
          </Field>
          {hasReceipt ? (
            <Item variant="muted" align="center">
              <ItemMedia>
                <Paperclip aria-hidden className="icon-md" />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>justificatif.pdf</ItemTitle>
              </ItemContent>
              <ItemActions>
                <Button variant="ghost" size="sm" onClick={() => setHasReceipt(false)}>
                  Retirer
                </Button>
              </ItemActions>
            </Item>
          ) : (
            <Empty variant="dashed" className="p-4">
              <EmptyContent>
                <EmptyDescription>Justificatif facultatif (photo ou PDF)</EmptyDescription>
              </EmptyContent>
              <EmptyActions>
                <Button variant="outline" size="sm" iconLeft={<Upload />} onClick={() => setHasReceipt(true)}>
                  Ajouter un justificatif
                </Button>
              </EmptyActions>
            </Empty>
          )}
        </DialogBody>
        <DialogFooter>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button loading={loading} onClick={submit}>
            Enregistrer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
