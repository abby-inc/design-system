"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Archive, ArchiveRestore, Copy, Ellipsis, FileText, PencilLine, Search, Trash2, Upload } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Empty, EmptyContent, EmptyDescription } from "@/components/ui/empty";
import { Field } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Select, SelectItem } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { formatAmount, formatDate } from "../../_data/format";
import { daysOverdue, docType, DOC_LABEL, isBillable, remainingDue } from "../../_data/selectors";
import { actions, useDb } from "../../_data/store";
import type { Article, Contact, Db, LineKind } from "../../_data/types";
import { routes } from "../../_layout/routes";
import { Chips } from "../../_ui/chips";
import { ProtoTable, ProtoTd, ProtoTh, ProtoTr } from "../../_ui/table";
import { ClientForm } from "./client-form";
import { InvoiceStatusBadge } from "./status";

const KIND_LABEL: Record<LineKind, string> = { service: "Prestation", goods: "Marchandise", disbursement: "Débours" };

/** Onglet Clients de Facturation (les fournisseurs relèvent de la compta, pas de la facturation). */
export function ClientsView({ creating, onCreatingChange }: { creating: boolean; onCreatingChange: (o: boolean) => void }) {
  const db = useDb();
  const [query, setQuery] = useState("");
  const [archived, setArchived] = useState<"active" | "archived">("active");
  const [openId, setOpenId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [importing, setImporting] = useState(false);

  const all = db.contacts.filter((c) => c.kind === "client");
  const clients = all
    .filter((c) => (archived === "archived" ? c.archived : !c.archived))
    .filter((c) => !query || `${c.name} ${c.email ?? ""} ${c.siret ?? ""}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name));
  const opened = all.find((c) => c.id === openId) ?? null;
  const closeForm = () => {
    onCreatingChange(false);
    setEditing(null);
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-80">
          <Input
            iconLeft={<Search />}
            placeholder="Rechercher un client, un e-mail, un SIRET…"
            aria-label="Rechercher un client"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            clearable
            onClear={() => setQuery("")}
          />
        </div>
        <Chips
          legend="Afficher"
          options={[
            { value: "active", label: "Actifs" },
            { value: "archived", label: `Archivés (${all.filter((c) => c.archived).length})` },
          ]}
          value={archived}
          onChange={setArchived}
        />
        <Button variant="ghost" size="sm" className="ml-auto" iconLeft={<Upload />} onClick={() => setImporting(true)}>
          Importer des clients
        </Button>
      </div>

      {clients.length === 0 ? (
        <Empty variant="outline">
          <EmptyContent>
            <EmptyDescription>{all.length ? "Aucun client ne correspond." : "Aucun client pour l’instant. Ils s’ajoutent aussi depuis une facture."}</EmptyDescription>
          </EmptyContent>
        </Empty>
      ) : (
        <ProtoTable>
          <thead>
            <tr>
              <ProtoTh>Nom</ProtoTh>
              <ProtoTh>Type</ProtoTh>
              <ProtoTh>E-mail</ProtoTh>
              <ProtoTh align="right">Facturé cette année</ProtoTh>
              <ProtoTh align="right">À encaisser</ProtoTh>
            </tr>
          </thead>
          <tbody>
            {clients.map((c) => {
              const s = clientStats(db, c.id);
              return (
                <ProtoTr key={c.id} interactive selected={c.id === openId} onClick={() => setOpenId(c.id)}>
                  <ProtoTd className="text-label-md">
                    {c.name}
                    {!c.address && (
                      <Badge variant="soft" tone="warning" size="sm" className="ml-2">
                        Adresse manquante
                      </Badge>
                    )}
                  </ProtoTd>
                  <ProtoTd>
                    <Badge variant="soft" size="sm">
                      {c.type === "particulier" ? "Particulier" : "Entreprise"}
                    </Badge>
                  </ProtoTd>
                  <ProtoTd className="text-muted-foreground">{c.email ?? "—"}</ProtoTd>
                  <ProtoTd align="right" className="tabular-nums">
                    {formatAmount(s.invoiced)}
                  </ProtoTd>
                  <ProtoTd align="right" className={s.late > 0 ? "tabular-nums text-destructive" : "tabular-nums"}>
                    {s.open ? formatAmount(s.open) : "—"}
                  </ProtoTd>
                </ProtoTr>
              );
            })}
          </tbody>
        </ProtoTable>
      )}

      <ClientPanel client={opened} onClose={() => setOpenId(null)} onEdit={(c) => setEditing(c)} />

      <Dialog open={creating || !!editing} onOpenChange={(o) => !o && closeForm()}>
        <DialogContent size="lg">
          <DialogTitle>{editing ? `Modifier ${editing.name}` : "Nouveau client"}</DialogTitle>
          <DialogBody>
            <ClientForm
              key={editing?.id ?? "new"}
              client={editing ?? undefined}
              onCancel={closeForm}
              onDone={(id) => {
                closeForm();
                setOpenId(id);
              }}
            />
          </DialogBody>
        </DialogContent>
      </Dialog>

      <ImportDialog open={importing} onOpenChange={setImporting} />
    </>
  );
}

function clientStats(db: Db, clientId: string) {
  const docs = db.invoices.filter((d) => d.clientId === clientId && isBillable(d) && d.number && d.status !== "cancelled");
  const year = new Date().getFullYear();
  return {
    invoiced: docs.filter((d) => d.date && new Date(d.date).getFullYear() === year).reduce((s, d) => s + d.amountTTC, 0),
    open: docs.filter((d) => ["sent", "accepted", "payment_pending"].includes(d.status)).reduce((s, d) => s + remainingDue(d), 0),
    late: docs.filter((d) => daysOverdue(d) > 0).reduce((s, d) => s + remainingDue(d), 0),
  };
}

/** Fiche client : chiffres clés, coordonnées, contacts, documents ; créer un document pour lui en un clic. */
function ClientPanel({ client, onClose, onEdit }: { client: Contact | null; onClose: () => void; onEdit: (c: Contact) => void }) {
  return (
    <Sheet open={!!client} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="max-w-140">
        {client && <ClientDetail client={client} onClose={onClose} onEdit={onEdit} />}
      </SheetContent>
    </Sheet>
  );
}

function ClientDetail({ client, onClose, onEdit }: { client: Contact; onClose: () => void; onEdit: (c: Contact) => void }) {
  const db = useDb();
  const router = useRouter();
  const s = clientStats(db, client.id);
  const docs = db.invoices.filter((d) => d.clientId === client.id).sort((a, b) => (b.date ?? "9999").localeCompare(a.date ?? "9999"));
  return (
    <>
      <div className="-mt-2 flex justify-end pr-10">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <IconButton size="sm" variant="ghost" icon={<Ellipsis />} aria-label="Plus d’actions" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem icon={<PencilLine />} onSelect={() => onEdit(client)}>
              Modifier
            </DropdownMenuItem>
            <DropdownMenuItem
              icon={client.archived ? <ArchiveRestore /> : <Archive />}
              onSelect={() => actions.updateContact(client.id, { archived: !client.archived }, client.archived ? "Client désarchivé" : "Client archivé")}
            >
              {client.archived ? "Désarchiver" : "Archiver"}
            </DropdownMenuItem>
            {docs.length === 0 && (
              <DropdownMenuItem
                icon={<Trash2 />}
                tone="destructive"
                onSelect={async () => {
                  const ok = await actions.deleteContact(client.id);
                  if (ok !== null) onClose();
                }}
              >
                Supprimer
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="flex flex-col gap-1">
        <SheetTitle>{client.name}</SheetTitle>
        <SheetDescription>
          {client.type === "particulier" ? "Particulier" : "Entreprise"}
          {client.archived ? " · archivé" : ""}
        </SheetDescription>
      </div>
      <SheetBody className="gap-5 pt-2">
        <dl className="grid grid-cols-3 gap-3">
          <Stat label="Facturé cette année">{formatAmount(s.invoiced)}</Stat>
          <Stat label="À encaisser">{formatAmount(s.open)}</Stat>
          <Stat label="En retard" alert={s.late > 0}>
            {formatAmount(s.late)}
          </Stat>
        </dl>
        <Separator />
        <dl className="flex flex-col gap-1 text-body-sm">
          <h3 className="pb-1 text-label-md text-foreground">Coordonnées</h3>
          <Info label="Adresse">{client.address ?? <span className="text-warning-soft-foreground">Manquante, obligatoire sur une facture</span>}</Info>
          <Info label="E-mail">{client.email}</Info>
          <Info label="Téléphone">{client.phone}</Info>
          {client.type !== "particulier" && <Info label="SIRET">{client.siret}</Info>}
          {client.type !== "particulier" && <Info label="TVA intracom.">{client.vatNumber}</Info>}
          <Info label="IBAN">{client.iban}</Info>
          <Info label="Délai de paiement">
            {client.defaultTermDays === undefined ? "Par défaut" : client.defaultTermDays === 0 ? "À réception" : `${client.defaultTermDays} jours`}
          </Info>
        </dl>
        {client.persons?.length ? (
          <>
            <Separator />
            <section className="flex flex-col gap-1 text-body-sm">
              <h3 className="pb-1 text-label-md text-foreground">Contacts</h3>
              {client.persons.map((p, i) => (
                <p key={i} className="text-foreground">
                  {p.name}
                  <span className="text-muted-foreground">
                    {p.role ? ` · ${p.role}` : ""}
                    {p.email ? ` · ${p.email}` : ""}
                  </span>
                </p>
              ))}
            </section>
          </>
        ) : null}
        <Separator />
        <section className="flex flex-col gap-1">
          <h3 className="pb-1 text-label-md text-foreground">Documents</h3>
          {docs.length === 0 && <p className="text-body-sm text-muted-foreground">Aucun document pour ce client.</p>}
          {docs.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() =>
                router.push(d.status === "draft" ? routes.facture(d.id) : `${routes.facturation}?${docType(d) === "quote" ? "onglet=devis&" : ""}facture=${d.id}`)
              }
              className="flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-body-sm outline-none transition-colors duration-fast hover:bg-card-hover focus-visible:ring-[3px] focus-visible:ring-ring"
            >
              <span className="flex items-center gap-2 text-foreground">
                <FileText aria-hidden className="icon-sm text-muted-foreground" />
                {DOC_LABEL[docType(d)]} {d.number ?? "(brouillon)"}
                <span className="text-muted-foreground">{formatDate(d.date)}</span>
              </span>
              <span className="flex items-center gap-3">
                <span className="tabular-nums text-muted-foreground">{formatAmount(docType(d) === "credit" ? -d.amountTTC : d.amountTTC)}</span>
                <InvoiceStatusBadge status={d.status} doc={d} />
              </span>
            </button>
          ))}
        </section>
      </SheetBody>
      <SheetFooter>
        <Button variant="secondary" onClick={() => router.push(routes.nouveauDocument("quote", client.id))}>
          Nouveau devis
        </Button>
        <Button onClick={() => router.push(routes.nouveauDocument("invoice", client.id))}>Nouvelle facture</Button>
      </SheetFooter>
    </>
  );
}

function Stat({ label, alert, children }: { label: string; alert?: boolean; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-xl bg-muted p-3">
      <dt className="text-body-xs text-muted-foreground">{label}</dt>
      <dd className={`text-label-md tabular-nums ${alert ? "text-destructive" : "text-foreground"}`}>{children}</dd>
    </div>
  );
}

function Info({ label, children }: { label: string; children?: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[9rem_1fr] gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-foreground">{children || "—"}</dd>
    </div>
  );
}

/** Import de clients depuis un fichier : Abby reconnaît les colonnes, on vérifie avant d'importer (simulé). */
function ImportDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const [file, setFile] = useState<string | null>(null);
  const rows = [
    { name: "Boulangerie des Arts SAS", email: "contact@boulangerie-arts.fr", address: "3 rue des Arts, 69001 Lyon", type: "entreprise" as const },
    { name: "Marie Durand", email: "marie.durand@exemple.fr", address: "5 allée des Tilleuls, 31000 Toulouse", type: "particulier" as const },
    { name: "Garage Exemple & Fils", email: "", address: "Zone artisanale, 38100 Grenoble", type: "entreprise" as const },
  ];
  const close = () => {
    onOpenChange(false);
    setFile(null);
  };
  return (
    <Dialog open={open} onOpenChange={(o) => !o && close()}>
      <DialogContent size="lg">
        <DialogTitle>Importer des clients</DialogTitle>
        <DialogDescription>Fichier CSV ou Excel. Abby reconnaît les colonnes (nom, e-mail, adresse, SIRET…) ; vous vérifiez avant d’importer.</DialogDescription>
        <DialogBody className="gap-4">
          {!file ? (
            <button
              type="button"
              onClick={() => setFile("clients-2026.csv")}
              className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border px-6 py-10 text-body-sm text-muted-foreground outline-none hover:bg-card-hover focus-visible:ring-[3px] focus-visible:ring-ring"
            >
              <Upload aria-hidden className="icon-md" />
              Déposez votre fichier ici, ou cliquez pour le choisir
            </button>
          ) : (
            <>
              <p className="text-body-sm text-foreground">
                {file} · {rows.length} clients reconnus. Colonnes : Nom → Nom, Mail → E-mail, Adresse complète → Adresse.
              </p>
              <ProtoTable>
                <thead>
                  <tr>
                    <ProtoTh>Nom</ProtoTh>
                    <ProtoTh>E-mail</ProtoTh>
                    <ProtoTh>Adresse</ProtoTh>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <ProtoTr key={r.name}>
                      <ProtoTd className="text-label-md">{r.name}</ProtoTd>
                      <ProtoTd className="text-muted-foreground">{r.email || "—"}</ProtoTd>
                      <ProtoTd className="text-muted-foreground">{r.address}</ProtoTd>
                    </ProtoTr>
                  ))}
                </tbody>
              </ProtoTable>
            </>
          )}
        </DialogBody>
        <DialogFooter>
          <Button variant="secondary" onClick={close}>
            Annuler
          </Button>
          <Button
            disabled={!file}
            onClick={async () => {
              const ok = await actions.importContacts(rows.map((r) => ({ ...r, email: r.email || undefined })));
              if (ok) close();
            }}
          >
            Importer {file ? rows.length : ""} clients
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Onglet Articles : le catalogue qui remplit les lignes des documents. */
export function ArticlesView({ creating, onCreatingChange }: { creating: boolean; onCreatingChange: (o: boolean) => void }) {
  const db = useDb();
  const [editing, setEditing] = useState<Article | null>(null);
  const [query, setQuery] = useState("");
  const business = db.plan.tier === "business";
  const withVat = db.invoices.some((i) => i.vatRate);
  const articles = db.articles.filter((a) => !query || `${a.name} ${a.reference ?? ""}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <>
      <div className="flex items-center gap-3">
        <div className="w-80">
          <Input
            iconLeft={<Search />}
            placeholder="Rechercher un article, une référence…"
            aria-label="Rechercher un article"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            clearable
            onClear={() => setQuery("")}
          />
        </div>
      </div>
      {db.articles.length === 0 ? (
        <Empty variant="outline">
          <EmptyContent>
            <EmptyDescription>Aucun article pour l’instant. Enregistrez ce que vous vendez souvent pour remplir vos factures en un clic.</EmptyDescription>
          </EmptyContent>
        </Empty>
      ) : (
        <ProtoTable>
          <thead>
            <tr>
              <ProtoTh>Article</ProtoTh>
              <ProtoTh>Type</ProtoTh>
              <ProtoTh>Unité</ProtoTh>
              <ProtoTh align="right">Prix {withVat ? "HT" : ""}</ProtoTh>
              {business && <ProtoTh align="right">Marge</ProtoTh>}
              {business && <ProtoTh align="right">Stock</ProtoTh>}
              <ProtoTh />
            </tr>
          </thead>
          <tbody>
            {articles.map((a) => (
              <ProtoTr key={a.id} interactive onClick={() => setEditing(a)}>
                <ProtoTd className="text-label-md">
                  {a.name}
                  {a.reference && <span className="block text-body-xs text-muted-foreground">{a.reference}</span>}
                </ProtoTd>
                <ProtoTd className="text-muted-foreground">{KIND_LABEL[a.kind ?? "service"]}</ProtoTd>
                <ProtoTd className="text-muted-foreground">{a.unit}</ProtoTd>
                <ProtoTd align="right" className="tabular-nums">
                  {formatAmount(a.unitPrice)}
                </ProtoTd>
                {business && (
                  <ProtoTd align="right" className="tabular-nums text-muted-foreground">
                    {a.purchasePrice !== undefined && a.unitPrice ? `${Math.round(((a.unitPrice - a.purchasePrice) / a.unitPrice) * 100)} %` : "—"}
                  </ProtoTd>
                )}
                {business && (
                  <ProtoTd align="right" className={a.stock !== undefined && a.stock <= 5 ? "tabular-nums text-warning-soft-foreground" : "tabular-nums"}>
                    {a.stock ?? "—"}
                  </ProtoTd>
                )}
                <ProtoTd align="right" onClick={(e) => e.stopPropagation()}>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <IconButton size="sm" variant="ghost" icon={<Ellipsis />} aria-label={`Actions sur ${a.name}`} />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem icon={<Copy />} onSelect={() => actions.createArticle({ ...withoutId(a), name: `${a.name} (copie)` })}>
                        Dupliquer
                      </DropdownMenuItem>
                      <DropdownMenuItem icon={<Trash2 />} tone="destructive" onSelect={() => actions.deleteArticle(a.id)}>
                        Supprimer
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </ProtoTd>
              </ProtoTr>
            ))}
          </tbody>
        </ProtoTable>
      )}
      {(creating || editing) && (
        <ArticleDialog key={editing?.id ?? "new"} article={editing} business={business} onClose={() => (onCreatingChange(false), setEditing(null))} />
      )}
    </>
  );
}

function withoutId(a: Article) {
  const copy: Partial<Article> = { ...a };
  delete copy.id;
  return copy;
}

function ArticleDialog({ article, business, onClose }: { article: Article | null; business: boolean; onClose: () => void }) {
  const [f, setF] = useState({
    name: article?.name ?? "",
    reference: article?.reference ?? "",
    unit: article?.unit ?? "",
    unitPrice: article ? String(article.unitPrice).replace(".", ",") : "",
    description: article?.description ?? "",
    purchasePrice: article?.purchasePrice !== undefined ? String(article.purchasePrice).replace(".", ",") : "",
    stock: article?.stock !== undefined ? String(article.stock) : "",
  });
  const [kind, setKind] = useState<LineKind>(article?.kind ?? "service");
  const [vat, setVat] = useState(article?.vatRate === undefined ? "doc" : article.vatRate === null ? "none" : String(article.vatRate));
  const [tried, setTried] = useState(false);
  const n = (s: string) => Number(s.replace(/\s/g, "").replace(",", "."));
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((x) => ({ ...x, [k]: e.target.value }));

  const submit = async () => {
    setTried(true);
    if (!f.name.trim() || !f.unitPrice || !(n(f.unitPrice) >= 0)) return;
    const input = {
      name: f.name.trim(),
      reference: f.reference.trim() || undefined,
      unit: f.unit.trim() || "unité",
      unitPrice: n(f.unitPrice),
      description: f.description.trim() || undefined,
      kind,
      vatRate: vat === "doc" ? undefined : vat === "none" ? null : Number(vat),
      purchasePrice: business && f.purchasePrice ? n(f.purchasePrice) : undefined,
      stock: business && f.stock ? n(f.stock) : undefined,
    };
    const res = article ? await actions.updateArticle(article.id, input) : await actions.createArticle(input);
    if (res) onClose();
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent size="lg">
        <DialogTitle>{article ? "Modifier l’article" : "Nouvel article"}</DialogTitle>
        <DialogBody className="gap-4">
          <div className="grid grid-cols-[1fr_10rem] gap-4">
            <Field label="Nom" error={tried && !f.name.trim() ? "Indiquez le nom" : undefined}>
              <Input autoFocus value={f.name} onChange={set("name")} placeholder="Journée de développement" />
            </Field>
            <Field label="Référence">
              <Input value={f.reference} onChange={set("reference")} />
            </Field>
          </div>
          <Chips legend="Type" options={(Object.keys(KIND_LABEL) as LineKind[]).map((k) => ({ value: k, label: KIND_LABEL[k] }))} value={kind} onChange={setKind} />
          <div className="grid grid-cols-3 gap-4">
            <Field label="Prix unitaire HT" error={tried && !f.unitPrice ? "Indiquez un prix" : undefined}>
              <Input inputMode="decimal" append="€" value={f.unitPrice} onChange={set("unitPrice")} />
            </Field>
            <Field label="Unité">
              <Input value={f.unit} onChange={set("unit")} placeholder="jour, heure, pièce…" />
            </Field>
            <Field label="TVA">
              <Select value={kind === "disbursement" ? "none" : vat} onValueChange={setVat} disabled={kind === "disbursement"}>
                <SelectItem value="doc">Celle du document</SelectItem>
                <SelectItem value="20">20 %</SelectItem>
                <SelectItem value="10">10 %</SelectItem>
                <SelectItem value="5.5">5,5 %</SelectItem>
                <SelectItem value="none">Sans TVA</SelectItem>
              </Select>
            </Field>
          </div>
          <Field label="Description" hint="Reprise sous la désignation sur vos documents.">
            <Textarea rows={2} value={f.description} onChange={set("description")} />
          </Field>
          {business && (
            <div className="grid grid-cols-2 gap-4">
              <Field label="Prix d’achat HT" hint="Pour suivre votre marge.">
                <Input inputMode="decimal" append="€" value={f.purchasePrice} onChange={set("purchasePrice")} />
              </Field>
              <Field label="Stock" hint="Décompté à chaque facture finalisée.">
                <Input inputMode="numeric" value={f.stock} onChange={set("stock")} />
              </Field>
            </div>
          )}
        </DialogBody>
        <DialogFooter>
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button onClick={submit}>{article ? "Enregistrer" : "Créer l’article"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
