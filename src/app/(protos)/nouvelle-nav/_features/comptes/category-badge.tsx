import { Lock, Paperclip, Split as SplitIcon, Sparkles, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Transaction } from "../../_data/types";
import { isPersonal } from "../../_data/selectors";

/** Catégorie : confirmée (neutre), suggérée (rose + étincelle, à confirmer), ventilée, perso, verrouillée. */
export function CategoryBadge({ tx, locked }: { tx: Transaction; locked?: boolean }) {
  if (isPersonal(tx)) {
    return (
      <Badge variant="outline" size="sm" iconLeft={<UserRound aria-hidden />} title="Catégorie personnelle : hors de votre compta">
        {tx.splits?.length ? "Perso" : (tx.category ?? "Perso")}
      </Badge>
    );
  }
  if (tx.categoryConfirmed && tx.splits && tx.splits.length > 1) {
    return (
      <Badge variant="soft" tone="neutral" size="sm" iconLeft={<SplitIcon aria-hidden />} title={tx.splits.map((s) => s.category).join(", ")}>
        {`${tx.splits.length} catégories`}
      </Badge>
    );
  }
  if (tx.categoryConfirmed && tx.category && tx.ai?.includes("category")) {
    // Posée par Abby : elle compte déjà, l'utilisateur peut la changer s'il veut.
    return (
      <Badge variant="soft" tone="highlight" size="sm" iconLeft={<Sparkles aria-hidden />} title="Catégorie posée par Abby">
        {tx.category}
      </Badge>
    );
  }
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
        Plan Pro
      </Badge>
    );
  }
  return (
    <Badge variant="soft" tone="warning" size="sm">
      À catégoriser
    </Badge>
  );
}

export function VatLabel({ tx }: { tx: Transaction }) {
  if (isPersonal(tx) || !tx.categoryConfirmed) return <span className="text-muted-foreground">—</span>;
  const rates = tx.splits?.length ? [...new Set(tx.splits.map((s) => s.vatRate))] : [tx.vatRate];
  if (rates.length > 1) return <span className="text-muted-foreground">Multiple</span>;
  const r = rates[0];
  if (r === undefined) return <span className="text-muted-foreground">—</span>;
  return <span>{String(r).replace(".", ",")} %</span>;
}

export function ReceiptBadge({ tx }: { tx: Transaction }) {
  if (tx.hasReceipt) return <Paperclip aria-label="Justificatif joint" className="icon-sm text-muted-foreground" />;
  if (tx.amount > 0 || tx.status === "upcoming" || isPersonal(tx)) return <span className="text-muted-foreground">—</span>;
  return (
    <Badge variant="soft" tone="warning" size="sm">
      Manquant
    </Badge>
  );
}
