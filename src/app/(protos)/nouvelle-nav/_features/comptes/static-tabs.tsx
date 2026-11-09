"use client";

import { useRouter } from "next/navigation";
import { Copy, Download, Unlink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { actions, toast } from "../../_data/store";
import { routes } from "../../_layout/routes";
import type { Account } from "../../_data/types";

// RIB d'une banque connectée (Bridge). Le compte pro a sa propre page RIB : _features/banque/rib.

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
        <CardDescription>À transmettre à vos clients pour être payé sur ce compte.</CardDescription>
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
