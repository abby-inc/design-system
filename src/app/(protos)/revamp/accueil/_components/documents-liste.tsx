"use client";

import type { ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronRight, Download, FileText, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { IconButton } from "@/components/ui/icon-button";
import { NavigationHeader } from "@/components/ui/navigation-header";
import { Select, SelectItem } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useCadre } from "../_lib/cadre";
import { DOCUMENTS, type Document } from "../_lib/compta";

// Liste des documents, trois variantes en comparaison (retour du 27/10 « trouve une autre UI/UX ») : paramètre d'adresse
// vdoc= (temporaire). 1 « tableau » : une table dense, état et téléchargement sur la ligne. 2 « à traiter d'abord » :
// ce qui demande une action en cartes avec son bouton, puis tout le reste rangé par nature. 3 « par période » : les
// documents rangés comme le calendrier fiscal (mois, trimestre, année). Consultation commune (documents.tsx).
export type VarianteDocuments = "1" | "2" | "3";

export const VARIANTES_DOCUMENTS: { id: VarianteDocuments; nom: string }[] = [
  { id: "1", nom: "Tableau" },
  { id: "2", nom: "À traiter d’abord" },
  { id: "3", nom: "Par période" },
];

export function ListeDocuments({ onOuvrir }: { onOuvrir: (id: string) => void }) {
  const { app } = useCadre();
  const variante = (useSearchParams().get("vdoc") ?? "1") as VarianteDocuments;
  return (
    <>
      {app && <NavigationHeader platform="app" title="Documents" />}
      <div className={cn("flex w-full flex-col gap-6", app ? "px-4 pt-1 pb-6" : "mx-auto max-w-4xl px-6 py-8")}>
        <header className="flex flex-wrap items-center justify-between gap-3">
          {!app && <h1 className="text-heading-md">Documents</h1>}
          <div className="flex items-center gap-2">
            <ChoixAnnee />
            <Button variant="outline" iconLeft={<Plus />}>
              Importer
            </Button>
          </div>
        </header>
        {variante === "2" ? <ATraiterDabord onOuvrir={onOuvrir} /> : variante === "3" ? <ParPeriode onOuvrir={onOuvrir} /> : <Tableau onOuvrir={onOuvrir} />}
      </div>
    </>
  );
}

function ChoixAnnee() {
  const { app, conteneur } = useCadre();
  return (
    <div className="w-32">
      <Select defaultValue="2026" aria-label="Année" presentation={app ? "sheet" : undefined} container={conteneur}>
        {["2026", "2025", "2024"].map((a) => (
          <SelectItem key={a} value={a}>
            {a}
          </SelectItem>
        ))}
      </Select>
    </div>
  );
}

/** Conteneur en contour, lignes séparées par des filets (contextes en contour, retour du 27/10). */
function Encadre({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("overflow-hidden rounded-2xl ring-1 ring-border", className)}>{children}</div>;
}

function EtatDocument({ document: d }: { document: Document }) {
  return d.attention ? (
    <Badge variant="soft" tone="warning" size="sm">
      {d.etat}
    </Badge>
  ) : (
    <span className="text-body-sm text-muted-foreground">{d.etat}</span>
  );
}

/* ---------- 1 · Tableau ---------- */

