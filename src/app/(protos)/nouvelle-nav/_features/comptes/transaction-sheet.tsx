"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarClock, FileText, Lock, Paperclip, Sparkles, Upload } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Empty, EmptyActions, EmptyContent, EmptyDescription, EmptyTitle } from "@/components/ui/empty";
import { Field } from "@/components/ui/field";
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Select, SelectItem } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetTitle } from "@/components/ui/sheet";
import { formatDate } from "../../_data/format";
import { accountName } from "../../_data/selectors";
import { actions, useDb } from "../../_data/store";
import { CATEGORIES, type Transaction } from "../../_data/types";
import { routes } from "../../_layout/routes";
import { ProtoAmount } from "../../_ui/amount";

/** Détail d'une transaction (panneau latéral) : catégorie, justificatif, confirmation. */
export function TransactionSheet({ tx, onClose }: { tx: Transaction | null; onClose: () => void }) {
  return (
    <Sheet open={!!tx} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right">{tx && <Detail key={`${tx.id}-${tx.category ?? ""}`} tx={tx} onClose={onClose} />}</SheetContent>
    </Sheet>
  );
}

function Detail({ tx, onClose }: { tx: Transaction; onClose: () => void }) {
  const db = useDb();
  const account = db.accounts.find((a) => a.id === tx.accountId)!;
  const locked = db.plan.tier === "free" && account.type !== "manual";
  const invoice = db.invoices.find((i) => i.id === tx.invoiceId);
  const [category, setCategory] = useState(tx.category ?? tx.categorySuggested ?? "");
  const [loading, setLoading] = useState(false);

  const suggested = !tx.categoryConfirmed && tx.categorySuggested && category === tx.categorySuggested;
  const upcoming = tx.status === "upcoming";

  return (
    <>
      <SheetTitle>
        <ProtoAmount value={tx.amount} className="text-heading-lg" />
      </SheetTitle>
      <SheetDescription>
        {tx.label} · {formatDate(tx.date)} · {accountName(db, tx.accountId)}
      </SheetDescription>
      <SheetBody>
        {upcoming && (
          <Alert
            tone="info"
            icon={<CalendarClock />}
            title="Transaction à venir"
            description="Elle passera en comptabilisée quand le client aura payé la facture."
          />
        )}
        {invoice && (
          <Item asChild variant="outline" align="center">
            <Link href={routes.facture(invoice.id)}>
              <ItemMedia>
                <FileText aria-hidden className="icon-md" />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Facture {invoice.number}</ItemTitle>
                <ItemDescription>Voir la facture liée</ItemDescription>
              </ItemContent>
            </Link>
          </Item>
        )}

        {!upcoming && (
          <>
            <Separator spacing="none" />
            <Field
              label="Catégorie"
              hint={
                locked ? undefined : suggested ? (
                  <span className="inline-flex items-center gap-1">
                    <Sparkles aria-hidden className="icon-xs" /> Suggestion d’Abby, à confirmer
                  </span>
                ) : tx.categoryConfirmed ? (
                  "Catégorie confirmée"
                ) : undefined
              }
              disabled={locked}
            >
              <Select value={category} onValueChange={setCategory} placeholder="Choisir une catégorie" iconLeft={locked ? <Lock /> : undefined}>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </Select>
            </Field>
            {locked && (
              <Alert
                tone="highlight"
                icon={<Lock />}
                title="Disponible avec Pro"
                description="Catégoriser les transactions de ton compte pro ou de ta banque connectée demande le plan Pro. Le compte en saisie manuelle reste gratuit."
                action={
                  <Button variant="outline" size="sm" onClick={() => actions.setPlan("pro")}>
                    Passer à Pro
                  </Button>
                }
              />
            )}

            <Separator spacing="none" />
            <p className="text-label-md text-foreground">Justificatif</p>
            {tx.hasReceipt ? (
              <Item variant="muted" align="center">
                <ItemMedia>
                  <Paperclip aria-hidden className="icon-md" />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>justificatif.pdf</ItemTitle>
                  <ItemDescription>Déposé</ItemDescription>
                </ItemContent>
              </Item>
            ) : (
              <Empty variant="dashed">
                <EmptyContent>
                  <EmptyTitle>Aucun justificatif</EmptyTitle>
                  <EmptyDescription>Dépose une photo ou un PDF du ticket ou de la facture.</EmptyDescription>
                </EmptyContent>
                <EmptyActions>
                  <Button variant="outline" size="sm" iconLeft={<Upload />} onClick={() => actions.attachReceipt(tx.id)}>
                    Déposer un justificatif
                  </Button>
                </EmptyActions>
              </Empty>
            )}
          </>
        )}
      </SheetBody>
      <SheetFooter>
        <Button variant="secondary" onClick={onClose}>
          Fermer
        </Button>
        {!upcoming && !locked && (
          <Button
            loading={loading}
            disabled={!category || (tx.categoryConfirmed && category === tx.category)}
            onClick={async () => {
              setLoading(true);
              const ok = await actions.setCategory(tx.id, category);
              setLoading(false);
              if (ok) onClose();
            }}
          >
            Confirmer
          </Button>
        )}
      </SheetFooter>
    </>
  );
}
