"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  FileText,
  Info,
  Plus,
  Send,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { NavigationHeader } from "@/components/ui/navigation-header";
import { Select, SelectItem } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useCadre } from "../_lib/cadre";
import { useFond } from "../_lib/style-ui";
import {
  DECLARATION,
  DOCUMENTS,
  LIVRE_RECETTES,
  montantTexte,
  type Document,
} from "../_lib/compta";
import { NOM_COMPLET } from "../_lib/donnees";
import { RACINE, useLien, useParametre } from "../_lib/lien";

// Documents (contrat boite-documents-comptes, section 4) : deux familles, « Tenus par Abby » (toujours à jour, en
// lecture seule : on corrige la transaction source) et « Mes fichiers » (importés). Consultation : aperçu, puis
// Télécharger en PDF, Exporter en CSV, Envoyer à mon comptable. Chaque ligne d'un livre mène à sa transaction (CA5).

export function Documents() {
  const { app } = useCadre();
  const [doc, setDoc] = useParametre("doc");
  const courant = DOCUMENTS.find((d) => d.id === doc) ?? null;
  if (courant)
    return <Consultation document={courant} onRetour={() => setDoc(null)} />;
  return (
    <>
      {app && <NavigationHeader platform="app" title="Documents" />}
      <div
        className={cn(
          "flex w-full flex-col gap-8",
          app ? "px-4 pt-1 pb-6" : "mx-auto max-w-4xl px-6 py-8",
        )}
      >
        {!app && (
          <header className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h1 className="text-heading-lg">Documents</h1>
              <p className="text-body-md text-muted-foreground">
                Abby les tient à jour à partir de tes transactions et de tes
                factures.
              </p>
            </div>
            <ChoixAnnee />
          </header>
        )}
        {app && <ChoixAnnee />}
        <Famille
          titre="Tenus par Abby"
          documents={DOCUMENTS.filter((d) => d.famille === "abby")}
          onOuvrir={setDoc}
        />
        <Famille
          titre="Mes fichiers"
          documents={DOCUMENTS.filter((d) => d.famille === "mes-fichiers")}
          onOuvrir={setDoc}
          action={
            <Button variant="outline" size="sm" iconLeft={<Plus />}>
              Importer
            </Button>
          }
        />
      </div>
    </>
  );
}

function ChoixAnnee() {
  const { app, conteneur } = useCadre();
  return (
    <div className="w-40">
      <Select
        defaultValue="2026"
        aria-label="Année"
        presentation={app ? "sheet" : undefined}
        container={conteneur}
      >
        {["2026", "2025", "2024"].map((a) => (
          <SelectItem key={a} value={a}>
            {a}
          </SelectItem>
        ))}
      </Select>
    </div>
  );
}

