"use client";

import { useState, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, Ellipsis, FileText, Folder, FolderLock, FolderPlus, Image as ImageIcon, Trash2, Upload } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Empty, EmptyContent, EmptyDescription } from "@/components/ui/empty";
import { Field } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { formatAmount, formatDate } from "../../_data/format";
import { contactName, docType, DOC_LABEL, DOCUMENT_LABEL, isBillable } from "../../_data/selectors";
import { actions, toast, useDb } from "../../_data/store";
import type { Db } from "../../_data/types";
import { routes } from "../../_layout/routes";
import { ProtoPage, ProtoTopBar } from "../../_layout/top-bar";
import { ProtoTable, ProtoTd, ProtoTh, ProtoTr } from "../../_ui/table";
import { declarationLabel } from "../declarations/declaration-shared";
import { EInvoicingSetup } from "./einvoicing-setup";
import { ReceivedBadge, ReceivedPanel } from "./received-invoices";

/** Un fichier, d'où qu'il vienne : même ligne, même comportement. */
type File = { id: string; name: string; date?: string; detail?: ReactNode; open: () => void; user?: boolean; image?: boolean };
type AbbyFolder = { id: string; name: string; description: string; files: File[] };

/**
 * Documents, façon Drive : des dossiers et des fichiers, une seule mise en page partout. Les dossiers d'Abby se
 * remplissent tout seuls (livres, déclarations, factures, justificatifs, contrats) et ne se modifient pas ; à côté,
 * l'utilisateur crée ses dossiers et dépose ses fichiers. Ouvrir un dossier : fil d'Ariane dans la barre du haut.
 */
export function DocumentsGrid() {
  const db = useDb();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const current = params.get("dossier");
  const [receivedId, setReceivedId] = useState<string | null>(null);
  const [setup, setSetup] = useState(false);
  const [newFolder, setNewFolder] = useState(false);
  const open = (id: string | null) => router.push(id ? `${pathname}?dossier=${id}` : pathname, { scroll: false });

  const abby = abbyFolders(db, { openReceived: setReceivedId, go: (href) => router.push(href) });
  const userFolder = db.userFolders.find((f) => f.id === current);
  const abbyFolder = abby.find((f) => f.id === current);
  const userFiles = (folderId?: string): File[] =>
    db.userFiles
      .filter((f) => f.folderId === folderId)
      .map((f) => ({
        id: f.id,
        name: f.name,
        date: f.uploadedAt,
        detail: f.size,
        user: true,
        image: /\.(jpe?g|png|heic)$/i.test(f.name),
        open: () => toast(`Aperçu de ${f.name}`, "info"),
      }));

  const title = abbyFolder?.name ?? userFolder?.name;
  const canAdd = !abbyFolder;

  return (
    <>
      <ProtoTopBar
        title={
          title ? (
            <span className="flex items-center gap-1">
              <button type="button" onClick={() => open(null)} className="rounded text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring">
                Documents
              </button>
              <ChevronRight aria-hidden className="icon-sm text-muted-foreground" />
              {title}
            </span>
          ) : (
            "Documents"
          )
        }
        actions={
          canAdd ? (
            <>
              {!userFolder && (
                <Button variant="secondary" iconLeft={<FolderPlus />} onClick={() => setNewFolder(true)}>
                  Nouveau dossier
                </Button>
              )}
              <Button iconLeft={<Upload />} onClick={() => actions.uploadFiles(userFolder?.id)}>
                Importer des fichiers
              </Button>
            </>
          ) : undefined
        }
      />
      <ProtoPage>
        {!current && (
          <>
            <div className="grid grid-cols-4 gap-3">
              {abby.map((f) => (
                <FolderTile key={f.id} name={f.name} hint={`${f.files.length} fichier${f.files.length > 1 ? "s" : ""}`} abby onClick={() => open(f.id)} />
              ))}
              {db.userFolders.map((f) => (
                <FolderTile
                  key={f.id}
                  name={f.name}
                  hint={`${db.userFiles.filter((x) => x.folderId === f.id).length} fichier(s)`}
                  onClick={() => open(f.id)}
                  onDelete={() => actions.deleteFolder(f.id)}
                />
              ))}
            </div>
            <Files files={userFiles(undefined)} empty="Déposez ici vos propres documents : Kbis, contrats, attestations d’assurance…" />
          </>
        )}

        {abbyFolder && (
          <>
            <p className="text-body-sm text-muted-foreground">{abbyFolder.description}</p>
            {abbyFolder.id === "recues" && db.einvoicing.mandate !== "signed" && (
              <Alert
                tone="info"
                title="Recevez vos factures fournisseurs dans Abby"
                description="Désignez Abby comme plateforme de facturation électronique : chaque facture reçue se joint à la transaction qui la paie, et se range ici."
                action={
                  <Button variant="outline" size="sm" onClick={() => setSetup(true)}>
                    Activer
                  </Button>
                }
              />
            )}
            {abbyFolder.id === "recues" && db.einvoicing.platformDown && (
              <Alert tone="warning" title="Plateforme momentanément indisponible" description="Les factures envoyées pendant l’interruption arriveront à son retour." />
            )}
            <Files files={abbyFolder.files} empty="Rien pour l’instant : Abby range ici les documents au fil de l’eau." />
          </>
        )}

        {userFolder && <Files files={userFiles(userFolder.id)} empty="Dossier vide. Importez des fichiers avec le bouton en haut à droite." />}

        {current && !abbyFolder && !userFolder && (
          <Empty variant="outline">
            <EmptyContent>
              <EmptyDescription>Ce dossier n’existe plus.</EmptyDescription>
            </EmptyContent>
          </Empty>
        )}
      </ProtoPage>

      <ReceivedPanel invoice={db.received.find((r) => r.id === receivedId) ?? null} onClose={() => setReceivedId(null)} />
      {setup && <EInvoicingSetup onClose={() => setSetup(false)} />}
      {newFolder && <NewFolderDialog onClose={() => setNewFolder(false)} />}
    </>
  );
}

