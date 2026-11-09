"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Check, CreditCard, Download, Lock, PenLine } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { formatAmount, formatDate } from "../../nouvelle-nav/_data/format";
import { contactName, docTotals, docType, DOC_LABEL, remainingDue } from "../../nouvelle-nav/_data/selectors";
import { actions, toast, useDb, useStore } from "../../nouvelle-nav/_data/store";
import { useIssuer } from "../../nouvelle-nav/_features/facturation/invoice-preview";
import { ProtoToaster } from "../../nouvelle-nav/_ui/toaster";

/**
 * Portail client : la page que reçoit le client par le lien de la facture ou du devis. Hors de l'application
 * (pas de menu), à l'image de l'émetteur. Il consulte, télécharge, paie par carte ou signe le devis.
 */
export default function Page() {
  const status = useStore((s) => s.status);
  useEffect(() => {
    actions.boot();
  }, []);
  if (status !== "ready") {
    return (
      <div className="flex h-dvh items-center justify-center bg-canvas">
        <Spinner label="Chargement du document" />
      </div>
    );
  }
  return (
    <>
      <Portal />
      <ProtoToaster />
    </>
  );
}

function Portal() {
  const { id } = useParams<{ id: string }>();
  const db = useDb();
  const issuer = useIssuer();
  const doc = db.invoices.find((d) => d.id === id);
  const [dialog, setDialog] = useState<"pay" | "sign" | null>(null);
  if (!doc || !doc.number) {
    return (
      <div className="flex h-dvh items-center justify-center bg-canvas p-6">
        <Alert tone="warning" title="Ce lien n’est plus valide" description="Demandez un nouveau lien à votre fournisseur." />
      </div>
    );
  }
  const type = docType(doc);
  const t = docTotals(doc);
  const due = remainingDue(doc);
  const canPay = (type === "invoice" || type === "deposit") && doc.onlinePayment && due > 0 && doc.status !== "cancelled";
  const canSign = type === "quote" && doc.status === "sent";

  return (
    <div className="min-h-dvh bg-canvas px-6 py-10">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <header className="flex items-center justify-between">
          <div className="flex flex-col">
            <p className="text-label-sm text-muted-foreground">{issuer.name} vous a envoyé</p>
            <h1 className="text-heading-lg text-foreground">
              {DOC_LABEL[type]} {doc.number}
            </h1>
          </div>
          <Button variant="secondary" iconLeft={<Download />} onClick={() => toast(`${doc.number}.pdf téléchargé`)}>
            Télécharger
          </Button>
        </header>

        {doc.status === "paid" && <Alert tone="success" title="Cette facture est payée" description="Merci, votre paiement a bien été reçu." />}
        {doc.status === "signed" && <Alert tone="success" title="Devis signé" description={`Signé${doc.signedBy ? ` par ${doc.signedBy}` : ""}. ${issuer.name} a été prévenu.`} />}

        <div className="flex flex-col gap-6 rounded-3xl bg-background p-8 shadow-xs">
          <div className="grid grid-cols-3 gap-4 text-body-sm">
            <Fact label="Montant">{formatAmount(doc.amountTTC)}</Fact>
            <Fact label="Émis le">{formatDate(doc.date)}</Fact>
            <Fact label={type === "quote" ? "Valable" : "Échéance"}>{type === "quote" ? `${doc.validityDays ?? 30} jours` : formatDate(doc.dueDate)}</Fact>
          </div>
          <ul className="flex flex-col divide-y divide-border rounded-2xl inset-ring inset-ring-border">
            {doc.lines.map((l, i) => (
              <li key={i} className="flex justify-between gap-4 px-4 py-3 text-body-sm">
                <span className="text-foreground">
                  {l.label}
                  <span className="block text-body-xs text-muted-foreground">
                    {String(l.quantity).replace(".", ",")} × {formatAmount(l.unitPrice)}
                  </span>
                </span>
                <span className="tabular-nums text-foreground">{formatAmount(t.lineHt(l))}</span>
              </li>
            ))}
          </ul>
          <dl className="ml-auto grid w-64 grid-cols-[1fr_auto] gap-y-1 text-body-sm">
            {t.vatByRate.length > 0 && (
              <>
                <dt className="text-muted-foreground">Total HT</dt>
                <dd className="text-right tabular-nums">{formatAmount(t.ht)}</dd>
                <dt className="text-muted-foreground">TVA</dt>
                <dd className="text-right tabular-nums">{formatAmount(t.vat)}</dd>
              </>
            )}
            <dt className="text-label-md">Total</dt>
            <dd className="text-right text-label-md tabular-nums">{formatAmount(doc.amountTTC)}</dd>
          </dl>
          {canPay && (
            <Button size="lg" iconLeft={<CreditCard />} onClick={() => setDialog("pay")}>
              Payer {formatAmount(due)} par carte
            </Button>
          )}
          {canSign && (
            <Button size="lg" iconLeft={<PenLine />} onClick={() => setDialog("sign")}>
              Signer le devis
            </Button>
          )}
          <p className="text-body-xs text-muted-foreground">
            Document émis par {issuer.name}, à destination de {contactName(db, doc.clientId)}. Facturation propulsée par Abby.
          </p>
        </div>
      </div>
      {dialog === "pay" && <PayDialog amount={due} onClose={() => setDialog(null)} onPay={() => actions.portalPay(doc.id)} />}
      {dialog === "sign" && <SignDialog onClose={() => setDialog(null)} onSign={(name) => actions.portalSign(doc.id, name)} />}
    </div>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-label-md text-foreground">{children}</span>
    </div>
  );
}

