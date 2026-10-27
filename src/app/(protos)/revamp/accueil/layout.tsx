import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { Lecteur } from "./_proto/proto";

export const metadata: Metadata = { title: "App · Protos Abby" };

// Espace App du revamp : accueil (contrat docs/sujets/revamp/accueil/), boîte de réception, comptes et documents
// (contrat docs/sujets/revamp/boite-documents-comptes/). Une seule coquille et un seul dock pour toutes les pages.
// Construit uniquement avec src/components/ui et les tokens ; ce qui manque au DS est local (_components).
export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense>
      <Lecteur>{children}</Lecteur>
    </Suspense>
  );
}
