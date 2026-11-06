"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeftRight, Landmark, Link2, Lock, PencilLine, Plus } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatAmount, maskIban } from "../../_data/format";
import { accountTransactions, balance, isToConfirm } from "../../_data/selectors";
import { actions, useDb } from "../../_data/store";
import type { Account } from "../../_data/types";
import { routes } from "../../_layout/routes";
import { ProtoPage, ProtoTopBar } from "../../_layout/top-bar";
import { ProtoSubNav } from "../../_ui/sub-nav";
import { ProtoTabs } from "../../_ui/tabs";
import { AddAccountDialog } from "./add-account";
import { AddTransactionDialog } from "./add-transaction-dialog";
import { CardsTab, RibTab, TransfersTab } from "./static-tabs";
import { TransactionSheet } from "./transaction-sheet";
import { TransactionsTable } from "./transactions-table";

const ICON = { manual: <PencilLine />, pro: <Landmark />, bridge: <Link2 /> };

const TABS: Record<Account["type"], { id: string; label: string }[]> = {
  manual: [{ id: "transactions", label: "Transactions" }],
  pro: [
    { id: "transactions", label: "Transactions" },
    { id: "virements", label: "Virements" },
    { id: "cartes", label: "Cartes" },
    { id: "rib", label: "RIB" },
  ],
  bridge: [
    { id: "transactions", label: "Transactions" },
    { id: "rib", label: "RIB" },
  ],
};

/** Un compte à la fois : sous-navigation « Mes comptes », en-tête, onglets selon le type. */
export function AccountView({ accountId }: { accountId: string }) {
  const db = useDb();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [addTx, setAddTx] = useState(false);
  const [addAccount, setAddAccount] = useState(false);

  const account = db.accounts.find((a) => a.id === accountId);
  const { upcoming, booked } = useMemo(() => accountTransactions(db, accountId), [db, accountId]);

  if (!account) {
    return (
      <>
        <ProtoTopBar title="Comptes" />
        <ProtoPage>
          <Alert tone="warning" title="Ce compte n’existe plus" description="Il a peut-être été supprimé avec le changement de scénario." />
        </ProtoPage>
      </>
    );
  }

  const tab = TABS[account.type].some((t) => t.id === params.get("onglet")) ? params.get("onglet")! : "transactions";
  const txId = params.get("tx");
  const selected = db.transactions.find((t) => t.id === txId) ?? null;
  const locked = db.plan.tier === "free" && account.type !== "manual";
  const toConfirm = booked.filter(isToConfirm).length;

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  };

  const primary =
    account.type === "manual" ? (
      <Button iconLeft={<Plus />} onClick={() => setAddTx(true)}>
        Ajouter une transaction
      </Button>
    ) : account.type === "pro" ? (
      <Button iconLeft={<ArrowLeftRight />} onClick={() => setParam("onglet", "virements")}>
        Faire un virement
      </Button>
    ) : null;

  return (
    <>
      <ProtoTopBar title="Comptes" />
      <div className="flex min-h-0 flex-1">
        <ProtoSubNav
          title="Mes comptes"
          items={db.accounts.map((a) => ({
            href: routes.compte(a.id),
            label: a.name,
            description: formatAmount(balance(db, a.id)),
            icon: ICON[a.type],
            active: a.id === accountId,
          }))}
          footer={
            <Button variant="ghost" iconLeft={<Plus />} className="w-full justify-start" onClick={() => setAddAccount(true)}>
              Ajouter un compte
            </Button>
          }
        />
        <ProtoPage className="min-w-0 flex-1">
          <div className="flex items-end gap-6">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex items-center gap-2">
                <h2 className="text-heading-md text-foreground">{account.name}</h2>
                {account.type === "bridge" && (
                  <Badge variant="soft" tone="highlight" size="sm">
                    Pro
                  </Badge>
                )}
              </div>
              <p className="text-body-sm text-muted-foreground">
                {account.type === "manual" ? "Ajout à la main" : `IBAN ${maskIban(account.iban)}`}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="text-body-sm text-muted-foreground">Solde</span>
              <span className="text-heading-lg tabular-nums text-foreground">{formatAmount(balance(db, account.id))}</span>
            </div>
            {primary}
          </div>

          {TABS[account.type].length > 1 && (
            <ProtoTabs
              tabs={TABS[account.type].map((t) => (t.id === "transactions" ? { ...t, count: toConfirm || undefined } : t))}
              value={tab}
              onChange={(id) => setParam("onglet", id === "transactions" ? null : id)}
            />
          )}

          {tab === "transactions" && (
            <>
              {locked && toConfirm > 0 && (
                <Alert
                  tone="highlight"
                  icon={<Lock />}
                  title={`${toConfirm} transactions attendent une catégorie`}
                  description="Avec Free, la catégorisation de ce compte est verrouillée. Passe à Pro pour la débloquer ; le compte en saisie manuelle reste gratuit."
                  action={
                    <Button variant="outline" size="sm" onClick={() => actions.setPlan("pro")}>
                      Passer à Pro
                    </Button>
                  }
                />
              )}
              <TransactionsTable
                account={account}
                upcoming={upcoming}
                booked={booked}
                locked={locked}
                selectedId={selected?.id}
                onSelect={(id) => setParam("tx", id)}
                onAdd={account.type === "manual" ? () => setAddTx(true) : undefined}
              />
            </>
          )}
          {tab === "virements" && <TransfersTab account={account} />}
          {tab === "cartes" && <CardsTab />}
          {tab === "rib" && <RibTab account={account} />}
        </ProtoPage>
      </div>
      <TransactionSheet tx={selected} onClose={() => setParam("tx", null)} />
      {account.type === "manual" && <AddTransactionDialog accountId={account.id} open={addTx} onOpenChange={setAddTx} />}
      <AddAccountDialog open={addAccount} onOpenChange={setAddAccount} />
    </>
  );
}
