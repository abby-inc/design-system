"use client";

import { CircleAlert, CircleCheck, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { useStore } from "../_data/store";

// PROVISOIRE (ds-gaps.md) : le DS n'a pas de toast.

export function ProtoToaster() {
  const toasts = useStore((s) => s.toasts);
  return (
    <div aria-live="polite" className="pointer-events-none fixed bottom-6 left-1/2 z-toast flex -translate-x-1/2 flex-col items-center gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "flex animate-rise-in items-center gap-2 rounded-full px-4 py-2.5 text-label-md shadow-lg [&_svg]:icon-md",
            t.tone === "destructive" ? "bg-destructive text-destructive-foreground" : "bg-primary text-primary-foreground",
          )}
        >
          {t.tone === "success" && <CircleCheck aria-hidden />}
          {t.tone === "destructive" && <CircleAlert aria-hidden />}
          {t.tone === "info" && <Info aria-hidden />}
          {t.message}
        </div>
      ))}
    </div>
  );
}
