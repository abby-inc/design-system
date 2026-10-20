import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ProtoShell } from "./_proto/shell";

export const metadata: Metadata = { title: "Onboarding · Protos Abby" };

// Proto de l'onboarding (chantier revamp). Specs : docs/sujets/revamp/onboarding/specs.md ; contrat à côté.
// Construit uniquement avec src/components/ui et les tokens ; ce qui manque au DS est local (_components).
export default function OnboardingLayout({ children }: { children: ReactNode }) {
  return <ProtoShell>{children}</ProtoShell>;
}
