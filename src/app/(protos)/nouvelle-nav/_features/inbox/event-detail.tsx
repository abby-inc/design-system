"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, PencilLine, Upload } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { formatAmount, formatDate, formatTime } from "../../_data/format";
import { accountName, contactName, gettingStarted, SOURCE_LABEL } from "../../_data/selectors";
import { actions, useDb } from "../../_data/store";
import type { InboxEvent, Transaction } from "../../_data/types";
import { routes } from "../../_layout/routes";
import { ProtoAmount } from "../../_ui/amount";
import { ProtoTable, ProtoTd, ProtoTh, ProtoTr } from "../../_ui/table";
import { CategoryCell } from "../comptes/category-cell";
import { DeclarationFlow } from "../declarations/declaration-flow";
import { UrssafConnect } from "../declarations/declaration-shared";
import { EInvoicingSetup } from "../documents/einvoicing-setup";
import { ReceivedPanel } from "../documents/received-invoices";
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
    case "received_invoice":
      return <ReceivedInvoiceEvent event={event} />;
    case "einvoicing_setup":
      return <EInvoicingSetupEvent event={event} />;
    case "quote_signed":
      return <QuoteSigned event={event} />;
    case "declaration_ready":
      return <DeclarationReady event={event} />;
    case "getting_started":
      return <GettingStarted event={event} />;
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
      <p className="text-body-md text-muted-foreground">Abby l’a classée en « Ventes » et l’a ajoutée à votre livre des recettes.</p>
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

/**
 * Digest « Abby a catégorisé n transactions » : une invitation, pas une tâche. Les catégories comptent déjà ;
 * on peut en changer une directement dans le tableau, ou dire « C'est bon ».
 */
function ToConfirm({ event }: { event: InboxEvent }) {
  const db = useDb();
  const act = useAct(event);
  const [loading, setLoading] = useState(false);
  const txs = useMemo(
    () => (event.txIds ?? []).map((id) => db.transactions.find((t) => t.id === id)).filter(Boolean) as Transaction[],
    [db, event.txIds],
  );
  const stillAi = txs.filter((t) => t.ai?.includes("category"));
  const isLocked = (t: Transaction) =>
    !canDoAccounting(db.plan.tier, db.accounts.find((a) => a.id === t.accountId)?.type ?? "manual");

  return (
    <>
      <p className="text-body-md text-muted-foreground">
        Elles sont déjà dans votre compta. Jetez un œil et changez ce qui ne vous va pas : rien n’est obligatoire.
      </p>
      <ProtoTable>
        <thead>
          <tr>
            <ProtoTh>Date</ProtoTh>
            <ProtoTh>Libellé</ProtoTh>
            <ProtoTh>Catégorie</ProtoTh>
            <ProtoTh align="right">Montant</ProtoTh>
          </tr>
        </thead>
        <tbody>
          {txs.map((t) => (
            <ProtoTr key={t.id}>
              <ProtoTd className="text-muted-foreground">{formatDate(t.date)}</ProtoTd>
              <ProtoTd className="text-label-md">{t.label}</ProtoTd>
              <ProtoTd>
                <CategoryCell tx={t} locked={isLocked(t)} />
              </ProtoTd>
              <ProtoTd align="right" className="text-label-md">
                <ProtoAmount value={t.amount} />
              </ProtoTd>
            </ProtoTr>
          ))}
        </tbody>
      </ProtoTable>
      <div className="flex gap-3">
        {!event.done && (
          <Button
            loading={loading}
            onClick={async () => {
              setLoading(true);
              if (stillAi.length) await actions.confirmTransactions(stillAi.map((t) => ({ id: t.id })));
              await act();
              setLoading(false);
            }}
          >
            C’est bon
          </Button>
        )}
        <Button variant="secondary" onClick={() => act(txs[0] ? routes.compte(txs[0].accountId) : routes.comptes)}>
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
        Sans justificatif, une dépense est plus difficile à défendre en cas de contrôle. Déposez une photo ou un PDF.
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
        Il manque votre numéro de SIRET et votre adresse de facturation. Ils apparaissent sur vos factures et vos documents comptables.
      </p>
      {!event.done && (
        <div className="flex gap-3">
          <Button onClick={() => act(undefined, () => actions.completeProfile())}>Compléter</Button>
        </div>
      )}
    </>
  );
}

function ReceivedInvoiceEvent({ event }: { event: InboxEvent }) {
  const db = useDb();
  const act = useAct(event);
  const [open, setOpen] = useState(false);
  const r = db.received.find((x) => x.id === event.refId);
  if (!r) return <Missing />;
  const tx = db.transactions.find((t) => t.id === r.txId);
  return (
    <>
      <Facts
        items={[
          ["Fournisseur", contactName(db, r.supplierId)],
          ["Montant", formatAmount(r.amountTTC)],
          [tx ? "Payée le" : "À payer avant le", formatDate(tx ? tx.date : r.dueDate)],
        ]}
      />
      <p className="text-body-md text-muted-foreground">
        {tx
          ? `Abby l’a jointe comme justificatif au paiement « ${tx.label} ». Vous n’avez rien à faire.`
          : "Pas encore de paiement correspondant : elle est rangée dans Documents › Factures reçues. Abby la joindra au paiement dès qu’il arrivera."}
      </p>
      <div className="flex gap-3">
        <Button onClick={() => setOpen(true)}>Voir la facture</Button>
        {tx ? (
          <Button variant="secondary" onClick={() => act(routes.transaction(tx.accountId, tx.id))}>
            Voir le paiement
          </Button>
        ) : (
          !event.done && (
            <Button variant="secondary" onClick={() => act()}>
              Marquer comme traité
            </Button>
          )
        )}
      </div>
      <ReceivedPanel invoice={open ? r : null} onClose={() => setOpen(false)} />
    </>
  );
}