function Famille({
  titre,
  documents,
  onOuvrir,
  action,
}: {
  titre: string;
  documents: Document[];
  onOuvrir: (id: string) => void;
  action?: ReactNode;
}) {
  return (
    <section aria-label={titre} className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2 px-1">
        <h2 className="text-label-lg">{titre}</h2>
        {action}
      </div>
      <ul className="flex flex-col gap-1">
        {documents.map((d) => (
          <li key={d.id}>
            <Item asChild variant="muted" align="center" className="gap-3 p-3">
              <button type="button" onClick={() => onOuvrir(d.id)}>
                <ItemMedia>
                  <DecorativeIcon
                    icon={<FileText />}
                    tone="neutral"
                    size="sm"
                    className="bg-background"
                  />
                </ItemMedia>
                <ItemContent className="gap-0.5">
                  <ItemTitle>{d.titre}</ItemTitle>
                  <ItemDescription>
                    {d.periode} · {d.etat}
                  </ItemDescription>
                </ItemContent>
                <ItemActions>
                  {d.attention && (
                    <Badge variant="soft" tone="warning" size="sm">
                      À traiter
                    </Badge>
                  )}
                  <ChevronRight aria-hidden />
                </ItemActions>
              </button>
            </Item>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Consultation ---------- */

function Consultation({
  document: d,
  onRetour,
}: {
  document: Document;
  onRetour: () => void;
}) {
  const { app } = useCadre();
  const [envoi, setEnvoi] = useState(false);
  const fond = useFond();
  const abby = d.famille === "abby";
  const actions = (
    <div className={cn("flex flex-col gap-2", app && "mt-auto")}>
      <Button size={app ? "lg" : "md"} iconLeft={<Download />}>
        Télécharger en PDF
      </Button>
      {abby && (
        <Button variant="outline" iconLeft={<FileSpreadsheet />}>
          Exporter en CSV
        </Button>
      )}
      <Button
        variant="outline"
        iconLeft={<Send />}
        onClick={() => setEnvoi(true)}
      >
        Envoyer à mon comptable
      </Button>
    </div>
  );
  const aide = abby && (
    <Alert
      tone="neutral"
      icon={<Info />}
      title="Une ligne à corriger ?"
      description="Elle vient d’une transaction : corrige-la dans Comptes, le document se met à jour."
    />
  );

  if (app) {
    return (
      <>
        <NavigationHeader
          platform="app"
          type="stack"
          title={d.titre}
          onBack={onRetour}
          backLabel="Documents"
        />
        <div className="flex flex-1 flex-col gap-4 px-4 pt-2 pb-6">
          <p className="text-body-sm text-muted-foreground">
            {d.periode} · {d.etat}
          </p>
          <Apercu document={d} />
          {aide}
          {actions}
        </div>
        <EnvoiComptable open={envoi} onOpenChange={setEnvoi} titre={d.titre} />
      </>
    );
  }

  return (
    <div className={cn("flex h-full gap-3 p-3", fond.recul)}>
      <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto rounded-2xl bg-background p-8">
        <Button
          variant="ghost"
          iconLeft={<ArrowLeft />}
          className="self-start"
          onClick={onRetour}
        >
          Documents
        </Button>
        <div className="mx-auto w-full max-w-2xl rounded-2xl bg-background p-8 shadow-sm ring-1 ring-border">
          <Apercu document={d} />
        </div>
      </div>
      <aside className="flex w-80 shrink-0 flex-col gap-5 overflow-y-auto rounded-2xl bg-background p-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-heading-sm">{d.titre}</h1>
          <p className="text-body-sm text-muted-foreground">
            {d.periode} · {d.etat}
          </p>
        </div>
        {actions}
        {aide}
      </aside>
      <EnvoiComptable open={envoi} onOpenChange={setEnvoi} titre={d.titre} />
    </div>
  );
}

/** Aperçu du document. Livre des recettes : chaque ligne mène à sa transaction source. */
function Apercu({ document: d }: { document: Document }) {
  const lien = useLien();
  if (d.id === "livre-recettes") {
    const total = LIVRE_RECETTES.reduce((s, l) => s + l.montant, 0);
    return (
      <div className="flex flex-col gap-4">
        <div>
          <p className="text-label-lg">Livre des recettes 2026</p>
          <p className="text-body-sm text-muted-foreground">
            {NOM_COMPLET} EI · SIRET 912 345 678 00012
          </p>
        </div>
        <ul className="flex flex-col divide-y divide-border">
          {LIVRE_RECETTES.map((l) => {
            const contenu = (
              <>
                <span className="w-14 shrink-0 text-body-sm text-muted-foreground">
                  {l.date}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-label-md">{l.libelle}</span>
                  <span className="block text-body-xs text-muted-foreground">
                    {l.mode}
                  </span>
                </span>
                <span className="text-label-md tabular-nums">
                  {montantTexte(l.montant, false)}
                </span>
              </>
            );
            return (
              <li key={l.libelle}>
                {l.transaction ? (
                  <Link
                    href={lien(`${RACINE}/comptes`, { t: l.transaction })}
                    scroll={false}
                    className="-mx-2 flex items-start gap-3 rounded-lg px-2 py-3 outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring"
                    title="Voir la transaction"
                  >
                    {contenu}
                  </Link>
                ) : (
                  <div className="flex items-start gap-3 py-3">{contenu}</div>
                )}
              </li>
            );
          })}
        </ul>
        <div className="flex justify-between border-t border-border pt-3 text-label-md">
          <span>Total encaissé, octobre</span>
          <span className="tabular-nums">{montantTexte(total, false)}</span>
        </div>
      </div>
    );
  }
  if (d.id === "declaration-ca") {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-label-lg">
          Déclaration de chiffre d’affaires, {DECLARATION.periode}
        </p>
        <Card variant="soft">
          <CardContent className="gap-3">
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">
                Prestations de services
              </span>
              <span className="text-label-md tabular-nums">
                {montantTexte(DECLARATION.ca, false)}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">
                Cotisations estimées
              </span>
              <span className="text-label-md tabular-nums">
                {montantTexte(DECLARATION.cotisations, false)}
              </span>
            </div>
          </CardContent>
        </Card>
        <p className="text-body-sm text-muted-foreground">
          Prête à valider dans la boîte de réception avant le{" "}
          {DECLARATION.echeance}.
        </p>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="text-label-lg">{d.titre}</p>
      <p className="text-body-sm text-muted-foreground">
        Aperçu du document, {d.periode.toLowerCase()}.
      </p>
      <div aria-hidden className="flex flex-col gap-2 pt-2">
        {[92, 78, 85, 60, 88, 70].map((largeur, i) => (
          <span
            key={i}
            className="h-2 rounded-full bg-muted"
            style={{ width: `${largeur}%` }}
          />
        ))}
      </div>
    </div>
  );
}

/** Envoyer à mon comptable : n'existe pas dans l'app aujourd'hui (contrat, mini audit). */
function EnvoiComptable({
  open,
  onOpenChange,
  titre,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  titre: string;
}) {
  const { app, conteneur } = useCadre();
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      presentation={app ? "sheet" : undefined}
    >
      <DialogContent container={conteneur}>
        <DialogTitle>Envoyer à mon comptable</DialogTitle>
        <DialogDescription>{titre}, en PDF et en CSV.</DialogDescription>
        <DialogBody className="flex flex-col gap-4">
          <Field
            label="E-mail du comptable"
            hint="Abby le retient pour la prochaine fois."
          >
            <Input type="email" placeholder="cabinet@exemple.fr" />
          </Field>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button onClick={() => onOpenChange(false)}>Envoyer</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