/** Les dossiers tenus par Abby, calculés à partir des données du compte. */
function abbyFolders(db: Db, nav: { openReceived: (id: string) => void; go: (href: string) => void }): AbbyFolder[] {
  const pdf = (name: string) => () => toast(`${name}.pdf téléchargé`);
  const sapClients = db.company?.sap
    ? db.contacts
        .filter((c) => c.kind === "client" && c.type === "particulier")
        .map((c) => ({ c, total: db.invoices.filter((i) => i.clientId === c.id && i.status === "paid").reduce((s, i) => s + i.amountTTC, 0) }))
        .filter((x) => x.total > 0)
    : [];
  return [
    {
      id: "comptabilite",
      name: "Livres et comptes",
      description: "Tenus par Abby à partir de vos transactions confirmées. Ils se mettent à jour tout seuls.",
      files: [
        ...db.documents
          .filter((d) => d.kind !== "tva")
          .map((d) => ({ id: d.id, name: `${DOCUMENT_LABEL[d.kind]} ${d.period}`, detail: "Mis à jour aujourd’hui", open: () => nav.go(routes.document(d.id)) })),
        ...sapClients.map(({ c, total }) => ({
          id: `sap_${c.id}`,
          name: `Attestation fiscale ${new Date().getFullYear()} · ${c.name}`,
          detail: `Crédit d’impôt ${formatAmount(total / 2)}`,
          open: pdf(`Attestation fiscale ${c.name}`),
        })),
      ],
    },
    {
      id: "declarations",
      name: "Déclarations",
      description: "Vos déclarations déposées et leurs accusés. Celles à faire arrivent dans la Boîte de réception.",
      files: [
        ...db.declarations
          .filter((d) => d.status === "done" || d.status === "elsewhere")
          .map((d) => ({
            id: d.id,
            name: declarationLabel(d),
            date: d.declaredAt,
            detail: d.status === "elsewhere" ? "Faite hors d’Abby" : d.amount !== undefined ? `${formatAmount(d.amount)}${d.paidBy === "sepa" ? " · prélevé" : ""}` : undefined,
            open: pdf(declarationLabel(d)),
          })),
        ...db.documents.filter((d) => d.kind === "tva").map((d) => ({ id: d.id, name: `Détail de TVA ${d.period}`, detail: "Calcul préparé par Abby", open: () => nav.go(routes.document(d.id)) })),
      ],
    },
    {
      id: "factures",
      name: "Factures émises",
      description: "Le PDF de chaque facture, avoir et devis finalisé, tel que reçu par vos clients.",
      files: db.invoices
        .filter((d) => d.number)
        .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))
        .map((d) => ({
          id: d.id,
          name: `${DOC_LABEL[docType(d)]} ${d.number} · ${contactName(db, d.clientId)}`,
          date: d.date,
          detail: formatAmount(docType(d) === "credit" ? -d.amountTTC : d.amountTTC),
          open: () => nav.go(`${routes.facturation}?${docType(d) === "quote" ? "onglet=devis&" : ""}facture=${d.id}`),
        })),
    },
    {
      id: "recues",
      name: "Factures reçues",
      description: "Les factures de vos fournisseurs, reçues par la facturation électronique. Chacune est aussi jointe à la transaction qui la paie.",
      files: db.received
        .slice()
        .sort((a, b) => b.date.localeCompare(a.date))
        .map((r) => ({
          id: r.id,
          name: `Facture ${r.number} · ${contactName(db, r.supplierId)}`,
          date: r.date,
          detail: (
            <span className="flex items-center justify-end gap-2">
              {formatAmount(r.amountTTC)}
              <ReceivedBadge status={r.status} />
            </span>
          ),
          open: () => nav.openReceived(r.id),
        })),
    },
    {
      id: "justificatifs",
      name: "Justificatifs",
      description: "Les tickets et factures joints à vos dépenses. Pour en ajouter, déposez-les sur la transaction ou dans Comptes.",
      files: db.transactions
        .filter((t) => t.hasReceipt && t.receiptName && t.status === "booked" && !t.receivedInvoiceId)
        .sort((a, b) => b.date.localeCompare(a.date))
        .map((t) => ({
          id: t.id,
          name: t.receiptName!,
          date: t.date,
          detail: `${t.label} · ${formatAmount(t.amount)}`,
          image: /\.(jpe?g|png)$/i.test(t.receiptName!),
          open: () => nav.go(routes.transaction(t.accountId, t.id)),
        })),
    },
    {
      id: "contrats",
      name: "Contrats et mandats",
      description: "Ce que vous avez signé avec Abby et ses partenaires.",
      files: [
        db.einvoicing.mandate === "signed" && { id: "m_pdp", name: "Mandat de facturation électronique.pdf", detail: `Signé par ${db.einvoicing.signer ?? "vous"}`, open: pdf("Mandat de facturation électronique") },
        db.tax.sepaMandate && { id: "m_sepa", name: "Mandat de prélèvement URSSAF.pdf", detail: "Autorisation de prélèvement des cotisations", open: pdf("Mandat SEPA URSSAF") },
        db.accounts.some((a) => a.type === "pro") && { id: "m_swan", name: "Conditions du compte pro.pdf", detail: "Contrat de compte et de carte", open: pdf("Conditions du compte pro") },
        db.settings.mentions.cgv && { id: "m_cgv", name: "Conditions générales de vente.pdf", detail: "Jointes à vos devis et factures", open: pdf("CGV") },
      ].filter(Boolean) as File[],
    },
  ].filter((f) => f.id !== "factures" || db.invoices.some((i) => isBillable(i) || i.number));
}

