"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { docType } from "../../_data/selectors";
import { useDb } from "../../_data/store";
import { routes } from "../../_layout/routes";
import { FacturationLayout } from "./facturation-layout";
import { InvoiceEditor } from "./invoice-editor";

/**
 * Adresse d'un document : un brouillon s'ouvre dans l'éditeur plein écran ; un document finalisé s'affiche dans
 * son panneau, par-dessus sa liste (Factures ou Devis). Une seule vue de détail dans tout le proto.
 */
export function InvoiceDetail({ id }: { id: string }) {
  const db = useDb();
  const router = useRouter();
  const doc = db.invoices.find((i) => i.id === id);
  const finalized = doc && doc.status !== "draft";

  useEffect(() => {
    if (!doc || !finalized) return;
    const section = docType(doc) === "quote" ? "onglet=devis&" : "";
    router.replace(`${routes.facturation}?${section}facture=${doc.id}`);
  }, [doc, finalized, router]);

  if (!doc) {
    return (
      <FacturationLayout>
        <Alert tone="warning" title="Document introuvable" description="Il n’existe pas dans ce scénario." />
      </FacturationLayout>
    );
  }
  if (doc.status === "draft") return <InvoiceEditor key={doc.id} invoice={doc} />;
  return null;
}
