import { cn } from "@/lib/utils";

/**
 * Barre de progression, locale au proto : le DS n'en a pas (Slider détourné interdit). Notée dans audit-ds.md.
 * Rôle progressbar : la valeur est lue par les lecteurs d'écran, la barre n'est qu'un appui visuel.
 */
export function Progression({
  valeur,
  total,
  libelle,
  className,
}: {
  valeur: number;
  total: number;
  libelle: string;
  className?: string;
}) {
  const part = total > 0 ? Math.min(1, valeur / total) : 0;
  return (
    <div
      role="progressbar"
      aria-label={libelle}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={valeur}
      className={cn(
        "h-1.5 w-full overflow-hidden rounded-full bg-background",
        className,
      )}
    >
      <div
        className="h-full rounded-full bg-primary transition-[width] duration-300 ease-out motion-reduce:transition-none"
        style={{ width: `${part * 100}%` }}
      />
    </div>
  );
}