function FolderTile({ name, hint, abby, onClick, onDelete }: { name: string; hint: string; abby?: boolean; onClick: () => void; onDelete?: () => void }) {
  return (
    <div className="group relative flex items-center gap-3 rounded-2xl p-4 inset-ring inset-ring-border transition-colors duration-fast hover:bg-card-hover">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground [&_svg]:icon-md">{abby ? <FolderLock /> : <Folder />}</span>
      <button type="button" onClick={onClick} className="flex min-w-0 flex-1 flex-col text-left outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-[3px] focus-visible:after:ring-ring">
        <span className="truncate text-label-md text-foreground">{name}</span>
        <span className="text-body-xs text-muted-foreground">{abby ? `Géré par Abby · ${hint}` : hint}</span>
      </button>
      {onDelete && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <IconButton size="sm" variant="ghost" className="relative z-10" icon={<Ellipsis />} aria-label={`Actions sur ${name}`} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem icon={<Trash2 />} tone="destructive" onSelect={onDelete}>
              Supprimer le dossier
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}

/** La liste des fichiers d'un dossier : la même partout. */
function Files({ files, empty }: { files: File[]; empty: string }) {
  if (files.length === 0) {
    return (
      <Empty variant="outline">
        <EmptyContent>
          <EmptyDescription>{empty}</EmptyDescription>
        </EmptyContent>
      </Empty>
    );
  }
  return (
    <ProtoTable>
      <thead>
        <tr>
          <ProtoTh>Nom</ProtoTh>
          <ProtoTh>Date</ProtoTh>
          <ProtoTh align="right">Détail</ProtoTh>
          <ProtoTh />
        </tr>
      </thead>
      <tbody>
        {files.map((f) => (
          <ProtoTr key={f.id} interactive onClick={f.open}>
            <ProtoTd>
              <span className="flex items-center gap-3">
                <span className={cn("text-muted-foreground [&_svg]:icon-sm")}>{f.image ? <ImageIcon /> : <FileText />}</span>
                <span className="text-label-md text-foreground">{f.name}</span>
                {f.user && (
                  <Badge variant="soft" size="sm">
                    Ajouté par vous
                  </Badge>
                )}
              </span>
            </ProtoTd>
            <ProtoTd className="text-muted-foreground">{f.date ? formatDate(f.date) : "—"}</ProtoTd>
            <ProtoTd align="right" className="text-body-sm text-muted-foreground tabular-nums">
              {f.detail}
            </ProtoTd>
            <ProtoTd align="right" onClick={(e) => e.stopPropagation()}>
              {f.user && <UserFileMenu id={f.id} name={f.name} />}
            </ProtoTd>
          </ProtoTr>
        ))}
      </tbody>
    </ProtoTable>
  );
}

function UserFileMenu({ id, name }: { id: string; name: string }) {
  const db = useDb();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton size="sm" variant="ghost" icon={<Ellipsis />} aria-label={`Actions sur ${name}`} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {db.userFolders.map((f) => (
          <DropdownMenuItem key={f.id} icon={<Folder />} onSelect={() => actions.moveFile(id, f.id)}>
            Déplacer dans « {f.name} »
          </DropdownMenuItem>
        ))}
        <DropdownMenuItem icon={<Folder />} onSelect={() => actions.moveFile(id, undefined)}>
          Déplacer à la racine
        </DropdownMenuItem>
        <div role="separator" className="-mx-2 my-2 h-px bg-border" />
        <DropdownMenuItem icon={<Trash2 />} tone="destructive" onSelect={() => actions.deleteFile(id)}>
          Supprimer
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function NewFolderDialog({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState("");
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogTitle>Nouveau dossier</DialogTitle>
        <DialogBody>
          <Field label="Nom du dossier">
            <Input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Contrats clients" />
          </Field>
        </DialogBody>
        <DialogFooter>
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button
            disabled={!name.trim()}
            onClick={async () => {
              const ok = await actions.createFolder(name.trim());
              if (ok) onClose();
            }}
          >
            Créer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
