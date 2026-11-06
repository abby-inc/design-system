"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Lock, PencilLine, Upload } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { formatAmount, formatDate, formatTime } from "../../_data/format";
import { accountName, contactName, SOURCE_LABEL } from "../../_data/selectors";
import { actions, useDb } from "../../_data/store";
import type { InboxEvent, Transaction } from "../../_data/types";
import { routes } from "../../_layout/routes";
import { ProtoAmount } from "../../_ui/amount";
import { ProtoTable, ProtoTd, ProtoTh, ProtoTr } from "../../_ui/table";
import { CategoryBadge } from "../comptes/category-badge";
import { eventMeta } from "./event-meta";
import { canDoAccounting } from "../../_data/plans";

/** Détail d'un événement, avec l'action à faire (spec §8.5). Traiter l'action marque l'événement « fait ». */
export function EventDetail({ event }: { event: InboxEvent }) {
  const db = useDb();
  const meta = eventMeta(db, event);
  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex items-start gap-4">
        <DecorativeIcon icon={meta.icon} tone={meta.tone} size="lg" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2 className="text-heading-md text-foreground">{meta.title}</h2>
          <p className="text-body-sm text-muted-foreground">
            {SOURCE_LABEL[event.source]} · {formatDate(event.createdAt)} à {formatTime(event.createdAt)}
          </p>
        </div>
        {event.done && (
          <Badge variant="soft" tone="success" iconLeft={<Check aria-hidden />}>
            Fait
          </Badge>
        )}
      </div>
      <Body event={event} />
    </div>
  );
}

function Body({ event }: { event: InboxEvent }) {
  switch (event.kind) {
    case "invoice_accepted":
      return <InvoiceAccepted event={event} />;
    case "invoice_refused":
      return <InvoiceRefused event={event} />;
    case "invoice_paid":
      return <InvoicePaid event={event} />;
    case "transactions_to_confirm":
      return <ToConfirm event={event} />;
    case "receipts_missing":
      return <ReceiptsMissing event={event} />;
    case "profile_incomplete":
      return <ProfileIncomplete event={event} />;
  }
}

