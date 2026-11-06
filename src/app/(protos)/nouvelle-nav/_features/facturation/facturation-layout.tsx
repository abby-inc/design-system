"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { BookUser, FileText, Package } from "lucide-react";
import { routes } from "../../_layout/routes";
import { ProtoTopBar } from "../../_layout/top-bar";
import { ProtoSubNav } from "../../_ui/sub-nav";

/** Facturation : sous-sections Documents de vente, Contacts, Articles. */
export function FacturationLayout({ actions, children }: { actions?: ReactNode; children: ReactNode }) {
  const pathname = usePathname();
  const items = [
    { href: routes.facturation, label: "Documents de vente", icon: <FileText /> },
    { href: routes.contacts, label: "Contacts", icon: <BookUser /> },
    { href: routes.articles, label: "Articles", icon: <Package /> },
  ].map((i) => ({
    ...i,
    active:
      i.href === routes.facturation
        ? pathname === routes.facturation || pathname.startsWith(`${routes.facturation}/factures`)
        : pathname.startsWith(i.href),
  }));
  return (
    <>
      <ProtoTopBar title="Facturation" actions={actions} />
      <div className="flex min-h-0 flex-1">
        <ProtoSubNav title="Facturation" items={items} />
        <div className="flex min-w-0 flex-1 flex-col gap-6 px-8 py-6">{children}</div>
      </div>
    </>
  );
}
