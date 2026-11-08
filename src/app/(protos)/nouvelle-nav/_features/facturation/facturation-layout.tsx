"use client";

import type { ReactNode } from "react";
import { ProtoPage, ProtoTopBar } from "../../_layout/top-bar";

/**
 * Facturation : le titre une seule fois (barre du haut), le bouton principal à droite, puis la page.
 * Plus de sous-menu en colonne : les sous-sections sont les onglets de la page (une seule rangée).
 */
export function FacturationLayout({ actions, children }: { actions?: ReactNode; children: ReactNode }) {
  return (
    <>
      <ProtoTopBar title="Facturation" actions={actions} />
      <ProtoPage>{children}</ProtoPage>
    </>
  );
}
