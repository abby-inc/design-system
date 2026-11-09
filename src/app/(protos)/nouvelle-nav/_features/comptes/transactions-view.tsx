"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeftRight, Ellipsis, Lock, Paperclip, Plus, Search, Store } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { Empty, EmptyActions, EmptyContent, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Picto } from "@/components/ui/picto";
import { formatAmount } from "../../_data/format";
import { canDoAccounting } from "../../_data/plans";
import { activeAccounts, balance, isMissingReceipt, isToConfirm, totalBalance } from "../../_data/selectors";
import { actions, useDb } from "../../_data/store";
import type { Transaction } from "../../_data/types";
import { routes } from "../../_layout/routes";
import { ProtoPage, ProtoTopBar } from "../../_layout/top-bar";
import { Chips } from "../../_ui/chips";
import { ProtoTabs } from "../../_ui/tabs";
import { AccountSwitcher, ALL } from "./account-switcher";
import { AddAccountDialog } from "./add-account";
import { AddTransactionDialog } from "./add-transaction-dialog";
import { isProBillingRib } from "../../_backend/banking";
import { CardsTab } from "../banque/cartes";
import { FirstPaymentsEmpty, ProRibTab } from "../banque/rib";
import { TransfersTab } from "../banque/virements";
import { RibTab } from "./static-tabs";
import { TransactionList } from "./transaction-list";
import { TransactionPanel } from "./transaction-panel";
import { UpgradeDialog } from "./upgrade-dialog";

type Filter = "all" | "todo" | "receipt";

const TABS = {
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
  manual: [],
};

/**
 * La vue Transactions : un compte, ou tous les comptes agrégés (dès qu'il y en a plusieurs).
 * Toute la compta se fait ici : catégoriser, ventiler, TVA, justificatifs, perso.
 */
