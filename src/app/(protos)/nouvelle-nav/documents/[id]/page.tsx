"use client";

import { useParams } from "next/navigation";
import { DocumentView } from "../../_features/documents/document-view";

export default function Page() {
  const { id } = useParams<{ id: string }>();
  return <DocumentView id={id} />;
}
