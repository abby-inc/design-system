"use client";

import { useEffect, type ReactNode } from "react";
import { Spinner } from "@/components/ui/spinner";
import { DemoPanel } from "../_debug/demo-panel";
import { SwanConsentHost } from "../_features/banque/consent";
import { actions, useStore } from "../_data/store";
import { ProtoToaster } from "../_ui/toaster";
import { Assistant } from "../_features/intelligence/intelligence";
import { CommandPalette } from "./command-palette";
import { ProtoSidebar } from "./sidebar";

// Coquille : fond sable, menu latéral, page blanche arrondie qui défile seule (comme une app desktop).
export function AppShell({ children }: { children: ReactNode }) {
  const status = useStore((s) => s.status);

  useEffect(() => {
    actions.boot();
    // Panneau de démo : ⌘ + . (Ctrl + . sous Windows).
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === ".") {
        e.preventDefault();
        actions.toggleDemo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (status !== "ready") {
    return (
      <div className="flex h-dvh items-center justify-center bg-canvas">
        <Spinner label="Chargement de votre espace" />
      </div>
    );
  }

  return (
    <div className="flex h-dvh min-w-[1280px] overflow-hidden bg-canvas">
      <ProtoSidebar />
      <main className="my-3 mr-3 flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto rounded-3xl bg-background shadow-xs">
        {children}
      </main>
      <DemoPanel />
      <CommandPalette />
      <Assistant />
      <SwanConsentHost />
      <ProtoToaster />
    </div>
  );
}
