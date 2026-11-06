"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Download, FileText, Lock, Paperclip, Plus, Sparkles, Trash2, Upload } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { Empty, EmptyActions, EmptyContent, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Select, SelectItem } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetTitle } from "@/components/ui/sheet";
import { formatAmount, formatDate } from "../../_data/format";
import { canDoAccounting } from "../../_data/plans";
import { accountName, similarTransactions, splitsOf } from "../../_data/selectors";
import { actions, toast, useDb } from "../../_data/store";
import { CATEGORIES, PAYMENT_METHODS, VAT_RATES, type Split, type Transaction } from "../../_data/types";
import { routes } from "../../_layout/routes";
import { ProtoAmount } from "../../_ui/amount";
import { UpgradeDialog } from "./upgrade-dialog";

/**
 * Détail d'une transaction : toute la compta au même endroit (catégorie, ventilation, TVA, tiers, perso, justificatif).
 * Panneau à droite : la liste reste visible, et on passe à la précédente ou à la suivante sans fermer.
 */
export function TransactionPanel({
  tx,
  position,
  onClose,
  onNavigate,
}: {
  tx: Transaction | null;
  position?: { index: number; total: number; prev?: string; next?: string };
  onClose: () => void;
  onNavigate: (id: string) => void;
}) {
  return (
    <Sheet open={!!tx} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="max-w-140">
        {tx && (
          <Detail
            key={tx.id}
            tx={tx}
            position={position}
            onClose={onClose}
            onNavigate={onNavigate}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

type LineDraft = { category: string; amount: string; vat: string };
const NO_VAT = "none";
const vatOf = (v?: number) => (v === undefined ? NO_VAT : String(v));
const parse = (s: string) => Number(s.replace(/\s/g, "").replace(",", "."));
const round = (n: number) => Math.round(n * 100) / 100;

function Detail({
  tx,
  position,
  onClose,
  onNavigate,
}: {
  tx: Transaction;
  position?: { index: number; total: number; prev?: string; next?: string };
  onClose: () => void;
  onNavigate: (id: string) => void;
}) {
  const db = useDb();
  const account = db.accounts.find((a) => a.id === tx.accountId)!;
  const editable = canDoAccounting(db.plan.tier, account.type);
  const bank = account.type !== "manual";
  const invoice = db.invoices.find((i) => i.id === tx.invoiceId);
  const sign = Math.sign(tx.amount) || 1;
  const similar = similarTransactions(db.transactions, tx).filter((x) =>
    canDoAccounting(db.plan.tier, db.accounts.find((a) => a.id === x.accountId)?.type ?? "manual"),
  );

  const initial: LineDraft[] = splitsOf(tx).length
    ? splitsOf(tx).map((s) => ({ category: s.category, amount: String(Math.abs(s.amount)).replace(".", ","), vat: vatOf(s.vatRate) }))
    : [{ category: tx.categorySuggested ?? "", amount: String(Math.abs(tx.amount)).replace(".", ","), vat: vatOf(tx.vatRate) }];
  const [lines, setLines] = useState<LineDraft[]>(initial);
  const [personal, setPersonal] = useState(!!tx.personal);
  const [counterparty, setCounterparty] = useState(tx.counterparty ?? "");
  const [applySimilar, setApplySimilar] = useState(similar.length > 0);
  const [saving, setSaving] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  const split = lines.length > 1;
  const total = round(lines.reduce((s, l) => s + (parse(l.amount) || 0), 0));
  const rest = round(Math.abs(tx.amount) - total);
  const suggested = !tx.categoryConfirmed && !!tx.categorySuggested && lines[0].category === tx.categorySuggested;
  const valid = personal || (lines.every((l) => l.category) && (!split || rest === 0));

  const update = (i: number, patch: Partial<LineDraft>) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  const addLine = () =>
    setLines((ls) => {
      const used = ls.reduce((s, l) => s + (parse(l.amount) || 0), 0);
      const left = Math.max(0, round(Math.abs(tx.amount) - used));
      // Passer à 2 lignes : la première garde le montant restant, la nouvelle démarre vide.
      return [...ls, { category: "", amount: left ? String(left).replace(".", ",") : "", vat: ls[0]?.vat ?? NO_VAT }];
    });

  const save = async () => {
    setSaving(true);
    const splits: Split[] = personal
      ? []
      : lines.map((l) => ({
          category: l.category,
          amount: round(sign * (split ? parse(l.amount) : Math.abs(tx.amount))),
          vatRate: l.vat === NO_VAT ? undefined : Number(l.vat),
        }));
    const res = await actions.saveTransaction(tx.id, {
      splits,
      personal,
      counterparty: counterparty.trim() || undefined,
      applyToSimilar: !personal && applySimilar && similar.length > 0,
    });
    setSaving(false);
    if (!res) return;
    toast(res.applied ? `Transaction confirmée, et ${res.applied} similaire${res.applied > 1 ? "s" : ""}` : "Transaction confirmée");
    if (position?.next) onNavigate(position.next);
    else onClose();
  };

  return (
    <>
      <div className="flex items-center gap-2 pr-10">
        {position && position.total > 1 && (
          <>
            <IconButton size="sm" variant="ghost" icon={<ChevronLeft />} aria-label="Transaction précédente" disabled={!position.prev} onClick={() => position.prev && onNavigate(position.prev)} />
            <IconButton size="sm" variant="ghost" icon={<ChevronRight />} aria-label="Transaction suivante" disabled={!position.next} onClick={() => position.next && onNavigate(position.next)} />
            <span className="text-body-sm text-muted-foreground">
              {position.index + 1} sur {position.total}
            </span>
          </>
        )}
      </div>
      <SheetTitle>
        <ProtoAmount value={tx.amount} className="text-heading-lg" />
      </SheetTitle>
      <SheetDescription>{tx.label}</SheetDescription>

      <SheetBody>
        {/* Informations : celles de la banque sont verrouillées. */}
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-2xl p-4 inset-ring inset-ring-border">
          <Info label="Compte">{accountName(db, tx.accountId)}</Info>
          <Info label="Date">{formatDate(tx.date)}</Info>
          <Info label="Moyen de paiement">{tx.paymentMethod ? PAYMENT_METHODS[tx.paymentMethod] : "—"}</Info>
          <Info label="Type">{tx.amount > 0 ? "Recette" : "Dépense"}</Info>
          {bank && (
            <p className="col-span-2 flex items-center gap-1.5 text-body-xs text-muted-foreground">
              <Lock aria-hidden className="icon-xs" /> Transaction verrouillée : ces informations viennent de la banque.
            </p>
          )}
        </dl>

        {invoice && (
          <Item asChild variant="outline" align="center">
            <Link href={routes.facture(invoice.id)}>
              <ItemMedia>
                <FileText aria-hidden className="icon-md" />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Facture {invoice.number}</ItemTitle>
                <ItemDescription>Rapprochée de cette transaction</ItemDescription>
              </ItemContent>
              <ItemActions>
                <ChevronRight aria-hidden className="icon-md text-muted-foreground" />
              </ItemActions>
            </Link>
          </Item>
        )}

        <Separator spacing="none" />
        <h3 className="text-label-lg text-foreground">Comptabilité</h3>

        {!editable ? (
          <ReadOnly tx={tx} onUpgrade={() => setUpgradeOpen(true)} />
        ) : (
          <>
            <label className="flex items-start gap-3">
              <Checkbox checked={personal} onChange={(e) => setPersonal(e.target.checked)} className="mt-0.5" />
              <span className="flex flex-col">
                <span className="text-label-md text-foreground">Opération personnelle</span>
                <span className="text-body-sm text-muted-foreground">Elle reste dans la liste mais sort de ta compta et de tes livres.</span>
              </span>
            </label>

            {!personal && (
              <>
                <Field label={tx.amount > 0 ? "Client" : "Fournisseur"} hint="Facultatif">
                  <Input
                    value={counterparty}
                    onChange={(e) => setCounterparty(e.target.value)}
                    placeholder={tx.amount > 0 ? "Atelier Démo" : "Nom du fournisseur"}
                    list="tiers"
                  />
                </Field>
                <datalist id="tiers">
                  {db.contacts.map((c) => (
                    <option key={c.id} value={c.name} />
                  ))}
                </datalist>

                {suggested && (
                  <p className="flex items-center gap-1.5 text-body-sm text-highlight-text">
                    <Sparkles aria-hidden className="icon-sm" /> Abby propose « {tx.categorySuggested} ». Vérifie et confirme.
                  </p>
                )}

                <div className="flex flex-col gap-3">
                  {lines.map((l, i) => (
                    <div key={i} className="flex flex-col gap-3 rounded-2xl p-4 inset-ring inset-ring-border">
                      {split && (
                        <div className="flex items-center justify-between">
                          <span className="text-label-sm text-muted-foreground">Ventilation {i + 1}</span>
                          <IconButton size="xs" icon={<Trash2 />} aria-label={`Supprimer la ventilation ${i + 1}`} onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))} />
                        </div>
                      )}
                      <Field label="Catégorie">
                        <Select value={l.category} onValueChange={(v) => update(i, { category: v })} placeholder="Choisir une catégorie">
                          {CATEGORIES.map((c) => (
                            <SelectItem key={c} value={c}>
                              {c}
                            </SelectItem>
                          ))}
                        </Select>
                      </Field>
                      <div className="grid grid-cols-2 gap-3">
                        <Field label="Montant TTC">
                          {split ? (
                            <Input inputMode="decimal" append="€" value={l.amount} onChange={(e) => update(i, { amount: e.target.value })} />
                          ) : (
                            <Input value={formatAmount(Math.abs(tx.amount)).replace(" €", "")} append="€" readOnly />
                          )}
                        </Field>
                        <Field label="TVA">
                          <Select value={l.vat} onValueChange={(v) => update(i, { vat: v })}>
                            {VAT_RATES.map((r) => (
                              <SelectItem key={r} value={String(r)}>
                                {String(r).replace(".", ",")} %
                              </SelectItem>
                            ))}
                            <SelectItem value={NO_VAT}>Non renseignée</SelectItem>
                          </Select>
                        </Field>
                      </div>
                    </div>
                  ))}
                  {split && rest !== 0 && (
                    <Alert
                      tone="warning"
                      title="Différence entre le montant de la transaction et la ventilation"
                      description={`${rest > 0 ? "Reste à ventiler" : "Trop ventilé"} : ${formatAmount(Math.abs(rest))}`}
                    />
                  )}
                  <Button variant="ghost" size="sm" iconLeft={<Plus />} className="self-start" onClick={addLine}>
                    Ajouter une ventilation
                  </Button>
                </div>

                {similar.length > 0 && (
                  <label className="flex items-start gap-3 rounded-2xl bg-highlight-subtle p-4">
                    <Checkbox checked={applySimilar} onChange={(e) => setApplySimilar(e.target.checked)} className="mt-0.5" />
                    <span className="flex flex-col">
                      <span className="text-label-md text-foreground">
                        Appliquer aussi aux {similar.length} transaction{similar.length > 1 ? "s" : ""} similaire{similar.length > 1 ? "s" : ""}
                      </span>
                      <span className="text-body-sm text-muted-foreground">
                        Même marchand, pas encore catégorisée{similar.length > 1 ? "s" : ""} : {similar.slice(0, 2).map((s) => s.label).join(", ")}
                        {similar.length > 2 ? "…" : ""}
                      </span>
                    </span>
                  </label>
                )}
              </>
            )}
          </>
        )}

        <Separator spacing="none" />
        <Receipt tx={tx} editable={editable} onUpgrade={() => setUpgradeOpen(true)} />
      </SheetBody>

      <SheetFooter>
        {account.type === "manual" && (
          <Button
            variant="ghost"
            tone="destructive"
            iconLeft={<Trash2 />}
            className="mr-auto"
            onClick={async () => {
              if (await actions.deleteTransaction(tx.id)) onClose();
            }}
          >
            Supprimer
          </Button>
        )}
        <Button variant="secondary" onClick={onClose}>
          Fermer
        </Button>
        {editable && (
          <Button loading={saving} disabled={!valid} onClick={save}>
            {position?.next ? "Confirmer et suivante" : "Confirmer"}
          </Button>
        )}
      </SheetFooter>

      <UpgradeDialog
        open={upgradeOpen}
        onOpenChange={setUpgradeOpen}
        plan="pro"
        title="Comptabilité automatisée avec le plan Pro"
        description="Catégories, TVA, ventilation et justificatifs : ta compta se fait directement depuis tes transactions. Ton compte pro reste utilisable quel que soit ton plan."
      />
    </>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-body-xs text-muted-foreground">{label}</dt>
      <dd className="text-label-md text-foreground">{children}</dd>
    </div>
  );
}

/** Sous Pro (D-13843) : jamais ventilée → encart verrouillé ; déjà ventilée → lecture seule + bandeau. */
function ReadOnly({ tx, onUpgrade }: { tx: Transaction; onUpgrade: () => void }) {
  const splits = splitsOf(tx);
  if (!tx.categoryConfirmed || !splits.length) {
    return (
      <Empty variant="soft">
        <EmptyMedia>
          <DecorativeIcon icon={<Lock />} tone="highlight" />
        </EmptyMedia>
        <EmptyContent>
          <EmptyTitle>Comptabilité automatisée avec le plan Pro</EmptyTitle>
          <EmptyDescription>Catégories, TVA, ventilation et justificatifs : ta compta se fait directement depuis tes transactions.</EmptyDescription>
        </EmptyContent>
        <EmptyActions>
          <Button onClick={onUpgrade}>Passer au plan Pro</Button>
        </EmptyActions>
      </Empty>
    );
  }
  return (
    <>
      <div className="flex flex-col gap-2">
        {splits.map((s, i) => (
          <div key={i} className="flex items-center justify-between rounded-2xl p-4 inset-ring inset-ring-border">
            <span className="flex flex-col">
              {splits.length > 1 && <span className="text-label-sm text-muted-foreground">Ventilation {i + 1}</span>}
              <span className="text-label-md text-foreground">{s.category}</span>
              <span className="text-body-xs text-muted-foreground">TVA {s.vatRate === undefined ? "non renseignée" : `${String(s.vatRate).replace(".", ",")} %`}</span>
            </span>
            <ProtoAmount value={s.amount} className="text-label-md" />
          </div>
        ))}
      </div>
      <Alert
        tone="highlight"
        icon={<Lock />}
        title="Modifiable avec le plan Pro"
        description="Ton historique reste consultable."
        action={
          <Button variant="outline" size="sm" onClick={onUpgrade}>
            Passer au plan Pro
          </Button>
        }
      />
    </>
  );
}

function Receipt({ tx, editable, onUpgrade }: { tx: Transaction; editable: boolean; onUpgrade: () => void }) {
  return (
    <>
      <h3 className="text-label-lg text-foreground">Justificatif</h3>
      {tx.hasReceipt ? (
        <Item variant="outline" align="center">
          <ItemMedia>
            <Paperclip aria-hidden className="icon-md" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{tx.receiptName ?? "justificatif.pdf"}</ItemTitle>
            <ItemDescription>Joint à la transaction</ItemDescription>
          </ItemContent>
          <ItemActions>
            <IconButton size="sm" icon={<Download />} aria-label="Télécharger" onClick={() => toast("Téléchargement simulé", "info")} />
            {editable && <IconButton size="sm" icon={<Trash2 />} aria-label="Retirer le justificatif" onClick={() => actions.removeReceipt(tx.id)} />}
          </ItemActions>
        </Item>
      ) : (
        <Empty variant="dashed" className="p-6">
          <EmptyContent>
            <EmptyDescription>
              {tx.amount > 0 ? "Facultatif pour une recette." : "Une photo ou un PDF du ticket ou de la facture."}
            </EmptyDescription>
          </EmptyContent>
          <EmptyActions>
            {editable ? (
              <Button variant="outline" size="sm" iconLeft={<Upload />} onClick={() => actions.attachReceipt(tx.id)}>
                Déposer un justificatif
              </Button>
            ) : (
              <Button variant="outline" size="sm" iconLeft={<Lock />} onClick={onUpgrade}>
                Disponible avec le plan Pro
              </Button>
            )}
          </EmptyActions>
        </Empty>
      )}
    </>
  );
}
