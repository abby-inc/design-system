import { Badge } from "@/components/ui/badge";
import { docType, quoteExpired } from "../../_data/selectors";
import type { Invoice, InvoiceStatus } from "../../_data/types";

export const STATUS_LABEL: Record<InvoiceStatus, string> = {
  draft: "Brouillon",
  sent: "Envoyée",
  accepted: "Acceptée",
  refused: "Refusée",
  payment_pending: "Paiement en cours",
  paid: "Payée",
  cancelled: "Annulée",
  signed: "Signé",
  declined: "Refusé",
};

type Tone = "neutral" | "info" | "destructive" | "warning" | "success";
const TONE: Record<InvoiceStatus, Tone> = {
  draft: "neutral",
  sent: "info",
  accepted: "info",
  refused: "destructive",
  payment_pending: "warning",
  paid: "success",
  cancelled: "neutral",
  signed: "success",
  declined: "destructive",
};

/** Libellé et couleur d'un statut, selon le type de document (devis au masculin, avoir « émis »). */
export function statusOf(doc: Pick<Invoice, "status" | "type" | "date" | "validityDays">): { label: string; tone: Tone } {
  const type = docType(doc as Invoice);
  if (type === "quote") {
    if (quoteExpired(doc as Invoice)) return { label: "Expiré", tone: "warning" };
    if (doc.status === "sent") return { label: "En attente de signature", tone: "info" };
  }
  if (type === "credit" && doc.status === "sent") return { label: "Émis", tone: "neutral" };
  return { label: STATUS_LABEL[doc.status], tone: TONE[doc.status] };
}

export function InvoiceStatusBadge({ status, doc }: { status: InvoiceStatus; doc?: Pick<Invoice, "type" | "date" | "validityDays"> }) {
  const s = statusOf({ status, type: doc?.type, date: doc?.date, validityDays: doc?.validityDays });
  return (
    <Badge variant="soft" tone={s.tone} size="sm">
      {s.label}
    </Badge>
  );
}
