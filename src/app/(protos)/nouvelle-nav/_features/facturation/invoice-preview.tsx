"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatDate } from "../../_data/format";
import { invoiceTotals } from "../../_data/selectors";
import { useDb } from "../../_data/store";
import type { Account, BillingSettings, Contact, Invoice, InvoiceLine, SalesDocType } from "../../_data/types";

/** L'émetteur par défaut (profil de démo), quand le scénario n'a pas encore de profil d'entreprise. */
export const ISSUER = {
  name: "Camille Martin EI",
  address: "12 rue de l’Exemple, 69001 Lyon",
  email: "camille@exemple.fr",
  siret: "912 345 678 00017",
  vatNumber: "FR 12 912345678",
};

/** L'émetteur imprimé sur les documents : le profil de l'entreprise. */
export function useIssuer() {
  const db = useDb();
  const c = db.company;
  if (!c) return { name: "", address: "", email: "", siret: "", vatNumber: "", legal: "" as string, pending: false };
  return {
    name: c.name || "Votre entreprise",
    address: c.address ?? "",
    email: c.email ?? "",
    siret: c.siret ?? "",
    vatNumber: c.vatNumber ?? "",
    legal: [c.legalForm !== "EI" ? c.legalForm : "", c.capital ? `capital ${c.capital}` : "", c.rcs ?? ""].filter(Boolean).join(" · "),
    pending: c.status === "pending",
  };
}

/** Couleur d'accent des documents (réglage Apparence). Variables primitives du DS, utilisées en style en ligne. */
export const THEME_COLOR: Record<BillingSettings["theme"]["color"], string> = {
  marine: "var(--marine-700)",
  cyan: "var(--cyan-700)",
  vert: "var(--green-700)",
  orange: "var(--orange-600)",
  rouge: "var(--red-600)",
  noir: "var(--grey-900)",
};

export function termLabel(days?: number) {
  if (days === undefined) return "—";
  return days === 0 ? "À réception" : `${days} jours`;
}

const TITLE: Record<SalesDocType, { fr: string; en: string }> = {
  invoice: { fr: "Facture", en: "Invoice" },
  deposit: { fr: "Facture d’acompte", en: "Deposit invoice" },
  credit: { fr: "Avoir", en: "Credit note" },
  quote: { fr: "Devis", en: "Quote" },
};

/** Montant dans la devise du document (euro par défaut). */
export function money(n: number, currency = "EUR", locale: "fr" | "en" = "fr") {
  return new Intl.NumberFormat(locale === "en" ? "en-GB" : "fr-FR", { style: "currency", currency }).format(n);
}

/**
 * Aperçu du document à côté du formulaire, mis à jour à chaque frappe. Ce qui manque reste en gris (barres) :
 * on voit tout de suite ce qu'il reste à remplir.
 */
