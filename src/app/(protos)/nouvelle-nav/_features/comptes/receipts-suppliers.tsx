"use client";

import { useState } from "react";
import { FileText, Plus, Trash2, Upload } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Empty, EmptyContent, EmptyDescription } from "@/components/ui/empty";
import { Field } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Select, SelectItem } from "@/components/ui/select";
import { formatAmount, formatDate } from "../../_data/format";
import { actions, useDb } from "../../_data/store";
import { routes } from "../../_layout/routes";
import { ProtoPage, ProtoTopBar } from "../../_layout/top-bar";
import { ProtoTable, ProtoTd, ProtoTh, ProtoTr } from "../../_ui/table";

/**
 * Justificatifs en attente : ce qui a été déposé sans transaction correspondante (encore). Dépôt en vrac : Abby
 * lit chaque fichier et le joint seule à la bonne dépense ; ici, on associe le reste à la main.
 */
export function PendingReceipts() {
  const db = useDb();
  const [upload, setUpload] = useState(false);
  return (
    <>
      <ProtoTopBar
        title="Justificatifs en attente"
        subtitle="Comptes"
        backHref={routes.comptes}
        actions={
          <Button iconLeft={<Upload />} onClick={() => setUpload(true)}>
            Déposer des justificatifs
          </Button>
        }
      />
      <ProtoPage>
        <p className="max-w-2xl text-body-md text-muted-foreground">
          Déposez vos tickets et factures en une fois : Abby lit chacun et le joint à la dépense qui correspond. Ceux qui ne trouvent pas encore leur
          transaction attendent ici ; Abby les joindra dès qu’elle arrivera.
        </p>
        {db.pendingReceipts.length === 0 ? (
          <Empty variant="outline">
            <EmptyContent>
              <EmptyDescription>Aucun justificatif en attente.</EmptyDescription>
            </EmptyContent>
          </Empty>
        ) : (
          <ProtoTable>
            <thead>
              <tr>
                <ProtoTh>Fichier</ProtoTh>
                <ProtoTh>Lu par Abby</ProtoTh>
                <ProtoTh>Déposé le</ProtoTh>
                <ProtoTh>Associer à</ProtoTh>
                <ProtoTh />
              </tr>
            </thead>
            <tbody>
              {db.pendingReceipts.map((r) => {
                const candidates = db.transactions
                  .filter((t) => t.status === "booked" && t.amount < 0 && !t.hasReceipt)
                  .sort((a, b) => Math.abs(Math.abs(a.amount) - r.amount) - Math.abs(Math.abs(b.amount) - r.amount))
                  .slice(0, 6);
                return (
                  <ProtoTr key={r.id}>
                    <ProtoTd className="text-label-md">
                      <span className="flex items-center gap-2">
                        <FileText aria-hidden className="icon-sm text-muted-foreground" />
                        {r.name}
                      </span>
                    </ProtoTd>
                    <ProtoTd className="text-muted-foreground">
                      {r.supplier} · {formatAmount(r.amount)}
                    </ProtoTd>
                    <ProtoTd className="text-muted-foreground">{formatDate(r.uploadedAt)}</ProtoTd>
                    <ProtoTd>
                      <div className="w-72">
                        <Select value="" placeholder="Choisir une transaction" onValueChange={(v) => actions.attachPendingReceipt(r.id, v)} aria-label="Transaction">
                          {candidates.map((t) => (
                            <SelectItem key={t.id} value={t.id}>
                              {t.label} · {formatAmount(t.amount)}
                            </SelectItem>
                          ))}
                        </Select>
                      </div>
                    </ProtoTd>
                    <ProtoTd align="right">
                      <IconButton size="sm" variant="ghost" icon={<Trash2 />} aria-label={`Supprimer ${r.name}`} onClick={() => actions.deletePendingReceipt(r.id)} />
                    </ProtoTd>
                  </ProtoTr>
                );
              })}
            </tbody>
          </ProtoTable>
        )}
      </ProtoPage>
      {upload && <UploadDialog onClose={() => setUpload(false)} />}
    </>
  );
}