export function TransactionsView({ accountId }: { accountId: string }) {
  const db = useDb();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [addTx, setAddTx] = useState(false);
  const [addAccount, setAddAccount] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [renaming, setRenaming] = useState(false);

  const accounts = activeAccounts(db);
  const aggregated = accountId === ALL;
  const account = aggregated ? undefined : db.accounts.find((a) => a.id === accountId);
  const scope = useMemo(() => (aggregated ? accounts.map((a) => a.id) : [accountId]), [aggregated, accounts, accountId]);
  const typeOf = (id: string) => db.accounts.find((a) => a.id === id)?.type ?? "manual";
  const isLocked = (t: Transaction) => !canDoAccounting(db.plan.tier, typeOf(t.accountId));

  const filter = (params.get("filtre") as Filter) ?? "all";
  const tabs = account ? TABS[account.type] : [];
  const tab = tabs.some((t) => t.id === params.get("onglet")) ? params.get("onglet")! : "transactions";

  const setParam = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  };

  const inScope = useMemo(() => db.transactions.filter((t) => scope.includes(t.accountId)), [db.transactions, scope]);
  const booked = inScope.filter((t) => t.status === "booked").sort((a, b) => b.date.localeCompare(a.date));
  const upcoming = inScope.filter((t) => t.status === "upcoming").sort((a, b) => a.date.localeCompare(b.date));
  const toConfirm = booked.filter(isToConfirm);
  const missing = booked.filter(isMissingReceipt);
  const lockedCount = toConfirm.filter(isLocked).length;

  const q = query.trim().toLowerCase();
  const visible = booked
    .filter((t) =>
      filter === "todo" ? isToConfirm(t) : filter === "receipt" ? isMissingReceipt(t) : true,
    )
    .filter(
      (t) =>
        !q ||
        t.label.toLowerCase().includes(q) ||
        (t.counterparty ?? "").toLowerCase().includes(q) ||
        formatAmount(t.amount).includes(q) ||
        String(Math.abs(t.amount)).includes(q.replace(",", ".")),
    );

  // Le panneau parcourt la liste affichée (filtre et recherche compris).
  const selected = db.transactions.find((t) => t.id === params.get("tx")) ?? null;
  const index = selected ? visible.findIndex((t) => t.id === selected.id) : -1;
  const position =
    index >= 0
      ? { index, total: visible.length, prev: visible[index - 1]?.id, next: visible[index + 1]?.id }
      : undefined;

  if (!aggregated && !account) {
    return (
      <>
        <ProtoTopBar title="Comptes" />
        <ProtoPage>
          <Alert tone="warning" title="Ce compte n’existe plus" description="Il a peut-être disparu avec le changement de scénario." />
        </ProtoPage>
      </>
    );
  }

  const title = aggregated ? "Tous les comptes" : account!.name;
  const shownBalance = aggregated ? totalBalance(db, accounts) : balance(db, account!.id);
  const manualInView = aggregated ? accounts.find((a) => a.type === "manual") : account?.type === "manual" ? account : undefined;

  const primary = account?.type === "pro" ? (
    <Button iconLeft={<ArrowLeftRight />} onClick={() => setParam({ onglet: "virements", nouveau: "1", tx: null })}>
      Effectuer un virement
    </Button>
  ) : manualInView ? (
    <Button iconLeft={<Plus />} onClick={() => setAddTx(true)}>
      Ajouter une transaction
    </Button>
  ) : null;

  return (
    <>
      <ProtoTopBar
        title="Comptes"
        actions={
          <>
            {/* Ce qui sert à toute la compta, au-delà d'un compte : rangé dans un menu, pas en deuxième navigation. */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <IconButton variant="outline" icon={<Ellipsis />} aria-label="Plus d’actions" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem icon={<Paperclip />} onSelect={() => router.push(`${routes.comptes}/justificatifs`)}>
                  Justificatifs en attente{db.pendingReceipts.length ? ` (${db.pendingReceipts.length})` : ""}
                </DropdownMenuItem>
                <DropdownMenuItem icon={<Store />} onSelect={() => router.push(`${routes.comptes}/fournisseurs`)}>
                  Fournisseurs
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            {primary}
          </>
        }
      />
      <ProtoPage>
        <div className="flex items-center gap-6">
          <div className="flex min-w-0 flex-1 flex-col">
            {renaming && account ? (
              <RenameForm account={account} onDone={() => setRenaming(false)} />
            ) : (
              <AccountSwitcher
                accounts={accounts}
                current={aggregated ? ALL : account!.id}
                title={title}
                onAdd={() => setAddAccount(true)}
                onRename={account ? () => setRenaming(true) : undefined}
              />
            )}
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="text-body-sm text-muted-foreground">Solde</span>
            <span className="text-heading-lg tabular-nums text-foreground">{formatAmount(shownBalance)}</span>
          </div>
        </div>

        {tabs.length > 0 && (
          <ProtoTabs
            tabs={tabs.map((t) => (t.id === "transactions" ? { ...t, count: toConfirm.length || undefined } : t))}
            value={tab}
            onChange={(id) => setParam({ onglet: id === "transactions" ? null : id, tx: null })}
          />
        )}

        {account?.type === "pro" && db.plan.tier === "free" && tab !== "cartes" && <BasicPlanBanner />}

        {tab === "transactions" && (
          <>
            {lockedCount > 0 && (
              <Alert
                tone="neutral"
                icon={<Lock />}
                title="Comptabilité automatisée avec le plan Pro"
                description={`${lockedCount} transaction${lockedCount > 1 ? "s" : ""} de votre compte pro ou de votre banque attendent une catégorie. Votre compte reste utilisable : seule la compta est verrouillée.`}
                action={
                  <Button variant="outline" size="sm" onClick={() => setUpgradeOpen(true)}>
                    Passer au plan Pro
                  </Button>
                }
              />
            )}

            {booked.length + upcoming.length === 0 && account?.type === "pro" && !isProBillingRib(db) ? (
              <FirstPaymentsEmpty />
            ) : booked.length + upcoming.length === 0 ? (
              <Empty variant="outline" className="py-14">
                <EmptyMedia>
                  <Picto name="chart" color="rose" size="sm" />
                </EmptyMedia>
                <EmptyContent>
                  <EmptyTitle>Aucune transaction pour l’instant</EmptyTitle>
                  <EmptyDescription>
                    {account?.type === "manual"
                      ? "Ajoutez vos recettes et vos dépenses : votre compta se construit à partir d’elles."
                      : "Vos transactions arrivent ici automatiquement, dès la prochaine synchronisation."}
                  </EmptyDescription>
                </EmptyContent>
                {account?.type === "manual" && (
                  <EmptyActions>
                    <Button iconLeft={<Plus />} onClick={() => setAddTx(true)}>
                      Ajouter une transaction
                    </Button>
                  </EmptyActions>
                )}
              </Empty>
            ) : (
              <>
                <div className="flex items-center gap-4">
                  <div className="w-72">
                    <Input
                      iconLeft={<Search />}
                      placeholder="Rechercher par libellé, montant…"
                      aria-label="Rechercher une transaction"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      clearable
                      onClear={() => setQuery("")}
                    />
                  </div>
                  <Chips
                    legend="Filtrer les transactions"
                    options={[
                      { value: "all", label: "Toutes" },
                      { value: "todo", label: `À catégoriser (${toConfirm.length})` },
                      { value: "receipt", label: `Sans justificatif (${missing.length})` },
                    ]}
                    value={filter}
                    onChange={(f) => setParam({ filtre: f === "all" ? null : f })}
                  />
                </div>
                {visible.length === 0 && (filter !== "all" || q) ? (
                  <Empty variant="outline">
                    <EmptyContent>
                      <EmptyTitle>{filter === "todo" && !q ? "Tout est catégorisé" : "Aucune transaction"}</EmptyTitle>
                      <EmptyDescription>
                        {filter === "todo" && !q ? "Bravo, votre compta est à jour." : "Aucune transaction ne correspond à votre recherche."}
                      </EmptyDescription>
                    </EmptyContent>
                    <EmptyActions>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setQuery("");
                          setParam({ filtre: null });
                        }}
                      >
                        Effacer les filtres
                      </Button>
                    </EmptyActions>
                  </Empty>
                ) : (
                  <>
                    <TransactionList
                      upcoming={filter === "all" && !q ? upcoming : []}
                      booked={visible}
                      accounts={db.accounts}
                      showAccount={aggregated}
                      isLocked={isLocked}
                      selectedId={selected?.id}
                      onSelect={(id) => setParam({ tx: id })}
                    />
                    <p className="text-center text-body-sm text-muted-foreground">Tout y est</p>
                  </>
                )}
              </>
            )}
          </>
        )}
        {tab === "virements" && account && <TransfersTab />}
        {tab === "cartes" && <CardsTab />}
        {tab === "rib" && account && (account.type === "pro" ? <ProRibTab /> : <RibTab account={account} />)}
      </ProtoPage>

      <TransactionPanel
        tx={selected}
        position={position}
        onClose={() => setParam({ tx: null })}
        onNavigate={(id) => setParam({ tx: id })}
      />
      {manualInView && <AddTransactionDialog accountId={manualInView.id} open={addTx} onOpenChange={setAddTx} />}
      <AddAccountDialog open={addAccount} onOpenChange={setAddAccount} />
      <UpgradeDialog
        open={upgradeOpen}
        onOpenChange={setUpgradeOpen}
        plan="pro"
        title="Comptabilité automatisée avec le plan Pro"
        description="Catégories, TVA, ventilation et justificatifs : votre compta se fait directement depuis vos transactions."
      />
    </>
  );
}

