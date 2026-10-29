"use client";

import type { ReactNode } from "react";
import { Download, FileText, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { NavigationHeader } from "@/components/ui/navigation-header";
import { Select, SelectItem } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useCadre } from "../_lib/cadre";
import { DOCUMENTS, type Document } from "../_lib/compta";

// Liste des documents en tableau (choix du 28/10, D24) : une table dense, période, état et téléchargement sur la
// ligne ; « Tenus par Abby » puis « Mes fichiers ». Consultation dans documents.tsx.
export function ListeDocuments({
  onOuvrir,
}: {
  onOuvrir: (id: string) => void;
}) {
  const { app } = useCadre();
  return (
    <>
      {app && <NavigationHeader platform="app" title="Documents" />}
      <div
        className={cn(
          "flex w-full flex-col gap-6",
          app ? "px-4 pt-1 pb-6" : "mx-auto max-w-4xl px-6 py-8",
        )}
      >
        <header className="flex flex-wrap items-center justify-between gap-3">
          {!app && <h1 className="text-heading-md">Documents</h1>}
          <div className="flex items-center gap-2">
            <ChoixAnnee />
            <Button variant="outline" iconLeft={<Plus />}>
              Importer
            </Button>
          </div>
        </header>
        <Tableau onOuvrir={onOuvrir} />
      </div>
    </>
  );
}

function ChoixAnnee() {
  const { app, conteneur } = useCadre();
  return (
    <div className="w-32">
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

/** Conteneur en contour, lignes séparées par des filets (contextes en contour, retour du 27/10). */
function Encadre({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl ring-1 ring-border",
        className,
      )}
    >
      {children}
    </div>
  );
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

/* ---------- Tableau ---------- */

function Tableau({ onOuvrir }: { onOuvrir: (id: string) => void }) {
  const { app } = useCadre();
  const sections: { titre: string; documents: Document[] }[] = [
    {
      titre: "Tenus par Abby",
      documents: DOCUMENTS.filter((d) => d.famille === "abby"),
    },
    {
      titre: "Mes fichiers",
      documents: DOCUMENTS.filter((d) => d.famille === "mes-fichiers"),
    },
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
          <h2 className="border-b border-border bg-surface-subtle px-4 py-2 text-label-sm text-muted-foreground">
            {section.titre}
          </h2>
          <ul className="divide-y divide-border">
            {section.documents.map((d) => (
              <li key={d.id}>
                <div
                  className={cn(
                    "group relative items-center gap-4 px-4 py-3 transition-colors duration-fast hover:bg-card-hover",
                    app
                      ? "flex"
                      : "grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1.4fr)_5rem]",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => onOuvrir(d.id)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left outline-none after:absolute after:inset-0 focus-visible:after:inset-ring-2 focus-visible:after:inset-ring-focus-border"
                  >
                    <FileText
                      aria-hidden
                      className="icon-md shrink-0 text-muted-foreground"
                    />
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-label-md">{d.titre}</span>
                      {app && (
                        <span className="text-body-xs text-muted-foreground">
                          {d.periode}
                        </span>
                      )}
                    </span>
                  </button>
                  {!app && (
                    <span className="text-body-sm text-muted-foreground">
                      {d.periode}
                    </span>
                  )}
                  <span className={cn(app && "shrink-0")}>
                    <EtatDocument document={d} />
                  </span>
                  {!app && (
                    <span className="relative z-10 flex justify-end">
                      <IconButton
                        variant="ghost"
                        size="sm"
                        aria-label={`Télécharger ${d.titre}`}
                        icon={<Download />}
                      />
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
