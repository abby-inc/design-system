import { Badge } from "@/components/ui/badge";
import type { InvoiceStatus } from "../../_data/types";

export const STATUS_LABEL: Record<InvoiceStatus, string> = {
  draft: "Brouillon",
  sent: "Envoyée",
  accepted: "Acceptée",
  refused: "Refusée",
  payment_pending: "Paiement en cours",
  paid: "Payée",
};

const TONE = {
  draft: "neutral",
  sent: "info",
  accepted: "info",
  refused: "destructive",
  payment_pending: "warning",
  paid: "success",
} as const;

export function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  return (
    <Badge variant="soft" tone={TONE[status]} size="sm">
      {STATUS_LABEL[status]}
    </Badge>
  );
}
