"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ALL } from "../_features/comptes/account-switcher";
import { StartScreen } from "../_features/comptes/start-screen";
import { activeAccounts } from "../_data/selectors";
import { useDb } from "../_data/store";
import { routes } from "../_layout/routes";

// Comptes : point de départ tant qu'aucun compte ne sert ; un seul compte → ce compte ; plusieurs → la vue agrégée.
export default function Page() {
  const db = useDb();
  const router = useRouter();
  const accounts = activeAccounts(db);
  const target = accounts.length === 0 ? null : accounts.length === 1 ? accounts[0].id : ALL;
  useEffect(() => {
    if (target) router.replace(routes.compte(target));
  }, [target, router]);
  return target ? null : <StartScreen />;
}