function UploadDialog({ onClose }: { onClose: () => void }) {
  const [result, setResult] = useState<{ matched: number; pending: number } | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogTitle>Déposer des justificatifs</DialogTitle>
        <DialogDescription>Plusieurs fichiers d’un coup : PDF, photos, e-mails transférés.</DialogDescription>
        <DialogBody>
          {result ? (
            <Alert
              tone="success"
              title={`${result.matched} justificatif${result.matched > 1 ? "s" : ""} joint${result.matched > 1 ? "s" : ""} à leur dépense`}
              description={result.pending ? `${result.pending} en attente : sa transaction n’est pas encore arrivée.` : "Tout a trouvé sa transaction."}
            />
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                const res = await actions.uploadReceipts();
                setBusy(false);
                if (res) setResult(res);
              }}
              className="flex w-full flex-col items-center gap-2 rounded-2xl border border-dashed border-border px-6 py-10 text-body-sm text-muted-foreground outline-none hover:bg-card-hover focus-visible:ring-[3px] focus-visible:ring-ring"
            >
              <Upload aria-hidden className="icon-md" />
              {busy ? "Abby lit vos fichiers…" : "Déposez vos fichiers ici, ou cliquez pour les choisir (3 fichiers de démo)"}
            </button>
          )}
        </DialogBody>
        <DialogFooter>
          <Button onClick={onClose}>{result ? "Terminer" : "Annuler"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Fournisseurs : les tiers de vos dépenses, avec ce que vous leur avez payé. Créés aussi depuis une transaction. */
export function Suppliers() {
  const db = useDb();
  const [creating, setCreating] = useState(false);
  const year = new Date().getFullYear();
  const suppliers = db.contacts
    .filter((c) => c.kind === "supplier")
    .map((c) => {
      const tx = db.transactions.filter((t) => t.counterparty === c.name && t.amount < 0 && t.status === "booked");
      return {
        c,
        spent: tx.filter((t) => new Date(t.date).getFullYear() === year).reduce((s, t) => s + Math.abs(t.amount), 0),
        last: tx.sort((a, b) => b.date.localeCompare(a.date))[0]?.date,
        received: db.received.filter((r) => r.supplierId === c.id).length,
      };
    })
    .sort((a, b) => b.spent - a.spent);
  return (
    <>
      <ProtoTopBar
        title="Fournisseurs"
        subtitle="Comptes"
        backHref={routes.comptes}
        actions={
          <Button iconLeft={<Plus />} onClick={() => setCreating(true)}>
            Nouveau fournisseur
          </Button>
        }
      />
      <ProtoPage>
        <ProtoTable>
          <thead>
            <tr>
              <ProtoTh>Fournisseur</ProtoTh>
              <ProtoTh>E-mail</ProtoTh>
              <ProtoTh>Dernière dépense</ProtoTh>
              <ProtoTh align="right">Factures reçues</ProtoTh>
              <ProtoTh align="right">Dépensé cette année</ProtoTh>
            </tr>
          </thead>
          <tbody>
            {suppliers.map(({ c, spent, last, received }) => (
              <ProtoTr key={c.id}>
                <ProtoTd className="text-label-md">{c.name}</ProtoTd>
                <ProtoTd className="text-muted-foreground">{c.email ?? "—"}</ProtoTd>
                <ProtoTd className="text-muted-foreground">{formatDate(last)}</ProtoTd>
                <ProtoTd align="right" className="tabular-nums text-muted-foreground">
                  {received || "—"}
                </ProtoTd>
                <ProtoTd align="right" className="tabular-nums">
                  {formatAmount(spent)}
                </ProtoTd>
              </ProtoTr>
            ))}
          </tbody>
        </ProtoTable>
      </ProtoPage>
      {creating && <SupplierDialog onClose={() => setCreating(false)} />}
    </>
  );
}

function SupplierDialog({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [siret, setSiret] = useState("");
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogTitle>Nouveau fournisseur</DialogTitle>
        <DialogBody className="gap-4">
          <Field label="Nom">
            <Input autoFocus value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="E-mail">
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field label="SIRET">
            <Input value={siret} onChange={(e) => setSiret(e.target.value)} />
          </Field>
        </DialogBody>
        <DialogFooter>
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button
            disabled={!name.trim()}
            onClick={async () => {
              const ok = await actions.createClient({ kind: "supplier", type: "entreprise", name: name.trim(), email: email || undefined, siret: siret || undefined });
              if (ok) onClose();
            }}
          >
            Ajouter
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
