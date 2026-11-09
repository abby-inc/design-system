"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Download, FileText, Lock, Paperclip, Plus, Sparkles, Trash2, Upload } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { Empty, EmptyActions, EmptyContent, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Label } from "@/components/ui/label";
import { Select, SelectItem } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetTitle } from "@/components/ui/sheet";
import { isPersoCategory } from "../../_data/categories";
import { formatAmount, formatDate } from "../../_data/format";
import { canDoAccounting } from "../../_data/plans";
import { accountName, splitsOf } from "../../_data/selectors";
import { actions, toast, useDb } from "../../_data/store";
import { PAYMENT_METHODS, VAT_RATES, type AiSource, type Split, type Transaction } from "../../_data/types";
import { routes } from "../../_layout/routes";
import { ProtoAmount } from "../../_ui/amount";
import { CategoryField } from "./category-picker";
import { UpgradeDialog } from "./upgrade-dialog";

/**
 * Détail d'une transaction. En haut, ce qui s'est passé (montant, libellé, date, moyen, compte) : une ligne de
 * contexte, rien à remplir. Dessous, ce sur quoi on agit, du plus stable au plus variable :
 * 1. le justificatif, en premier parce qu'Abby le lit pour remplir le reste ;
 * 2. le fournisseur (ou client), facultatif ;
 * 3. la ventilation, en dernier parce que c'est elle qui grandit quand on ajoute des lignes.
 * Une suggestion d'Abby est signalée une seule fois, sur le bloc, avec sa source (libellé, justificatif, facture).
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
        {/* La clé change quand un justificatif est lu : le brouillon repart des valeurs préremplies. */}
        {tx && <Detail key={`${tx.id}:${tx.receiptName ?? ""}:${tx.ai?.join(",") ?? ""}`} tx={tx} position={position} onClose={onClose} onNavigate={onNavigate} />}
      </SheetContent>
    </Sheet>
  );
}

type LineDraft = { category: string; amount: string; vat: string };
const NO_VAT = "none";
const NEW = "__new__:";
const vatOf = (v?: number) => (v === undefined ? NO_VAT : String(v));
const parse = (s: string) => Number(s.replace(/\s/g, "").replace(",", "."));
const round = (n: number) => Math.round(n * 100) / 100;
const fr = (n: number) => String(n).replace(".", ",");

const SOURCE: Record<AiSource, string> = {
  label: "d’après le libellé",
  receipt: "d’après le justificatif",
  invoice: "d’après la facture",
  memory: "d’après vos choix précédents",
};

