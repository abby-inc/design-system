import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { AppShell } from "./_layout/app-shell";

export const metadata: Metadata = { title: "Nouvelle navigation · Protos Abby" };

// Proto « nouvelle navigation » (spec : docs/sujets/nouvelle-nav/SPEC.md).
// Construit avec src/components/ui et les tokens ; ce qui manque au DS est dans _ui (ds-gaps.md).
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Suspense>
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}
