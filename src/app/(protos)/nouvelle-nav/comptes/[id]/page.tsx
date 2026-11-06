"use client";

import { useParams } from "next/navigation";
import { AccountView } from "../../_features/comptes/account-view";

export default function Page() {
  const { id } = useParams<{ id: string }>();
  return <AccountView accountId={id} />;
}
