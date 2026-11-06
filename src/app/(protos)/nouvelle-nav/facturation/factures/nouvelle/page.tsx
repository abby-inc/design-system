"use client";

import { FacturationLayout } from "../../../_features/facturation/facturation-layout";
import { InvoiceForm } from "../../../_features/facturation/invoice-form";

export default function Page() {
  return (
    <FacturationLayout>
      <h2 className="text-heading-md text-foreground">Nouvelle facture</h2>
      <InvoiceForm />
    </FacturationLayout>
  );
}
