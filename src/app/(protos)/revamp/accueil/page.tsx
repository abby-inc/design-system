"use client";

import { AccueilApp, AccueilWeb } from "./_components/variantes";
import { useEtat } from "./_lib/etat";

export default function Page() {
  const { etat } = useEtat();
  return etat.vue === "app" ? <AccueilApp /> : <AccueilWeb />;
}
