"use client";

import { useRouter } from "next/navigation";
import { ArrowUpRight, Copy, CreditCard, Download, Snowflake, Unlink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { formatDate } from "../../_data/format";
import { actions, toast, useDb } from "../../_data/store";
import { routes } from "../../_layout/routes";
import type { Account } from "../../_data/types";
import { ProtoAmount } from "../../_ui/amount";

// Onglets statiques de la V1 (spec §8.3) : Virements, Cartes, RIB.

export function TransfersTab({ account }: { account: Account }) {
  const db = useDb();
  const recent = db.transactions
    .filter((t) => t.accountId === account.id && t.status === "booked" && /^(VIR|PRLV)/.test(t.label))
    .slice(0, 5);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Nouveau virement</CardTitle>
          <CardDescription>Écran statique dans cette V1.</CardDescription>
        </CardHeader>
        <CardContent className="gap-4">
          <Field label="Bénéficiaire">
            <Input placeholder="Nom ou IBAN" />
          </Field>
          <Field label="Montant">
            <Input placeholder="0,00" append="€" />
          </Field>
          <Field label="Motif">
            <Input placeholder="Facture F-2026-012" />
          </Field>
        </CardContent>
        <CardFooter>
          <Button onClick={() => toast("Virement simulé : rien n’a été envoyé", "info")}>Continuer</Button>
        </CardFooter>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Derniers mouvements</CardTitle>
        </CardHeader>
        <CardContent>
          <ItemGroup>
            {recent.map((t) => (
              <Item key={t.id} className="px-0 py-2" align="center">
                <ItemMedia>
                  <DecorativeIcon icon={<ArrowUpRight />} size="sm" />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{t.label}</ItemTitle>
                  <ItemDescription>{formatDate(t.date)}</ItemDescription>
                </ItemContent>
                <ItemActions>
                  <ProtoAmount value={t.amount} className="text-label-md" />
                </ItemActions>
              </Item>
            ))}
            {!recent.length && <p className="text-body-sm text-muted-foreground">Aucun virement pour l’instant.</p>}
          </ItemGroup>
        </CardContent>
      </Card>
    </div>
  );
}

export function CardsTab() {
  return (
    <div className="grid grid-cols-2 gap-6">
      <Card>
        <CardContent className="gap-4">
          <div className="flex aspect-[1.6] w-full max-w-90 flex-col justify-between rounded-2xl bg-primary p-5 text-primary-foreground shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-label-lg">abby</span>
              <CreditCard aria-hidden className="icon-lg" />
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-mono text-body-md tracking-widest">•••• •••• •••• 4821</span>
              <span className="text-body-xs">CAMILLE MARTIN · 09/29</span>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Carte physique</CardTitle>
          <CardDescription>Plafond de paiement : 3 000 € sur 30 jours</CardDescription>
          <CardAction>
            <Badge variant="soft" tone="success" size="sm">
              Active
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter>
          <Button variant="outline" iconLeft={<Snowflake />} onClick={() => toast("Simulation : carte non modifiée", "info")}>
            Bloquer temporairement
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

export function RibTab({ account }: { account: Account }) {
  const router = useRouter();
  const rows = [
    ["Titulaire", "Camille Martin EI"],
    ["IBAN", account.iban ?? "—"],
    ["BIC", account.type === "pro" ? "SWNBFR22" : "BNPAFRPPXXX"],
    ["Banque", account.type === "pro" ? "Abby, avec Swan" : account.name],
  ];
  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle>Relevé d’identité bancaire</CardTitle>
        <CardDescription>À transmettre à tes clients pour être payé sur ce compte.</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-[8rem_minmax(0,1fr)] gap-y-3">
          {rows.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="font-mono text-foreground">{v}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
      <CardFooter>
        <Button variant="secondary" iconLeft={<Copy />} onClick={() => toast("IBAN copié")}>
          Copier l’IBAN
        </Button>
        <Button variant="outline" iconLeft={<Download />} onClick={() => toast("Téléchargement simulé", "info")}>
          Télécharger le RIB
        </Button>
        {account.type === "bridge" && (
          <Button
            variant="ghost"
            tone="destructive"
            iconLeft={<Unlink />}
            className="ml-auto"
            onClick={async () => {
              if (await actions.disconnectBank(account.id)) router.push(routes.comptes);
            }}
          >
            Déconnecter cette banque
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
