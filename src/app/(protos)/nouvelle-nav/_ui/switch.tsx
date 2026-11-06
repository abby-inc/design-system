"use client";

import { cn } from "@/lib/utils";

/** Interrupteur (manque du DS) : « Enregistrer ce bénéficiaire », paramètres de carte. Tokens du DS uniquement. */
export function ProtoSwitch({
  checked,
  onCheckedChange,
  label,
  description,
  disabled,
}: {
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <label className={cn("flex items-center gap-4", disabled ? "opacity-50" : "cursor-pointer")}>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-label-md text-foreground">{label}</span>
        {description && <span className="text-body-sm text-muted-foreground">{description}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
        className={cn(
          "relative h-6 w-10 shrink-0 rounded-full outline-none transition-colors duration-fast focus-visible:ring-[3px] focus-visible:ring-ring",
          checked ? "bg-primary" : "bg-muted-foreground/30",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 size-5 rounded-full bg-background shadow-xs transition-transform duration-fast",
            checked ? "translate-x-4.5" : "translate-x-0.5",
          )}
        />
      </button>
    </label>
  );
}
