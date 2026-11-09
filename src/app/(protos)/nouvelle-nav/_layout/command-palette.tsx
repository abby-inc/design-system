"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeftRight, Building2, CalendarCheck, FileText, Folder, House, Inbox, Landmark, Plus, Search, Settings, Upload, UserRound } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { formatAmount, formatDate } from "../_data/format";
import { contactName, docType, DOC_LABEL } from "../_data/selectors";
import { useDb } from "../_data/store";
import { routes } from "./routes";

type Item = { id: string; group: string; label: string; hint?: string; icon: ReactNode; href: string };

/** Ouvre la recherche globale depuis n'importe où (champ de la barre du haut, ⌘K). */
export const openSearch = () => window.dispatchEvent(new Event("abby:search"));

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/**
 * Recherche globale (⌘K) : pages, actions, clients, documents, transactions. Les flèches choisissent, Entrée ouvre.
 */
export function CommandPalette() {
  const db = useDb();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("abby:search", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("abby:search", onOpen);
    };
  }, []);

  const items = useMemo<Item[]>(() => {
    const pages: Item[] = [
      { id: "p-home", group: "Pages", label: "Accueil", icon: <House />, href: routes.accueil },
      { id: "p-inbox", group: "Pages", label: "Boîte de réception", icon: <Inbox />, href: routes.boite },
      { id: "p-fact", group: "Pages", label: "Factures", icon: <FileText />, href: routes.facturation },
      { id: "p-devis", group: "Pages", label: "Devis", icon: <FileText />, href: `${routes.facturation}?onglet=devis` },
      { id: "p-cli", group: "Pages", label: "Clients", icon: <UserRound />, href: `${routes.facturation}?onglet=clients` },
      { id: "p-comptes", group: "Pages", label: "Comptes", icon: <Landmark />, href: routes.comptes },
      { id: "p-decl", group: "Pages", label: "Déclarations", icon: <CalendarCheck />, href: routes.declarations },
      { id: "p-docs", group: "Pages", label: "Documents", icon: <Folder />, href: routes.documents },
      { id: "p-recues", group: "Pages", label: "Factures reçues", icon: <Folder />, href: `${routes.documents}?dossier=recues` },
      { id: "p-params", group: "Pages", label: "Paramètres", icon: <Settings />, href: routes.parametres },
    ];
    const actions: Item[] = [
      { id: "a-inv", group: "Actions", label: "Nouvelle facture", icon: <Plus />, href: routes.nouveauDocument("invoice") },
      { id: "a-quote", group: "Actions", label: "Nouveau devis", icon: <Plus />, href: routes.nouveauDocument("quote") },
      { id: "a-receipts", group: "Actions", label: "Déposer des justificatifs", icon: <Upload />, href: `${routes.comptes}/justificatifs` },
      { id: "a-urssaf", group: "Actions", label: "Déclarer à l’URSSAF", icon: <CalendarCheck />, href: routes.declarations },
    ];
    const clients: Item[] = db.contacts
      .filter((c) => c.kind === "client")
      .map((c) => ({ id: c.id, group: "Clients", label: c.name, hint: c.email, icon: <Building2 />, href: `${routes.facturation}?onglet=clients` }));
    const docs: Item[] = db.invoices.map((d) => ({
      id: d.id,
      group: "Documents",
      label: `${DOC_LABEL[docType(d)]} ${d.number ?? "(brouillon)"}`,
      hint: `${contactName(db, d.clientId)} · ${formatAmount(d.amountTTC)}`,
      icon: <FileText />,
      href: d.status === "draft" ? routes.facture(d.id) : `${routes.facturation}?${docType(d) === "quote" ? "onglet=devis&" : ""}facture=${d.id}`,
    }));
    const tx: Item[] = db.transactions.map((t) => ({
      id: t.id,
      group: "Transactions",
      label: t.label,
      hint: `${formatDate(t.date)} · ${formatAmount(t.amount)}`,
      icon: <ArrowLeftRight />,
      href: routes.transaction(t.accountId, t.id),
    }));
    if (!q.trim()) return [...actions, ...pages];
    const n = norm(q.trim());
    const match = (i: Item) => norm(`${i.label} ${i.hint ?? ""}`).includes(n);
    return [
      ...actions.filter(match),
      ...pages.filter(match),
      ...clients.filter(match).slice(0, 4),
      ...docs.filter(match).slice(0, 5),
      ...tx.filter(match).slice(0, 5),
    ];
  }, [db, q]);

  const go = (i: Item) => {
    setOpen(false);
    setQ("");
    router.push(i.href);
  };
  const selected = Math.min(active, Math.max(0, items.length - 1));

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setQ("");
      }}
    >
      <DialogContent size="lg" showClose={false} className="gap-0 p-0">
        <DialogTitle className="sr-only">Rechercher</DialogTitle>
        <div className="flex items-center gap-3 border-b border-border px-5">
          <Search aria-hidden className="icon-md text-muted-foreground" />
          <input
            autoFocus
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, items.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              } else if (e.key === "Enter" && items[selected]) {
                go(items[selected]);
              }
            }}
            placeholder="Rechercher un client, une facture, une transaction, une page…"
            aria-label="Rechercher"
            className="h-14 flex-1 bg-transparent text-body-md text-foreground outline-none placeholder:text-muted-foreground"
          />
          <kbd className="rounded-md bg-muted px-1.5 text-label-sm text-muted-foreground">Échap</kbd>
        </div>
        <ul className="flex max-h-[60vh] flex-col overflow-y-auto p-2" role="listbox">
          {items.length === 0 && <li className="px-3 py-6 text-center text-body-sm text-muted-foreground">Aucun résultat</li>}
          {items.map((i, idx) => (
            <li key={`${i.group}-${i.id}`} role="option" aria-selected={idx === selected}>
              {(idx === 0 || items[idx - 1].group !== i.group) && <p className="px-3 pt-3 pb-1 text-label-sm text-muted-foreground">{i.group}</p>}
              <button
                type="button"
                onMouseEnter={() => setActive(idx)}
                onClick={() => go(i)}
                className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-body-sm", idx === selected ? "bg-muted text-foreground" : "text-foreground")}
              >
                <span className="text-muted-foreground [&_svg]:icon-sm">{i.icon}</span>
                <span className="flex-1 truncate">{i.label}</span>
                {i.hint && <span className="truncate text-body-xs text-muted-foreground">{i.hint}</span>}
              </button>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
