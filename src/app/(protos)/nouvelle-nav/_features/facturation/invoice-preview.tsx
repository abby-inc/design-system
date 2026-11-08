"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatAmount, formatDate } from "../../_data/format";
import { invoiceTotals } from "../../_data/selectors";
import type { Account, Contact, InvoiceLine } from "../../_data/types";

/** L'émetteur : le profil de l'utilisateur du proto (le même que dans Documents). */
export const ISSUER = {
  name: "Camille Martin EI",
  address: "12 rue de l’Exemple, 69001 Lyon",
  email: "camille@exemple.fr",
  siret: "912 345 678 00017",
  vatNumber: "FR 12 912345678",
};

export function termLabel(days?: number) {
  if (days === undefined) return "—";
  return days === 0 ? "À réception" : `${days} jours`;
}

/**
 * Aperçu de la facture à côté du formulaire, mis à jour à chaque frappe. Ce qui manque reste en gris
 * (barres) : on voit tout de suite ce qu'il reste à remplir.
 */
export function InvoicePreview({
  number,
  client,
  lines,
  vatRate,
  term,
  account,
  note,
  test,
}: {
  number?: string;
  client?: Contact;
  lines: InvoiceLine[];
  vatRate?: number;
  term?: number;
  account?: Account;
  note?: string;
  test?: boolean;
}) {
  const { ht, vat, ttc } = invoiceTotals(lines, vatRate);
  const [today] = useState(() => new Date());
  const due = term === undefined ? undefined : new Date(today.getTime() + term * 86_400_000);

  return (
    <div className="relative mx-auto flex w-full max-w-[640px] flex-col gap-8 overflow-hidden rounded-md bg-card p-10 text-body-xs text-card-foreground shadow-lg inset-ring inset-ring-border">
      {/* Filigrane : le document n'a pas de valeur tant qu'il n'est pas finalisé. */}
      <span
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-30 text-[88px] font-bold tracking-widest text-muted select-none"
      >
        {test ? "TEST" : "APERÇU"}
      </span>

      <header className="relative flex items-start justify-between gap-6">
        <div className="flex flex-col gap-1">
          <p className="text-heading-md text-primary">Facture</p>
          <p className="flex items-center gap-2 text-body-sm text-muted-foreground">
            {number ?? "Numéro attribué à la finalisation"}
            <Badge variant="soft" size="sm">
              {test ? "Test" : "Brouillon"}
            </Badge>
          </p>
        </div>
        <dl className="grid grid-cols-[auto_auto] gap-x-3 gap-y-0.5 text-right">
          <dt className="text-muted-foreground">Émise le</dt>
          <dd>{formatDate(today.toISOString())}</dd>
          <dt className="text-muted-foreground">Échéance</dt>
          <dd>{due ? (term === 0 ? "À réception" : formatDate(due.toISOString())) : <Bar w="w-16" />}</dd>
        </dl>
      </header>

      <div className="relative grid grid-cols-2 gap-6">
        <div className="flex flex-col gap-0.5">
          <p className="text-label-sm text-muted-foreground">De</p>
          <p className="text-label-md">{ISSUER.name}</p>
          <p>{ISSUER.address}</p>
          <p>{ISSUER.email}</p>
          <p>SIRET {ISSUER.siret}</p>
          {vatRate ? <p>TVA {ISSUER.vatNumber}</p> : null}
        </div>
        <div className="flex flex-col gap-0.5">
          <p className="text-label-sm text-muted-foreground">Pour</p>
          {client ? (
            <>
              <p className="text-label-md">{client.name}</p>
              {client.address ? <p>{client.address}</p> : <p className="text-destructive">Adresse manquante</p>}
              {client.email && <p>{client.email}</p>}
            </>
          ) : (
            <div className="flex flex-col gap-1.5 pt-1">
              <Bar w="w-32" />
              <Bar w="w-40" />
              <Bar w="w-24" />
            </div>
          )}
        </div>
      </div>

      <table className="relative w-full border-collapse">
        <thead>
          <tr className="border-b border-foreground text-left text-label-sm">
            <th className="py-2 pr-3">Désignation</th>
            <th className="py-2 pr-3 text-right">Qté</th>
            <th className="py-2 pr-3 text-right">Prix unitaire {vatRate ? "HT" : ""}</th>
            <th className="py-2 text-right">Total {vatRate ? "HT" : ""}</th>
          </tr>
        </thead>
        <tbody>
          {lines.length ? (
            lines.map((l, i) => (
              <tr key={i} className="border-b border-border">
                <td className="py-2 pr-3">{l.label || <Bar w="w-28" />}</td>
                <td className="py-2 pr-3 text-right tabular-nums">{l.quantity}</td>
                <td className="py-2 pr-3 text-right tabular-nums">{formatAmount(l.unitPrice)}</td>
                <td className="py-2 text-right tabular-nums">{formatAmount(l.quantity * l.unitPrice)}</td>
              </tr>
            ))
          ) : (
            <tr className="border-b border-border">
              <td className="py-3 pr-3">
                <Bar w="w-36" />
              </td>
              <td colSpan={3} className="py-3 text-right">
                <Bar w="w-12" className="ml-auto" />
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="relative flex justify-end">
        <dl className="grid w-56 grid-cols-[1fr_auto] gap-x-4 gap-y-1">
          {vatRate ? (
            <>
              <dt className="text-muted-foreground">Total HT</dt>
              <dd className="text-right tabular-nums">{formatAmount(ht)}</dd>
              <dt className="text-muted-foreground">TVA {String(vatRate).replace(".", ",")} %</dt>
              <dd className="text-right tabular-nums">{formatAmount(vat)}</dd>
            </>
          ) : null}
          <dt className="border-t border-foreground pt-1 text-label-md">Total {vatRate ? "TTC" : ""}</dt>
          <dd className="border-t border-foreground pt-1 text-right text-label-md tabular-nums">{formatAmount(ttc)}</dd>
        </dl>
      </div>

      {note && <p className="relative whitespace-pre-line">{note}</p>}

      <footer className="relative flex flex-col gap-1 border-t border-border pt-4 text-muted-foreground">
        <p className="text-label-sm text-foreground">Conditions de paiement</p>
        <p>
          Paiement {term === 0 ? "à réception" : term ? `à ${term} jours` : "—"} par virement
          {account?.iban ? ` · IBAN ${account.iban}` : ""}.
        </p>
        <p>
          Pénalités de retard : 3 fois le taux d’intérêt légal. Indemnité forfaitaire pour frais de recouvrement : 40 €.
        </p>
        {!vatRate && <p>TVA non applicable, art. 293 B du CGI.</p>}
      </footer>
    </div>
  );
}

function Bar({ w, className }: { w: string; className?: string }) {
  return <span className={cn("inline-block h-2 rounded-full bg-muted align-middle", w, className)} />;
}