/** Tag d'un bloc rempli par Abby, avec la source de sa suggestion. */
function SuggestedTag({ label = "Suggérée", source }: { label?: string; source?: AiSource }) {
  return (
    <span className="flex min-w-0 items-center gap-1.5">
      <Badge variant="soft" tone="highlight" size="sm" iconLeft={<Sparkles aria-hidden />}>
        {label}
      </Badge>
      {source && <span className="truncate text-body-xs text-muted-foreground">{SOURCE[source]}</span>}
    </span>
  );
}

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
  const sign = Math.sign(tx.amount) || 1;
  const aiCategory = tx.ai?.includes("category");

  const initial: LineDraft[] = splitsOf(tx).length
    ? splitsOf(tx).map((s) => ({ category: s.category, amount: fr(Math.abs(s.amount)), vat: vatOf(s.vatRate) }))
    : [{ category: "", amount: fr(Math.abs(tx.amount)), vat: NO_VAT }];
  const [lines, setLines] = useState<LineDraft[]>(initial);
  const [counterparty, setCounterparty] = useState(tx.counterparty ?? "");
  const [saving, setSaving] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  const split = lines.length > 1;
  const total = round(lines.reduce((s, l) => s + (parse(l.amount) || 0), 0));
  const rest = round(Math.abs(tx.amount) - total);
  const valid = lines.every((l) => l.category) && (!split || rest === 0);
  const linesChanged = JSON.stringify(lines) !== JSON.stringify(initial);
  const counterpartyChanged = counterparty !== (tx.counterparty ?? "");
  const dirty = linesChanged || counterpartyChanged;

  const update = (i: number, patch: Partial<LineDraft>) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  const addLine = () =>
    setLines((ls) => {
      const used = ls.reduce((s, l) => s + (parse(l.amount) || 0), 0);
      const left = Math.max(0, round(Math.abs(tx.amount) - used));
      return [...ls, { category: "", amount: left ? fr(left) : "", vat: NO_VAT }];
    });

  const save = async () => {
    setSaving(true);
    const splits: Split[] = lines.map((l) => ({
      category: l.category,
      amount: round(sign * (split ? parse(l.amount) : Math.abs(tx.amount))),
      vatRate: l.vat === NO_VAT || isPersoCategory(l.category) ? undefined : Number(l.vat),
    }));
    const res = await actions.saveTransaction(
      tx.id,
      {
        ...(linesChanged ? { splits } : {}),
        ...(counterpartyChanged ? { counterparty: counterparty.trim() || undefined } : {}),
      },
      "Transaction enregistrée",
    );
    setSaving(false);
    if (!res) return;
    if (position?.next) onNavigate(position.next);
    else onClose();
  };

  // Contexte : une seule ligne, sans cadre.
  const context = [formatDate(tx.date), tx.paymentMethod && PAYMENT_METHODS[tx.paymentMethod], accountName(db, tx.accountId)]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      {position && position.total > 1 && (
        <div className="-mt-2 flex items-center gap-1 pr-10">
          <IconButton size="sm" icon={<ChevronLeft />} aria-label="Transaction précédente" disabled={!position.prev} onClick={() => position.prev && onNavigate(position.prev)} />
          <IconButton size="sm" icon={<ChevronRight />} aria-label="Transaction suivante" disabled={!position.next} onClick={() => position.next && onNavigate(position.next)} />
          <span className="pl-1 text-body-sm text-muted-foreground">
            {position.index + 1} sur {position.total}
          </span>
        </div>
      )}
      <div className="flex flex-col gap-1">
        <SheetTitle>
          <ProtoAmount value={tx.amount} className="text-heading-lg" />
        </SheetTitle>
        <SheetDescription className="text-label-md text-foreground">{tx.label}</SheetDescription>
        <p className="text-body-sm text-muted-foreground">{context}</p>
      </div>

      <SheetBody className="gap-0 pt-2">
        <Receipt tx={tx} editable={editable} onUpgrade={() => setUpgradeOpen(true)} />

        {editable && (
          <>
            <Separator spacing="spacious" className="my-5" />
            <Counterparty
              tx={tx}
              value={counterparty}
              onChange={setCounterparty}
              suggested={!!tx.ai?.includes("counterparty") && !counterpartyChanged}
            />
          </>
        )}

        <Separator spacing="spacious" className="my-5" />

        {!editable ? (
          <ReadOnly tx={tx} onUpgrade={() => setUpgradeOpen(true)} />
        ) : (
          <Section
            title={split ? `Ventilation · ${lines.length} lignes` : "Catégorie"}
            tag={aiCategory && !linesChanged ? <SuggestedTag source={tx.aiSource} /> : undefined}
          >
            <div className="flex flex-col gap-3">
              {lines.map((l, i) => (
                <div key={i} className={split ? "flex flex-col gap-3 rounded-lg border border-border p-3" : "flex flex-col gap-3"}>
                  {split && (
                    <div className="flex items-center justify-between">
                      <span className="text-body-sm text-muted-foreground">Ligne {i + 1}</span>
                      <IconButton size="sm" icon={<Trash2 />} aria-label={`Retirer la ligne ${i + 1}`} onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))} />
                    </div>
                  )}
                  <CategoryField
                    value={l.category || undefined}
                    suggestion={aiCategory && l.category === initial[i]?.category ? initial[i]?.category : undefined}
                    onChange={(v) => update(i, { category: v })}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <MiniField label="Montant TTC">
                      {split ? (
                        <Input aria-label={`Montant de la ligne ${i + 1}`} inputMode="decimal" append="€" value={l.amount} onChange={(e) => update(i, { amount: e.target.value })} />
                      ) : (
                        <p className="flex h-10 items-center text-body-md tabular-nums text-foreground">{formatAmount(Math.abs(tx.amount))}</p>
                      )}
                    </MiniField>
                    {!isPersoCategory(l.category) && (
                      <MiniField label="TVA">
                        <Select value={l.vat} onValueChange={(v) => update(i, { vat: v })} aria-label={`TVA de la ligne ${i + 1}`}>
                          {VAT_RATES.map((r) => (
                            <SelectItem key={r} value={String(r)}>
                              {fr(r)} %
                            </SelectItem>
                          ))}
                          <SelectItem value={NO_VAT}>Non renseignée</SelectItem>
                        </Select>
                      </MiniField>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {split && rest !== 0 && (
              <Alert tone="warning" title={rest > 0 ? `Reste ${formatAmount(rest)} à ventiler` : `${formatAmount(-rest)} de trop`} description="La somme des lignes doit égaler le montant de la transaction." />
            )}
            <Button variant="ghost" size="sm" iconLeft={<Plus />} className="self-start" onClick={addLine}>
              {split ? "Ajouter une ligne" : "Ventiler sur plusieurs catégories"}
            </Button>
          </Section>
        )}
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
          <Button loading={saving} disabled={!valid || !dirty} onClick={save}>
            Enregistrer
          </Button>
        )}
      </SheetFooter>

      <UpgradeDialog
        open={upgradeOpen}
        onOpenChange={setUpgradeOpen}
        plan="pro"
        title="Comptabilité automatisée avec le plan Pro"
        description="Catégories, TVA, ventilation et justificatifs : votre compta se fait directement depuis vos transactions. Votre compte pro reste utilisable quel que soit votre plan."
      />
    </>
  );
}

