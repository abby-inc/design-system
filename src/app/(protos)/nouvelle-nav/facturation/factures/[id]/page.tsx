"use client";

import { useParams } from "next/navigation";
import { InvoiceDetail } from "../../../_features/facturation/invoice-detail";

export default function Page() {
  const { id } = useParams<{ id: string }>();
  return <InvoiceDetail id={id} />;
}