export function InvoicePreview({
  type = "invoice",
  number,
  client,
  lines,
  vatRate,
  discount,
  term,
  validityDays,
  title,
  deliveryDate,
  relatedNumber,
  account,
  note,
  test,
  currency = "EUR",
  locale = "fr",
  mentions,
  themeOverride,
}: {
  type?: SalesDocType;
  number?: string;
  client?: Contact;
  lines: InvoiceLine[];
  vatRate?: number;
  discount?: Invoice["discount"];
  term?: number;
  validityDays?: number;
  title?: string;
  deliveryDate?: string;
  relatedNumber?: string;
  account?: Account;
  note?: string;
  test?: boolean;
  currency?: string;
  locale?: "fr" | "en";
  mentions?: string[];
  /** Apparence en cours de réglage (personnalisation), avant enregistrement. */
  themeOverride?: BillingSettings["theme"];
}) {
  const t = invoiceTotals(lines, vatRate, discount);
  const db = useDb();
  const ISSUER = useIssuer();
  const theme = themeOverride ?? db.settings.theme;
  const accent = THEME_COLOR[theme.color];
  const mentionsAll = [
    ...(mentions ?? []),
    type !== "quote" && type !== "credit" ? db.settings.mentions.escompte : undefined,
    db.settings.mentions.mediator,
    db.settings.mentions.cgv ? "Conditions générales de vente jointes." : undefined,
    db.settings.mentions.footer,
    ISSUER.legal || undefined,
  ].filter(Boolean) as string[];
  const [today] = useState(() => new Date());
  const m = (n: number) => money(n, currency, locale);
  const en = locale === "en";
  const due = term === undefined ? undefined : new Date(today.getTime() + term * 86_400_000);
  const validUntil = validityDays ? new Date(today.getTime() + validityDays * 86_400_000) : undefined;
  const multiRates = new Set(lines.filter((l) => l.kind !== "disbursement").map((l) => (l.vatRate === null ? 0 : (l.vatRate ?? vatRate ?? 0)))).size > 1;
  const showVat = t.vatByRate.length > 0;

  return (
    <div
      className={cn(
        "relative mx-auto flex w-full max-w-[640px] flex-col overflow-hidden rounded-md bg-card text-body-xs text-card-foreground shadow-lg inset-ring inset-ring-border",
        theme.style === "compact" ? "gap-5 p-8" : "gap-8 p-10",
        theme.style === "moderne" && "border-t-8",
      )}
      style={theme.style === "moderne" ? { borderTopColor: accent } : undefined}
    >
      {/* Filigrane : le document n'a pas de valeur tant qu'il n'est pas finalisé. */}
      <span
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-30 text-[88px] font-bold tracking-widest text-muted select-none"
      >
        {test ? "TEST" : "APERÇU"}
      </span>

      <header className="relative flex items-start justify-between gap-6">
        <div className="flex flex-col gap-1">
          {theme.logo && (
            <span className="mb-2 flex size-10 items-center justify-center rounded-lg text-label-md text-white" style={{ background: accent }}>
              {ISSUER.name.slice(0, 2).toUpperCase()}
            </span>
          )}
          <p className="text-heading-md" style={{ color: accent }}>
            {TITLE[type][en ? "en" : "fr"]}
          </p>
          <p className="flex items-center gap-2 text-body-sm text-muted-foreground">
            {number ?? (en ? "Number given when finalised" : "Numéro attribué à la finalisation")}
            <Badge variant="soft" size="sm">
              {test ? "Test" : "Brouillon"}
            </Badge>
          </p>
          {title && <p className="text-label-md text-foreground">{title}</p>}
          {relatedNumber && (
            <p className="text-muted-foreground">
              {type === "credit" ? (en ? `On invoice ${relatedNumber}` : `Sur la facture ${relatedNumber}`) : `${en ? "Quote" : "Devis"} ${relatedNumber}`}
            </p>
          )}
        </div>
        <dl className="grid grid-cols-[auto_auto] gap-x-3 gap-y-0.5 text-right">
          <dt className="text-muted-foreground">{en ? "Issued" : "Émis le"}</dt>
          <dd>{formatDate(today.toISOString())}</dd>
          {type === "quote" ? (
            <>
              <dt className="text-muted-foreground">{en ? "Valid until" : "Valable jusqu’au"}</dt>
              <dd>{validUntil ? formatDate(validUntil.toISOString()) : <Bar w="w-16" />}</dd>
            </>
          ) : type !== "credit" ? (
            <>
              <dt className="text-muted-foreground">{en ? "Due" : "Échéance"}</dt>
              <dd>{due ? (term === 0 ? (en ? "On receipt" : "À réception") : formatDate(due.toISOString())) : <Bar w="w-16" />}</dd>
            </>
          ) : null}
          {deliveryDate && (
            <>
              <dt className="text-muted-foreground">{en ? "Delivery" : "Livraison"}</dt>
              <dd>{formatDate(deliveryDate)}</dd>
            </>
          )}
        </dl>
      </header>

      <div className="relative grid grid-cols-2 gap-6">
        <div className="flex flex-col gap-0.5">
          <p className="text-label-sm text-muted-foreground">{en ? "From" : "De"}</p>
          {ISSUER.name ? <p className="text-label-md">{ISSUER.name}</p> : <Bar w="w-32" />}
          {ISSUER.address ? <p>{ISSUER.address}</p> : <Bar w="w-40" />}
          {ISSUER.email && <p>{ISSUER.email}</p>}
          {ISSUER.siret ? <p>SIRET {ISSUER.siret}</p> : <Bar w="w-24" />}
          {showVat ? <p>TVA {ISSUER.vatNumber}</p> : null}
        </div>
        <div className="flex flex-col gap-0.5">
          <p className="text-label-sm text-muted-foreground">{en ? "To" : "Pour"}</p>
          {client ? (
            <>
              <p className="text-label-md">{client.name}</p>
              {client.address ? <p>{client.address}</p> : <p className="text-destructive">Adresse manquante</p>}
              {client.email && <p>{client.email}</p>}
              {client.siret && <p>SIRET {client.siret}</p>}
              {client.vatNumber && <p>TVA {client.vatNumber}</p>}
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
          <tr
            className={cn("text-left text-label-sm", theme.style === "moderne" ? "text-white" : "border-b border-foreground")}
            style={theme.style === "moderne" ? { background: accent } : undefined}
          >
            <th className="py-2 pr-3">{en ? "Description" : "Désignation"}</th>
            <th className="py-2 pr-3 text-right">{en ? "Qty" : "Qté"}</th>
            <th className="py-2 pr-3 text-right">{en ? "Unit price" : "Prix unitaire"} {showVat ? "HT" : ""}</th>
            {multiRates && <th className="py-2 pr-3 text-right">TVA</th>}
            <th className="py-2 text-right">Total {showVat ? "HT" : ""}</th>
          </tr>
        </thead>
        <tbody>
          {lines.length ? (
            lines.map((l, i) => (
              <tr key={i} className="border-b border-border align-top">
                <td className="py-2 pr-3">
                  {l.label || <Bar w="w-28" />}
                  {l.description && <span className="block whitespace-pre-line text-muted-foreground">{l.description}</span>}
                  {l.kind === "disbursement" && <span className="block text-muted-foreground">{en ? "Disbursement" : "Débours"}</span>}
                  {l.discount ? <span className="block text-muted-foreground">Remise {l.discount} %</span> : null}
                </td>
                <td className="py-2 pr-3 text-right tabular-nums">
                  {String(l.quantity).replace(".", ",")} {l.unit ?? ""}
                </td>
                <td className="py-2 pr-3 text-right tabular-nums">{m(l.unitPrice)}</td>
                {multiRates && (
                  <td className="py-2 pr-3 text-right tabular-nums">
                    {l.kind === "disbursement" || l.vatRate === null ? "—" : `${String(l.vatRate ?? vatRate ?? 0).replace(".", ",")} %`}
                  </td>
                )}
                <td className="py-2 text-right tabular-nums">{m(t.lineHt(l))}</td>
              </tr>
            ))
          ) : (
            <tr className="border-b border-border">
              <td className="py-3 pr-3">
                <Bar w="w-36" />
              </td>
              <td colSpan={multiRates ? 4 : 3} className="py-3 text-right">
                <Bar w="w-12" className="ml-auto" />
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="relative flex justify-end">
        <dl className="grid w-60 grid-cols-[1fr_auto] gap-x-4 gap-y-1">
          {t.discountAmount > 0 && (
            <>
              <dt className="text-muted-foreground">{en ? "Discount" : "Remise"}</dt>
              <dd className="text-right tabular-nums">−{m(t.discountAmount)}</dd>
            </>
          )}
          {showVat ? (
            <>
              <dt className="text-muted-foreground">Total HT</dt>
              <dd className="text-right tabular-nums">{m(t.ht)}</dd>
              {t.vatByRate.map((v) => (
                <div key={v.rate} className="contents">
                  <dt className="text-muted-foreground">TVA {String(v.rate).replace(".", ",")} %</dt>
                  <dd className="text-right tabular-nums">{m(v.amount)}</dd>
                </div>
              ))}
            </>
          ) : null}
          <dt className="border-t border-foreground pt-1 text-label-md">Total {showVat ? "TTC" : ""}</dt>
          <dd className="border-t border-foreground pt-1 text-right text-label-md tabular-nums">{m(type === "credit" ? -t.ttc : t.ttc)}</dd>
        </dl>
      </div>

      {note && <p className="relative whitespace-pre-line">{note}</p>}

      {type === "quote" && (
        <div className="relative ml-auto flex h-20 w-60 flex-col rounded-md p-3 inset-ring inset-ring-border">
          <span className="text-label-sm">{en ? "Approved, signature" : "Bon pour accord, date et signature"}</span>
        </div>
      )}

      <footer className="relative flex flex-col gap-1 border-t border-border pt-4 text-muted-foreground">
        {type !== "quote" && type !== "credit" && (
          <>
            <p className="text-label-sm text-foreground">{en ? "Payment terms" : "Conditions de paiement"}</p>
            <p>
              Paiement {term === 0 ? "à réception" : term ? `à ${term} jours` : "—"} par virement
              {account?.iban ? ` · IBAN ${account.iban}` : ""}.
            </p>
            <p>Pénalités de retard : 3 fois le taux d’intérêt légal. Indemnité forfaitaire pour frais de recouvrement : 40 €.</p>
          </>
        )}
        {!showVat && <p>TVA non applicable, art. 293 B du CGI.</p>}
        {ISSUER.pending && <p>Entreprise en cours d’immatriculation.</p>}
        {mentionsAll.map((x) => (
          <p key={x}>{x}</p>
        ))}
        {!theme.hideWatermark && <p className="pt-2 text-right">Généré avec Abby</p>}
      </footer>
    </div>
  );
}

function Bar({ w, className }: { w: string; className?: string }) {
  return <span className={cn("inline-block h-2 rounded-full bg-muted align-middle", w, className)} />;
}
