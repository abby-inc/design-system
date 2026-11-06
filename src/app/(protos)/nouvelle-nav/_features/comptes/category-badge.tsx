import { Lock, Paperclip, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Transaction } from "../../_data/types";

/** Catégorie : confirmée (neutre), suggérée (rose + étincelle, à confirmer), verrouillée en Free. */
export function CategoryBadge({ tx, locked }: { tx: Transaction; locked?: boolean }) {
  if (tx.categoryConfirmed && tx.category) {
    return (
      <Badge variant="soft" tone="neutral" size="sm">
        {tx.category}
      </Badge>
    );
  }
  if (locked) {
    return (
      <Badge variant="outline" size="sm" iconLeft={<Lock aria-hidden />}>
        Disponible avec Pro
      </Badge>
    );
  }
  const suggestion = tx.categorySuggested ?? tx.category;
  if (suggestion) {
    return (
      <Badge variant="soft" tone="highlight" size="sm" iconLeft={<Sparkles aria-hidden />} title="Catégorie suggérée, à confirmer">
        {suggestion}
      </Badge>
    );
  }
  return (
    <Badge variant="outline" size="sm">
      À catégoriser
    </Badge>
  );
}

export function ReceiptBadge({ tx }: { tx: Transaction }) {
  if (tx.hasReceipt) return <Paperclip aria-label="Justificatif déposé" className="icon-sm text-muted-foreground" />;
  if (tx.amount > 0 || tx.status === "upcoming") return <span className="text-muted-foreground">—</span>;
  return (
    <Badge variant="soft" tone="warning" size="sm">
      Manquant
    </Badge>
  );
}