/** Renommer le compte en saisie manuelle (« Caisse », « Espèces marché »…). Entrée enregistre, Échap annule. */
function RenameForm({ account, onDone }: { account: { id: string; name: string }; onDone: () => void }) {
  const [name, setName] = useState(account.name);
  const [saving, setSaving] = useState(false);
  const save = async () => {
    if (!name.trim() || name.trim() === account.name) return onDone();
    setSaving(true);
    const ok = await actions.renameAccount(account.id, name);
    setSaving(false);
    if (ok) onDone();
  };
  return (
    <form
      className="flex items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <div className="w-72">
        <Input
          autoFocus
          aria-label="Nom du compte"
          value={name}
          maxLength={40}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && onDone()}
        />
      </div>
      <Button type="submit" size="sm" loading={saving}>
        Enregistrer
      </Button>
      <Button type="button" size="sm" variant="ghost" onClick={onDone}>
        Annuler
      </Button>
    </form>
  );
}

/** Compte pro au plan Basique (après un downgrade, D-13844) : tout reste actif, certaines fonctions sont restreintes. */
function BasicPlanBanner() {
  return (
    <Alert
      tone="info"
      title="Vous êtes passé au plan Basique"
      description="Votre compte pro, vos cartes et vos virements restent actifs mais certaines fonctionnalités sont restreintes."
      action={
        <Button size="sm" onClick={() => actions.setPlan("start")}>
          Passer au plan Start
        </Button>
      }
    />
  );
}