function Tableau({ onOuvrir }: { onOuvrir: (id: string) => void }) {
  const { app } = useCadre();
  const sections: { titre: string; documents: Document[] }[] = [
    { titre: "Tenus par Abby", documents: DOCUMENTS.filter((d) => d.famille === "abby") },
    { titre: "Mes fichiers", documents: DOCUMENTS.filter((d) => d.famille === "mes-fichiers") },
  ];
  return (
    <Encadre>
      {!app && (
        <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1.4fr)_5rem] gap-4 border-b border-border px-4 py-2.5 text-label-sm text-muted-foreground">
          <span>Document</span>
          <span>Période</span>
          <span>État</span>
          <span className="sr-only">Actions</span>
        </div>
      )}
      {sections.map((section) => (
        <section key={section.titre} aria-label={section.titre}>
          <h2 className="border-b border-border bg-surface-subtle px-4 py-2 text-label-sm text-muted-foreground">{section.titre}</h2>
          <ul className="divide-y divide-border">
            {section.documents.map((d) => (
              <li key={d.id}>
                <div
                  className={cn(
                    "group relative items-center gap-4 px-4 py-3 transition-colors duration-fast hover:bg-card-hover",
                    app ? "flex" : "grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1.4fr)_5rem]",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => onOuvrir(d.id)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left outline-none after:absolute after:inset-0 focus-visible:after:inset-ring-2 focus-visible:after:inset-ring-focus-border"
                  >
                    <FileText aria-hidden className="icon-md shrink-0 text-muted-foreground" />
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-label-md">{d.titre}</span>
                      {app && <span className="text-body-xs text-muted-foreground">{d.periode}</span>}
                    </span>
                  </button>
                  {!app && <span className="text-body-sm text-muted-foreground">{d.periode}</span>}
                  <span className={cn(app && "shrink-0")}>
                    <EtatDocument document={d} />
                  </span>
                  {!app && (
                    <span className="relative z-10 flex justify-end">
                      <IconButton variant="ghost" size="sm" aria-label={`Télécharger ${d.titre}`} icon={<Download />} />
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Encadre>
  );
}

/* ---------- 2 · À traiter d'abord ---------- */

function ATraiterDabord({ onOuvrir }: { onOuvrir: (id: string) => void }) {
  const aTraiter = DOCUMENTS.filter((d) => d.attention);
  const types = ["Livres", "Déclarations", "Attestations", "Factures", "Bilans", "Mes fichiers"] as const;
  return (
    <>
      {aTraiter.length > 0 && (
        <section aria-labelledby="docs-a-traiter" className="flex flex-col gap-3">
          <h2 id="docs-a-traiter" className="text-label-sm text-muted-foreground">
            À traiter
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {aTraiter.map((d) => (
              <Card key={d.id} variant="outline">
                <CardHeader>
                  <CardTitle as="h3">{d.titre}</CardTitle>
                  <CardDescription>
                    {d.periode} · {d.etat}
                  </CardDescription>
                </CardHeader>
                <CardFooter>
                  <Button size="sm">{d.action}</Button>
                  <Button size="sm" variant="ghost" onClick={() => onOuvrir(d.id)}>
                    Voir
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>
      )}
      <section aria-labelledby="docs-a-jour" className="flex flex-col gap-3">
        <h2 id="docs-a-jour" className="text-label-sm text-muted-foreground">
          À jour
        </h2>
        <Encadre>
          {types.map((type) => {
            const docs = DOCUMENTS.filter((d) => d.type === type && !d.attention);
            if (docs.length === 0) return null;
            return (
              <div key={type} className="border-b border-border px-4 py-3 last:border-b-0">
                <h3 className="pb-1 text-label-md">{type}</h3>
                <ul className="flex flex-col">
                  {docs.map((d) => (
                    <li key={d.id}>
                      <button
                        type="button"
                        onClick={() => onOuvrir(d.id)}
                        className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-lg px-2 py-1.5 text-left outline-none transition-colors duration-fast hover:bg-card-hover focus-visible:inset-ring-2 focus-visible:inset-ring-focus-border"
                      >
                        <span className="min-w-0 flex-1 truncate text-body-sm">{d.titre}</span>
                        <span className="text-body-xs text-muted-foreground">{d.periode}</span>
                        <ChevronRight aria-hidden className="icon-sm text-muted-foreground" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </Encadre>
      </section>
    </>
  );
}

/* ---------- 3 · Par période ---------- */

function ParPeriode({ onOuvrir }: { onOuvrir: (id: string) => void }) {
  const { app } = useCadre();
  const groupes = ["Octobre 2026", "3e trimestre 2026", "Année 2026", "Année 2025", "Mes fichiers"] as const;
  return (
    <ol className={cn("flex flex-col", !app && "gap-0")}>
      {groupes.map((groupe, i) => {
        const docs = DOCUMENTS.filter((d) => d.groupe === groupe);
        if (docs.length === 0) return null;
        return (
          <li key={groupe} className={cn("grid gap-3 py-4", !app && "grid-cols-[10rem_minmax(0,1fr)] gap-6", i > 0 && "border-t border-border")}>
            <h2 className="pt-3 text-label-md">{groupe}</h2>
            <Encadre>
              <ul className="divide-y divide-border">
                {docs.map((d) => (
                  <li key={d.id}>
                    <button
                      type="button"
                      onClick={() => onOuvrir(d.id)}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left outline-none transition-colors duration-fast hover:bg-card-hover focus-visible:inset-ring-2 focus-visible:inset-ring-focus-border"
                    >
                      <span className="min-w-0 flex-1 truncate text-label-md">{d.titre}</span>
                      <EtatDocument document={d} />
                      <ChevronRight aria-hidden className="icon-sm text-muted-foreground" />
                    </button>
                  </li>
                ))}
              </ul>
            </Encadre>
          </li>
        );
      })}
    </ol>
  );
}