/** Un bloc d'action : un intitulé court, ses tags, une action secondaire à droite. Pas de cadre. */
function Section({ title, tag, action, children }: { title: string; tag?: ReactNode; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex min-h-7 items-center gap-2">
        <h3 className="text-label-md text-foreground">{title}</h3>
        {tag}
        {action && <div className="ml-auto">{action}</div>}
      </div>
      {children}
    </section>
  );
}

function MiniField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label weight="regular" className="text-body-sm text-muted-foreground">
        {label}
      </Label>
      {children}
    </div>
  );
}

/** Fournisseur (ou client) : facultatif, choisi dans ses contacts, et deviné par Abby à partir du libellé. */
function Counterparty({
  tx,
  value,
  onChange,
  suggested,
}: {
  tx: Transaction;
  value: string;
  onChange: (v: string) => void;
  suggested: boolean;
}) {
  const db = useDb();
  const kind = tx.amount > 0 ? "client" : "supplier";
  const names = db.contacts.filter((c) => c.kind === kind).map((c) => c.name);
  const known = !value || names.includes(value);
  const options = [
    ...(known ? [] : [{ value: `${NEW}${value}`, label: `${value} (nouveau)` }]),
    ...names.map((n) => ({ value: n, label: n })),
  ];
  return (
    <Section
      title={kind === "client" ? "Client" : "Fournisseur"}
      tag={suggested ? <SuggestedTag label="Suggéré" source={tx.aiSource === "receipt" ? "receipt" : "label"} /> : <span className="text-body-sm text-muted-foreground">Facultatif</span>}
      action={
        value ? (
          <Button variant="ghost" size="xs" onClick={() => onChange("")}>
            Retirer
          </Button>
        ) : undefined
      }
    >
      <Combobox
        aria-label={kind === "client" ? "Client" : "Fournisseur"}
        options={options}
        value={known ? value : `${NEW}${value}`}
        onValueChange={(v) => onChange(v.startsWith(NEW) ? v.slice(NEW.length) : v)}
        placeholder={kind === "client" ? "Choisir un client" : "Choisir un fournisseur"}
        searchPlaceholder="Rechercher dans vos contacts"
        emptyText="Aucun contact"
      />
      {!known && <p className="text-body-xs text-muted-foreground">Abby l’ajoutera à vos contacts à l’enregistrement.</p>}
    </Section>
  );
}

