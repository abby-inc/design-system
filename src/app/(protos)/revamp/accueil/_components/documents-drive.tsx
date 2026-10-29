"use client";

import { useState } from "react";
import {
  ChevronRight,
  Download,
  Ellipsis,
  FileText,
  Folder,
  LayoutGrid,
  List,
  Plus,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Select, SelectItem } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useCadre } from "../_lib/cadre";
import { DOCUMENTS, type Document } from "../_lib/compta";
import { useParametre } from "../_lib/lien";
import { ListeDocuments } from "./documents-liste";
import { Pastilles } from "./mise-en-page-ui";

// Documents façon Google Drive (retour du 28/10 : « ça fait trop liste »), direction centrée. En tête, les dossiers
// (un par type de document) en tuiles ; dessous, les fichiers en vignettes avec un aperçu, l'état sur la carte.
// Un dossier ouvert filtre les fichiers, fil d'Ariane pour revenir. Bascule vignettes / liste comme Drive : la liste
// reprend le tableau (D25).

const DOSSIERS = [...new Set(DOCUMENTS.map((d) => d.type))];

export function DocumentsDrive({
  onOuvrir,
}: {
  onOuvrir: (id: string) => void;
}) {
  const [dossier, setDossier] = useParametre("dossier");
  const [famille, setFamille] = useState<string | null>(null);
  const [vue, setVue] = useState<"vignettes" | "liste">("vignettes");
  const fichiers = DOCUMENTS.filter(
    (d) =>
      (dossier === null || d.type === dossier) &&
      (famille === null || d.famille === famille),
  );

  if (vue === "liste")
    return (
      <div className="relative">
        <div className="absolute top-8 right-8">
          <BasculeVue vue={vue} onChanger={setVue} />
        </div>
        <ListeDocuments onOuvrir={onOuvrir} />
      </div>
    );

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-8 pt-8 pb-14">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <nav aria-label="Fil d’Ariane" className="flex items-center gap-1">
            {dossier ? (
              <>
                <button
                  type="button"
                  onClick={() => setDossier(null)}
                  className="rounded-lg px-1 text-heading-lg text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
                >
                  Documents
                </button>
                <ChevronRight
                  aria-hidden
                  className="icon-md text-muted-foreground"
                />
                <h1 className="px-1 text-heading-lg">{dossier}</h1>
              </>
            ) : (
              <h1 className="text-heading-lg">Documents</h1>
            )}
          </nav>
          <div className="flex items-center gap-2">
            <ChoixAnnee />
            <Button iconLeft={<Plus />} className="rounded-full">
              Importer
            </Button>
          </div>
        </header>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Pastilles
            libelle="Filtrer par origine"
            options={[
              { valeur: null, libelle: "Tous" },
              { valeur: "abby", libelle: "Tenus par Abby" },
              { valeur: "mes-fichiers", libelle: "Mes fichiers" },
            ]}
            valeur={famille}
            onChoisir={setFamille}
          />
          <BasculeVue vue={vue} onChanger={setVue} />
        </div>

        {!dossier && (
          <section
            aria-labelledby="titre-dossiers"
            className="flex flex-col gap-3"
          >
            <h2 id="titre-dossiers" className="text-label-md">
              Dossiers
            </h2>
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
              {DOSSIERS.map((nom) => {
                const n = DOCUMENTS.filter((d) => d.type === nom).length;
                const attention = DOCUMENTS.some(
                  (d) => d.type === nom && d.attention,
                );
                return (
                  <li key={nom}>
                    <button
                      type="button"
                      onClick={() => setDossier(nom)}
                      className="flex w-full items-center gap-3 rounded-2xl bg-muted px-4 py-3.5 text-left outline-none transition-colors duration-fast hover:bg-muted-hover focus-visible:ring-[3px] focus-visible:ring-ring"
                    >
                      <Folder aria-hidden className="icon-md shrink-0" />
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-label-md">{nom}</span>
                        <span className="text-body-xs text-muted-foreground">
                          {n} {n > 1 ? "fichiers" : "fichier"}
                        </span>
                      </span>
                      {attention && (
                        <span
                          aria-label="Un document demande ton attention"
                          className="size-2 shrink-0 rounded-full bg-warning"
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section
          aria-labelledby="titre-fichiers"
          className="flex flex-col gap-3"
        >
          <h2 id="titre-fichiers" className="text-label-md">
            {dossier ? "Fichiers" : "Fichiers récents"}
          </h2>
          {fichiers.length === 0 ? (
            <p className="py-6 text-body-sm text-muted-foreground">
              Aucun fichier ici pour l’instant.
            </p>
          ) : (
            <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {fichiers.map((d) => (
                <li key={d.id}>
                  <Vignette document={d} onOuvrir={() => onOuvrir(d.id)} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

/** Carte de fichier façon Drive : titre et menu en haut, aperçu au milieu, période et état en bas. */
function Vignette({
  document: d,
  onOuvrir,
}: {
  document: Document;
  onOuvrir: () => void;
}) {
  return (
    <div className="group relative flex flex-col gap-2 rounded-2xl bg-muted p-2 transition-colors duration-fast hover:bg-muted-hover">
      <div className="flex items-center gap-2 px-1.5 pt-1">
        <FileText
          aria-hidden
          className={cn(
            "icon-sm shrink-0",
            d.famille === "abby" ? "text-foreground" : "text-muted-foreground",
          )}
        />
        <button
          type="button"
          onClick={onOuvrir}
          className="min-w-0 flex-1 truncate text-left text-label-md outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-[3px] focus-visible:after:ring-ring"
        >
          {d.titre}
        </button>
        <span className="relative z-10 flex">
          <IconButton
            variant="ghost"
            size="sm"
            aria-label={`Actions pour ${d.titre}`}
            icon={<Ellipsis />}
          />
        </span>
      </div>
      <div className="relative">
        <Apercu document={d} />
        {d.attention && (
          <Badge
            variant="soft"
            tone="warning"
            size="sm"
            className="absolute bottom-2 left-2"
          >
            {d.etat}
          </Badge>
        )}
      </div>
      <div className="flex min-h-6 items-center justify-between gap-2 px-1.5 pb-1">
        <span className="truncate text-body-xs text-muted-foreground">
          {d.periode}
        </span>
        <span className="relative z-10 flex">
          <IconButton
            variant="ghost"
            size="sm"
            aria-label={`Télécharger ${d.titre}`}
            icon={<Download />}
          />
        </span>
      </div>
    </div>
  );
}

/** Aperçu dessiné : une page blanche avec ses lignes (documents tenus par Abby), ou l'icône du fichier importé. */
function Apercu({ document: d }: { document: Document }) {
  if (d.famille === "mes-fichiers")
    return (
      <div
        aria-hidden
        className="flex aspect-[4/3] items-center justify-center rounded-xl bg-background"
      >
        <span className="flex flex-col items-center gap-1 text-muted-foreground">
          <FileText className="icon-lg" />
          <span className="text-label-sm">{d.etat.split(",")[0]}</span>
        </span>
      </div>
    );
  return (
    <div
      aria-hidden
      className="flex aspect-[4/3] flex-col gap-1.5 overflow-hidden rounded-xl bg-background px-4 pt-4"
    >
      <span className="h-2 w-1/2 rounded-full bg-foreground/80" />
      <span className="mb-2 h-1.5 w-1/3 rounded-full bg-border" />
      {[0.9, 0.75, 0.85, 0.6, 0.8, 0.7].map((l, i) => (
        <span key={i} className="flex items-center gap-2">
          <span className="h-1.5 w-6 rounded-full bg-border" />
          <span
            className="h-1.5 rounded-full bg-border"
            style={{ width: `${l * 60}%` }}
          />
          <span className="ml-auto h-1.5 w-8 rounded-full bg-border" />
        </span>
      ))}
    </div>
  );
}

function BasculeVue({
  vue,
  onChanger,
}: {
  vue: "vignettes" | "liste";
  onChanger: (vue: "vignettes" | "liste") => void;
}) {
  return (
    <div
      role="group"
      aria-label="Affichage"
      className="flex rounded-full p-0.5 inset-ring inset-ring-border"
    >
      <IconButton
        variant={vue === "liste" ? "secondary" : "ghost"}
        size="sm"
        aria-label="Liste"
        aria-pressed={vue === "liste"}
        icon={<List />}
        className="rounded-full"
        onClick={() => onChanger("liste")}
      />
      <IconButton
        variant={vue === "vignettes" ? "secondary" : "ghost"}
        size="sm"
        aria-label="Vignettes"
        aria-pressed={vue === "vignettes"}
        icon={<LayoutGrid />}
        className="rounded-full"
        onClick={() => onChanger("vignettes")}
      />
    </div>
  );
}

function ChoixAnnee() {
  const { conteneur } = useCadre();
  return (
    <div className="w-28">
      <Select defaultValue="2026" aria-label="Année" container={conteneur}>
        {["2026", "2025", "2024"].map((a) => (
          <SelectItem key={a} value={a}>
            {a}
          </SelectItem>
        ))}
      </Select>
    </div>
  );
}
