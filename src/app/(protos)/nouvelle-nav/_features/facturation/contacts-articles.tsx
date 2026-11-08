"use client";

import { Badge } from "@/components/ui/badge";
import { formatAmount } from "../../_data/format";
import type { Article, Contact } from "../../_data/types";
import { ProtoTable, ProtoTd, ProtoTh, ProtoTr } from "../../_ui/table";

/** Onglet Clients de Facturation (les fournisseurs relèvent de la compta, pas de la facturation). */
export function ClientsList({ clients }: { clients: Contact[] }) {
  return (
    <ProtoTable>
      <thead>
        <tr>
          <ProtoTh>Nom</ProtoTh>
          <ProtoTh>Type</ProtoTh>
          <ProtoTh>E-mail</ProtoTh>
          <ProtoTh>Adresse</ProtoTh>
        </tr>
      </thead>
      <tbody>
        {clients.map((c) => (
          <ProtoTr key={c.id}>
            <ProtoTd className="text-label-md">{c.name}</ProtoTd>
            <ProtoTd>
              <Badge variant="soft" size="sm">
                {c.type === "particulier" ? "Particulier" : "Entreprise"}
              </Badge>
            </ProtoTd>
            <ProtoTd className="text-muted-foreground">{c.email ?? "—"}</ProtoTd>
            <ProtoTd>
              {c.address ? (
                <span className="text-muted-foreground">{c.address}</span>
              ) : (
                <Badge variant="soft" tone="warning" size="sm">
                  Adresse manquante
                </Badge>
              )}
            </ProtoTd>
          </ProtoTr>
        ))}
      </tbody>
    </ProtoTable>
  );
}

export function ArticlesList({ articles, withVat }: { articles: Article[]; withVat: boolean }) {
  return (
    <ProtoTable>
      <thead>
        <tr>
          <ProtoTh>Article</ProtoTh>
          <ProtoTh>Unité</ProtoTh>
          <ProtoTh align="right">Prix unitaire {withVat ? "HT" : ""}</ProtoTh>
        </tr>
      </thead>
      <tbody>
        {articles.map((a) => (
          <ProtoTr key={a.id}>
            <ProtoTd className="text-label-md">{a.name}</ProtoTd>
            <ProtoTd className="text-muted-foreground">{a.unit}</ProtoTd>
            <ProtoTd align="right" className="tabular-nums">
              {formatAmount(a.unitPrice)}
            </ProtoTd>
          </ProtoTr>
        ))}
      </tbody>
    </ProtoTable>
  );
}