function Facts({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <dl className="grid grid-cols-3 gap-4 rounded-2xl bg-surface-subtle p-4">
      {items.map(([k, v]) => (
        <div key={k} className="flex flex-col gap-1">
          <dt className="text-body-sm text-muted-foreground">{k}</dt>
          <dd className="text-label-md text-foreground">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Lance l'action : marque l'événement fait, puis navigue. */
function useAct(event: InboxEvent) {
  const router = useRouter();
  return async (href?: string, before?: () => Promise<unknown>) => {
    if (before && !(await before())) return;
    if (!event.done) await actions.markDone(event.id);
    if (href) router.push(href);
  };
}

function InvoiceAccepted({ event }: { event: InboxEvent }) {
  const db = useDb();
  const act = useAct(event);
  const inv = db.invoices.find((i) => i.id === event.refId);
  if (!inv) return <Missing />;
  return (
    <>
      <Facts
        items={[
          ["Montant", formatAmount(inv.amountTTC)],
          ["Paiement attendu", formatDate(inv.dueDate)],
          ["Compte de réception", accountName(db, inv.receivingAccountId)],
        ]}
      />
      <p className="text-body-md text-muted-foreground">
        Une transaction à venir est ajoutée à ce compte. Elle passera en comptabilisée au paiement.
      </p>
      <div className="flex gap-3">
        <Button iconRight={<ArrowRight />} onClick={() => act(routes.facture(inv.id))}>
          Voir la facture
        </Button>
      </div>
    </>
  );
}

function InvoiceRefused({ event }: { event: InboxEvent }) {
  const db = useDb();
  const act = useAct(event);
  const inv = db.invoices.find((i) => i.id === event.refId);
  if (!inv) return <Missing />;
  return (
    <>
      <Alert tone="destructive" title="Motif du client" description={inv.refusalReason ?? "Aucun motif précisé."} />
      <Facts
        items={[
          ["Client", contactName(db, inv.clientId)],
          ["Montant", formatAmount(inv.amountTTC)],
          ["Envoyée le", formatDate(inv.date)],
        ]}
      />
      <div className="flex gap-3">
        {inv.status === "refused" ? (
          <Button
            iconLeft={<PencilLine />}
            onClick={() => act(routes.facture(inv.id), () => actions.correctInvoice(inv.id))}
          >
            Corriger et renvoyer
          </Button>
        ) : null}
        <Button variant="secondary" onClick={() => act(routes.facture(inv.id))}>
          Voir la facture
        </Button>
      </div>
    </>
  );
}

function InvoicePaid({ event }: { event: InboxEvent }) {
  const db = useDb();
  const act = useAct(event);
  const inv = db.invoices.find((i) => i.id === event.refId);
  const tx = db.transactions.find((t) => t.invoiceId === event.refId && t.status === "booked");
  if (!inv) return <Missing />;
  return (
    <>
      <Facts
        items={[
          ["Montant", formatAmount(inv.amountTTC)],
          ["Transaction rapprochée", tx ? `${tx.label}` : "—"],
          ["Compte", tx ? accountName(db, tx.accountId) : "—"],
        ]}
      />
      <p className="text-body-md text-muted-foreground">Abby l’a classée en « Ventes » et l’a ajoutée à ton livre des recettes.</p>
      <div className="flex gap-3">
        {tx && (
          <Button iconRight={<ArrowRight />} onClick={() => act(routes.transaction(tx.accountId, tx.id))}>
            Voir la transaction
          </Button>
        )}
      </div>
    </>
  );
}

function ToConfirm({ event }: { event: InboxEvent }) {
  const db = useDb();
  const act = useAct(event);
  const txs = useMemo(
    () => (event.txIds ?? []).map((id) => db.transactions.find((t) => t.id === id)).filter(Boolean) as Transaction[],
    [db, event.txIds],
  );
  const pending = txs.filter((t) => !t.categoryConfirmed);
  const [selected, setSelected] = useState<Set<string>>(() => new Set(pending.map((t) => t.id)));
  const [loading, setLoading] = useState(false);
  const isLocked = (t: Transaction) =>
    !canDoAccounting(db.plan.tier, db.accounts.find((a) => a.id === t.accountId)?.type ?? "manual");
  const anyLocked = pending.some(isLocked);
  const chosen = pending.filter((t) => selected.has(t.id) && !isLocked(t));
  const all = pending.length > 0 && pending.every((t) => selected.has(t.id));

  const toggle = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <>
      <p className="text-body-md text-muted-foreground">
        Abby a proposé une catégorie pour chaque transaction synchronisée. Vérifie et confirme : elles rejoignent tes livres.
      </p>
      {anyLocked && (
        <Alert
          tone="highlight"
          icon={<Lock />}
          title="Disponible avec le plan Pro"
          description="Confirmer les catégories de ton compte pro ou de ta banque demande le plan Pro."
          action={
            <Button variant="outline" size="sm" onClick={() => actions.setPlan("pro")}>
              Passer à Pro
            </Button>
          }
        />
      )}
      {pending.length === 0 ? (
        <Alert tone="success" title="Tout est confirmé" description="Ces transactions sont dans tes livres." />
      ) : (
        <ProtoTable>
          <thead>
            <tr>
              <ProtoTh className="w-12">
                <Checkbox
                  aria-label="Tout sélectionner"
                  checked={all}
                  indeterminate={!all && selected.size > 0}
                  onChange={() => setSelected(all ? new Set() : new Set(pending.map((t) => t.id)))}
                />
              </ProtoTh>
              <ProtoTh>Date</ProtoTh>
              <ProtoTh>Libellé</ProtoTh>
              <ProtoTh>Catégorie proposée</ProtoTh>
              <ProtoTh align="right">Montant</ProtoTh>
            </tr>
          </thead>
          <tbody>
            {pending.map((t) => (
              <ProtoTr key={t.id} interactive onClick={() => toggle(t.id)}>
                <ProtoTd>
                  <Checkbox
                    aria-label={`Sélectionner ${t.label}`}
                    checked={selected.has(t.id)}
                    onClick={(e) => e.stopPropagation()}
                    onChange={() => toggle(t.id)}
                  />
                </ProtoTd>
                <ProtoTd className="text-muted-foreground">{formatDate(t.date)}</ProtoTd>
                <ProtoTd className="text-label-md">{t.label}</ProtoTd>
                <ProtoTd>
                  <CategoryBadge tx={t} locked={isLocked(t)} />
                </ProtoTd>
                <ProtoTd align="right" className="text-label-md">
                  <ProtoAmount value={t.amount} />
                </ProtoTd>
              </ProtoTr>
            ))}
          </tbody>
        </ProtoTable>
      )}
      <div className="flex gap-3">
        {pending.length > 0 && (
          <Button
            loading={loading}
            disabled={!chosen.length}
            onClick={async () => {
              setLoading(true);
              const res = await actions.confirmTransactions(chosen.map((t) => ({ id: t.id })));
              setLoading(false);
              if (res && chosen.length === pending.length && !event.done) await actions.markDone(event.id);
            }}
          >
            Confirmer la sélection ({chosen.length})
          </Button>
        )}
        <Button
          variant="secondary"
          onClick={() => {
            const first = pending[0] ?? txs[0];
            act(first ? routes.compte(first.accountId) : routes.comptes);
          }}
        >
          Ouvrir dans Comptes
        </Button>
      </div>
    </>
  );
}

function ReceiptsMissing({ event }: { event: InboxEvent }) {
  const db = useDb();
  const act = useAct(event);
  const txs = (event.txIds ?? []).map((id) => db.transactions.find((t) => t.id === id)).filter(Boolean) as Transaction[];
  const missing = txs.filter((t) => !t.hasReceipt);
  const [loading, setLoading] = useState(false);
  return (
    <>
      <p className="text-body-md text-muted-foreground">
        Sans justificatif, une dépense est plus difficile à défendre en cas de contrôle. Dépose une photo ou un PDF.
      </p>
      {missing.length === 0 ? (
        <Alert tone="success" title="Tous les justificatifs sont déposés" />
      ) : (
        <ProtoTable>
          <thead>
            <tr>
              <ProtoTh>Date</ProtoTh>
              <ProtoTh>Libellé</ProtoTh>
              <ProtoTh align="right">Montant</ProtoTh>
              <ProtoTh align="right" />
            </tr>
          </thead>
          <tbody>
            {missing.map((t) => (
              <ProtoTr key={t.id}>
                <ProtoTd className="text-muted-foreground">{formatDate(t.date)}</ProtoTd>
                <ProtoTd className="text-label-md">{t.label}</ProtoTd>
                <ProtoTd align="right" className="text-label-md">
                  <ProtoAmount value={t.amount} />
                </ProtoTd>
                <ProtoTd align="right">
                  <Button
                    variant="outline"
                    size="sm"
                    iconLeft={<Upload />}
                    onClick={async () => {
                      const ok = await actions.attachReceipt(t.id);
                      if (ok && missing.length === 1 && !event.done) await actions.markDone(event.id);
                    }}
                  >
                    Déposer
                  </Button>
                </ProtoTd>
              </ProtoTr>
            ))}
          </tbody>
        </ProtoTable>
      )}
      {missing.length > 0 && (
        <div className="flex gap-3">
          <Button
            iconLeft={<Upload />}
            loading={loading}
            onClick={async () => {
              setLoading(true);
              await act(undefined, async () => {
                for (const t of missing) if (!(await actions.attachReceipt(t.id))) return false;
                return true;
              });
              setLoading(false);
            }}
          >
            Déposer des justificatifs ({missing.length})
          </Button>
        </div>
      )}
    </>
  );
}

function ProfileIncomplete({ event }: { event: InboxEvent }) {
  const act = useAct(event);
  return (
    <>
      <p className="text-body-md text-muted-foreground">
        Il manque ton numéro de SIRET et ton adresse de facturation. Ils apparaissent sur tes factures et tes documents comptables.
      </p>
      {!event.done && (
        <div className="flex gap-3">
          <Button onClick={() => act(undefined, () => actions.completeProfile())}>Compléter</Button>
        </div>
      )}
    </>
  );
}

function Missing() {
  return <Alert tone="warning" title="L’élément lié n’existe plus" description="Il a peut-être disparu avec le changement de scénario." />;
}
