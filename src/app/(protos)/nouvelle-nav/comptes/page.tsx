"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { StartScreen } from "../_features/comptes/start-screen";
import { useDb } from "../_data/store";
import { routes } from "../_layout/routes";

// Comptes : point de départ tant que rien n'existe, sinon le premier compte (pro ou banque en priorité).
export default function Page() {
  const db = useDb();
  const router = useRouter();
  const empty = db.transactions.length === 0 && db.accounts.every((a) => a.type === "manual");
  const first = db.accounts.find((a) => a.type !== "manual") ?? db.accounts[0];
  useEffect(() => {
    if (!empty) router.replace(routes.compte(first.id));
  }, [empty, first, router]);
  return empty ? <StartScreen /> : null;
}
