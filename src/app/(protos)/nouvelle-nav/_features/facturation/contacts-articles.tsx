"use client";

import { Badge } from "@/components/ui/badge";
import { formatAmount } from "../../_data/format";
import { useDb } from "../../_data/store";
import { ProtoTable, ProtoTd, ProtoTh, ProtoTr } from "../../_ui/table";
import { FacturationLayout } from "./facturation-layout";
import { Empty, EmptyContent, EmptyDescription } from "@/components/ui/empty";

export function Contacts() {
  const db = useDb();
  return (
    <FacturationLayout>
      <h2 className="text-heading-md text-foreground">Contacts</h2>
      {db.contacts.length ? (
        <ProtoTable>
          <thead>
            <tr>
              <ProtoTh>Nom</ProtoTh>
              <ProtoTh>Type</ProtoTh>
              <ProtoTh>E-mail</ProtoTh>
            </tr>
          </thead>
          <tbody>
            {db.contacts.map((c) => (
              <ProtoTr key={c.id}>
                <ProtoTd className="text-label-md">{c.name}</ProtoTd>
                <ProtoTd>
                  <Badge variant="soft" tone={c.kind === "client" ? "info" : "neutral"} size="sm">
                    {c.kind === "client" ? "Client" : "Fournisseur"}
                  </Badge>
                </ProtoTd>
                <ProtoTd className="text-muted-foreground">{c.email ?? "—"}</ProtoTd>
              </ProtoTr>
            ))}
          </tbody>
        </ProtoTable>
      ) : (
        <Empty variant="outline">
          <EmptyContent>
            <EmptyDescription>Aucun contact pour l’instant.</EmptyDescription>
          </EmptyContent>
        </Empty>
      )}
    </FacturationLayout>
  );
}

export function Articles() {
  const db = useDb();
  return (
    <FacturationLayout>
      <h2 className="text-heading-md text-foreground">Articles</h2>
      {db.articles.length ? (
        <ProtoTable>
          <thead>
            <tr>
              <ProtoTh>Article</ProtoTh>
              <ProtoTh>Unité</ProtoTh>
              <ProtoTh align="right">Prix unitaire TTC</ProtoTh>
            </tr>
          </thead>
          <tbody>
            {db.articles.map((a) => (
              <ProtoTr key={a.id}>
                <ProtoTd className="text-label-md">{a.name}</ProtoTd>
                <ProtoTd className="text-muted-foreground">{a.unit}</ProtoTd>
                <ProtoTd align="right">{formatAmount(a.unitPrice)}</ProtoTd>
              </ProtoTr>
            ))}
          </tbody>
        </ProtoTable>
      ) : (
        <Empty variant="outline">
          <EmptyContent>
            <EmptyDescription>Aucun article pour l’instant.</EmptyDescription>
          </EmptyContent>
        </Empty>
      )}
    </FacturationLayout>
  );
}
