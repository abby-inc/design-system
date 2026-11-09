"use client";

import { useSearchParams } from "next/navigation";
import type { SalesDocType } from "../../../_data/types";
import { InvoiceEditor } from "../../../_features/facturation/invoice-editor";

// ?type=quote pour un devis, ?client=<id> pour partir d'un client (fiche client, liste des clients).
export default function Page() {
  const params = useSearchParams();
  const type = params.get("type") === "quote" ? "quote" : "invoice";
  return <InvoiceEditor key={`${type}:${params.get("client") ?? ""}`} newType={type as SalesDocType} presetClientId={params.get("client") ?? undefined} />;
}