/** Paiement simulé : dans le produit, c'est la page de paiement sécurisée de Stripe qui s'ouvre ici. */
function PayDialog({ amount, onClose, onPay }: { amount: number; onClose: () => void; onPay: () => Promise<unknown> }) {
  const [state, setState] = useState<"form" | "busy" | "done">("form");
  return (
    <Dialog open onOpenChange={(o) => !o && state !== "busy" && onClose()}>
      <DialogContent>
        {state === "done" ? (
          <div className="flex flex-col items-center gap-4 py-6 text-center">
            <DecorativeIcon icon={<Check />} tone="primary" size="lg" />
            <DialogTitle>Paiement accepté</DialogTitle>
            <DialogDescription>Un reçu vous est envoyé par e-mail.</DialogDescription>
            <Button onClick={onClose}>Fermer</Button>
          </div>
        ) : (
          <>
            <DialogTitle>Paiement sécurisé</DialogTitle>
            <DialogDescription>Démonstration : la page de paiement Stripe s’ouvre ici dans le produit. Aucune carte n’est demandée dans le proto.</DialogDescription>
            <DialogBody>
              <p className="flex items-center gap-2 rounded-2xl bg-muted p-4 text-body-sm text-foreground">
                <Lock aria-hidden className="icon-sm" /> Montant : <span className="text-label-md tabular-nums">{formatAmount(amount)}</span>
              </p>
            </DialogBody>
            <DialogFooter>
              <Button variant="secondary" onClick={onClose}>
                Annuler
              </Button>
              <Button
                loading={state === "busy"}
                onClick={async () => {
                  setState("busy");
                  const ok = await onPay();
                  setState(ok !== null ? "done" : "form");
                }}
              >
                Simuler le paiement
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function SignDialog({ onClose, onSign }: { onClose: () => void; onSign: (name: string) => Promise<unknown> }) {
  const [name, setName] = useState("");
  const [ok, setOk] = useState(false);
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogTitle>Signer le devis</DialogTitle>
        <DialogDescription>Votre signature électronique vaut « bon pour accord ». Une preuve de signature est jointe au devis.</DialogDescription>
        <DialogBody className="gap-4">
          <Field label="Nom et prénom du signataire">
            <Input autoFocus value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <label className="flex items-center gap-3 text-body-sm text-foreground">
            <input type="checkbox" className="size-4 accent-primary" checked={ok} onChange={(e) => setOk(e.target.checked)} />
            Bon pour accord : j’accepte le devis et ses conditions.
          </label>
        </DialogBody>
        <DialogFooter>
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button
            disabled={!name.trim() || !ok}
            onClick={async () => {
              const res = await onSign(name.trim());
              if (res !== null) onClose();
            }}
          >
            Signer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
