"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { daysOverdue, docType, quoteExpired } from "../../_data/selectors";
import { useDb } from "../../_data/store";
import { routes } from "../../_layout/routes";
import { ProtoPage, ProtoTopBar } from "../../_layout/top-bar";
import { ProtoTabs } from "../../_ui/tabs";

export type FacturationSection = "factures" | "devis" | "clients" | "articles";

const SECTIONS: { id: FacturationSection; label: string }[] = [
  { id: "factures", label: "Factures" },
  { id: "devis", label: "Devis" },
  { id: "clients", label: "Clients" },
  { id: "articles", label: "Articles" },
];

export const sectionHref = (id: FacturationSection) => (id === "factures" ? routes.facturation : `${routes.facturation}?onglet=${id}`);

/**
 * Facturation, sur le modèle de Comptes : le titre et le bouton principal dans la barre du haut, puis une rangée
 * d'onglets en tête de page. Le compteur d'un onglet dit ce qui attend (factures en retard, devis à signer).
 */
export function FacturationLayout({
  current = "factures",
  actions,
  children,
}: {
  current?: FacturationSection;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const db = useDb();
  const router = useRouter();
  const late = db.invoices.filter((d) => daysOverdue(d) > 0).length;
  const toSign = db.invoices.filter((d) => docType(d) === "quote" && d.status === "sent" && !quoteExpired(d)).length;
  const counts: Partial<Record<FacturationSection, number>> = { factures: late || undefined, devis: toSign || undefined };
  return (
    <>
      <ProtoTopBar title="Facturation" actions={actions} />
      <ProtoPage>
        <ProtoTabs
          tabs={SECTIONS.map((s) => ({ id: s.id, label: s.label, count: counts[s.id] }))}
          value={current}
          onChange={(id) => router.push(sectionHref(id as FacturationSection), { scroll: false })}
        />
        {children}
      </ProtoPage>
    </>
  );
}
