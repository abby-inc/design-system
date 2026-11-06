import { cn } from "@/lib/utils";
import { formatAmount } from "../_data/format";

// PROVISOIRE (ds-gaps.md) : montant formaté « 1 234,56 € », entrée en vert, chiffres tabulaires.

export function ProtoAmount({
  value,
  sign = true,
  colored = true,
  className,
}: {
  value: number;
  sign?: boolean;
  colored?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "whitespace-nowrap tabular-nums",
        colored && value > 0 && "text-success-soft-foreground",
        className,
      )}
    >
      {formatAmount(value, { sign })}
    </span>
  );
}