function GettingStarted({ event }: { event: InboxEvent }) {
  const db = useDb();
  const act = useAct(event);
  const steps = gettingStarted(db);
  const left = steps.filter((s) => !s.done).length;
  return (
    <>
      <p className="text-body-md text-muted-foreground">
        {left ? "Quelques étapes pour qu’Abby fasse le travail à votre place. Chacune se coche toute seule quand c’est fait." : "Tout est en place. Abby s’occupe du reste."}
      </p>
      <ul className="flex flex-col gap-2">
        {steps.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              disabled={s.done}
              onClick={() => act(s.href)}
              className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-body-sm outline-none inset-ring inset-ring-border transition-colors duration-fast enabled:hover:bg-card-hover focus-visible:ring-[3px] focus-visible:ring-ring"
            >
              <span className={`flex size-6 items-center justify-center rounded-full ${s.done ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                {s.done && <Check aria-hidden className="icon-xs" />}
              </span>
              <span className={s.done ? "text-muted-foreground line-through" : "text-foreground"}>{s.label}</span>
              {!s.done && <ArrowRight aria-hidden className="ml-auto icon-sm text-muted-foreground" />}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

/**
 * Une déclaration prête se fait d'ici : le parcours s'ouvre par-dessus la boîte. Une fois déposée, elle est rangée
 * dans Documents › Déclarations. Pas de page Déclarations à part.
 */
function DeclarationReady({ event }: { event: InboxEvent }) {
  const db = useDb();
  const [step, setStep] = useState<"connect" | "flow" | null>(null);
  const d = db.declarations.find((x) => x.id === event.refId);
  if (!d) return <Missing />;
  const done = d.status === "done" || d.status === "elsewhere";
  const explain = {
    urssaf: "Abby a calculé votre chiffre d’affaires et vos cotisations à partir de vos transactions. Vérifiez, puis déclarez et payez en un clic.",
    tva: "Abby a calculé la TVA collectée sur vos factures encaissées et la TVA déductible sur vos dépenses. Vérifiez, puis reportez les montants.",
    ir: "Abby a calculé le chiffre d’affaires de l’année à reporter sur votre déclaration de revenus.",
    nova: "Abby a calculé vos heures et votre chiffre d’affaires du mois auprès des particuliers, à reporter sur NOVA.",
  }[d.kind];
  return (
    <>
      <Facts
        items={[
          ["Période", d.period],
          ["À déclarer avant le", formatDate(d.dueDate)],
          ["Paiement", d.kind === "urssaf" ? (db.tax.sepaMandate ? "Prélèvement automatique" : "Par vous") : d.kind === "tva" ? "Sur impots.gouv.fr" : "—"],
        ]}
      />
      <p className="text-body-md text-muted-foreground">{done ? "Déclaration déposée : elle est rangée dans Documents › Déclarations." : explain}</p>
      <div className="flex gap-3">
        {!done ? (
          <Button onClick={() => setStep(d.kind === "urssaf" && !db.tax.urssafConnected ? "connect" : "flow")}>Vérifier et déclarer</Button>
        ) : (
          <Button variant="secondary" asChild>
            <Link href={`${routes.documents}?dossier=declarations`}>Voir dans Documents</Link>
          </Button>
        )}
      </div>
      {step === "connect" && <UrssafConnect onClose={() => setStep(db.tax.urssafConnected ? "flow" : null)} />}
      {step === "flow" && <DeclarationFlow decl={d} onClose={() => setStep(null)} />}
    </>
  );
}

function QuoteSigned({ event }: { event: InboxEvent }) {
  const db = useDb();
  const act = useAct(event);
  const q = db.invoices.find((i) => i.id === event.refId);
  if (!q) return <Missing />;
  return (
    <>
      <Facts
        items={[
          ["Montant", formatAmount(q.amountTTC)],
          ["Signé par", q.signedBy ?? contactName(db, q.clientId)],
          ["Le", formatDate([...q.history].reverse().find((h) => h.status === "signed")?.at)],
        ]}
      />
      <p className="text-body-md text-muted-foreground">Vous pouvez facturer un acompte ou la totalité du devis.</p>
      <div className="flex gap-3">
        <Button onClick={() => act(`${routes.facturation}?onglet=devis&facture=${q.id}`)}>Voir le devis</Button>
      </div>
    </>
  );
}

function EInvoicingSetupEvent({ event }: { event: InboxEvent }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <p className="text-body-md text-muted-foreground">
        Depuis septembre 2026, vos fournisseurs vous envoient leurs factures par la facturation électronique. Désignez Abby comme plateforme : chaque
        facture reçue se joint toute seule à la transaction qui la paie. Trois minutes, un mandat à signer.
      </p>
      {!event.done && (
        <div className="flex gap-3">
          <Button onClick={() => setOpen(true)}>Activer</Button>
        </div>
      )}
      {open && <EInvoicingSetup onClose={() => setOpen(false)} />}
    </>
  );
}

function Missing() {
  return <Alert tone="warning" title="L’élément lié n’existe plus" description="Il a peut-être disparu avec le changement de scénario." />;
}
