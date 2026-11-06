"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ALL } from "../../_features/comptes/account-switcher";
import { TransactionsView } from "../../_features/comptes/transactions-view";
import { activeAccounts } from "../../_data/selectors";
import { useDb } from "../../_data/store";
import { routes } from "../../_layout/routes";

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const db = useDb();
  const router = useRouter();
  const accounts = activeAccounts(db);
  // La vue « Tous les comptes » n'existe qu'à partir de deux comptes.
  const redirect = id === ALL && accounts.length < 2 ? routes.comptes : null;
  useEffect(() => {
    if (redirect) router.replace(redirect);
  }, [redirect, router]);
  return redirect ? null : <TransactionsView accountId={id} />;
}