/** Sous Pro (D-13843) : jamais catégorisée → encart verrouillé ; déjà catégorisée → lecture seule. */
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
          <EmptyDescription>Catégories, TVA, ventilation et justificatifs : votre compta se fait directement depuis vos transactions.</EmptyDescription>
        </EmptyContent>
        <EmptyActions>
          <Button onClick={onUpgrade}>Passer au plan Pro</Button>
        </EmptyActions>
      </Empty>
    );
  }
  return (
    <Section
      title={splits.length > 1 ? "Ventilation" : "Catégorie"}
      action={
        <Button variant="ghost" size="xs" iconLeft={<Lock />} onClick={onUpgrade}>
          Modifiable avec Pro
        </Button>
      }
    >
      <div className="flex flex-col divide-y divide-border">
        {splits.map((s, i) => (
          <div key={i} className="flex items-center justify-between py-2.5">
            <span className="flex flex-col">
              <span className="text-label-md text-foreground">{s.category}</span>
              <span className="text-body-xs text-muted-foreground">TVA {s.vatRate === undefined ? "non renseignée" : `${fr(s.vatRate)} %`}</span>
            </span>
            <ProtoAmount value={s.amount} className="text-label-md" />
          </div>
        ))}
      </div>
    </Section>
  );
}

/**
 * Justificatif, en premier : déposé, Abby le lit (fournisseur, lignes, TVA) et préremplit le reste du détail.
 * La facture encaissée, quand il y en a une, est rattachée ici.
 */
function Receipt({ tx, editable, onUpgrade }: { tx: Transaction; editable: boolean; onUpgrade: () => void }) {
  const db = useDb();
  const invoice = db.invoices.find((i) => i.id === tx.invoiceId);
  const byAi = tx.hasReceipt && tx.ai?.includes("receipt");
  return (
    <Section title="Justificatif" tag={byAi ? <SuggestedTag label="Ajouté par Abby" source={tx.aiSource === "invoice" ? "invoice" : undefined} /> : undefined}>
      {tx.hasReceipt ? (
        <Item variant="outline" align="center">
          <ItemMedia>
            <Paperclip aria-hidden className="icon-md" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{tx.receiptName ?? "justificatif.pdf"}</ItemTitle>
          </ItemContent>
          <ItemActions>
            <IconButton size="sm" icon={<Download />} aria-label="Télécharger" onClick={() => toast("Téléchargement simulé", "info")} />
            {editable && <IconButton size="sm" icon={<Trash2 />} aria-label="Retirer le justificatif" onClick={() => actions.removeReceipt(tx.id)} />}
          </ItemActions>
        </Item>
      ) : editable ? (
        <button
          type="button"
          onClick={() => actions.attachReceipt(tx.id)}
          className="flex items-center gap-3 rounded-lg border border-dashed border-border px-4 py-3 text-left transition-colors hover:bg-muted"
        >
          <DecorativeIcon icon={<Upload />} />
          <span className="flex flex-col">
            <span className="text-label-md text-foreground">Déposer un justificatif</span>
            <span className="text-body-sm text-muted-foreground">Abby le lit et remplit le fournisseur, les catégories et la TVA.</span>
          </span>
        </button>
      ) : (
        <Button variant="outline" iconLeft={<Lock />} className="self-start" onClick={onUpgrade}>
          Disponible avec le plan Pro
        </Button>
      )}
      {invoice && (
        <Item asChild variant="outline" align="center">
          <Link href={routes.facture(invoice.id)}>
            <ItemMedia>
              <FileText aria-hidden className="icon-md" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Facture {invoice.number}</ItemTitle>
              <ItemDescription>Encaissement de cette facture</ItemDescription>
            </ItemContent>
            <ItemActions>
              <ChevronRight aria-hidden className="icon-md text-muted-foreground" />
            </ItemActions>
          </Link>
        </Item>
      )}
    </Section>
  );
}
