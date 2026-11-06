import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

// PROVISOIRE (ds-gaps.md) : frise verticale du cycle de vie d'une facture.

export type ProtoTimelineStep = {
  label: string;
  date?: string;
  state: "done" | "current" | "todo" | "error";
  detail?: string;
};

export function ProtoTimeline({ steps }: { steps: ProtoTimelineStep[] }) {
  return (
    <ol className="flex flex-col">
      {steps.map((s, i) => (
        <li key={s.label} className="flex gap-3">
          <div className="flex flex-col items-center">
            <span
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-full [&_svg]:icon-sm",
                s.state === "done" && "bg-primary text-primary-foreground",
                s.state === "current" && "bg-highlight-soft text-highlight-soft-foreground inset-ring-2 inset-ring-highlight",
                s.state === "todo" && "bg-muted text-muted-foreground",
                s.state === "error" && "bg-destructive text-destructive-foreground",
              )}
            >
              {s.state === "done" && <Check aria-hidden />}
              {s.state === "error" && <X aria-hidden />}
            </span>
            {i < steps.length - 1 && (
              <span className={cn("my-1 w-0.5 flex-1", s.state === "done" ? "bg-primary" : "bg-border")} />
            )}
          </div>
          <div className="flex min-h-12 flex-col pb-4">
            <span className={cn("text-label-md", s.state === "todo" ? "text-muted-foreground" : "text-foreground")}>
              {s.label}
            </span>
            {s.date && <span className="text-body-sm text-muted-foreground">{s.date}</span>}
            {s.detail && <span className="mt-1 text-body-sm text-destructive-soft-foreground">{s.detail}</span>}
          </div>
        </li>
      ))}
    </ol>
  );
}
