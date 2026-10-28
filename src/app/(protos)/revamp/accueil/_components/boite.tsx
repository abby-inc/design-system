"use client";

import Link from "next/link";
import { createContext, use, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Circle,
  CircleCheck,
  Clock,
  Ellipsis,
  Flame,
  Inbox,
  Info,
  ListFilter,
  Upload,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { IconButton } from "@/components/ui/icon-button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { NavigationHeader } from "@/components/ui/navigation-header";
import { cn } from "@/lib/utils";
import { useAConfirmer, useBoite } from "../_lib/boite";
import { useCadre } from "../_lib/cadre";
import { useEtatsLigne } from "../_lib/etats-ligne";
import {
  DECLARATION,
  MOTIF_REFUS,
  TRANSACTIONS,
  montantTexte,
  type Element,
} from "../_lib/compta";
import { useEtat } from "../_lib/etat";
import { RACINE, useLien, useParametre } from "../_lib/lien";
import { useHaut, useMiseEnPage } from "../_lib/mise-en-page";
import { BoutonIA } from "./ia";
import {
  BarreOutils,
  IconeRonde,
  Onglets,
  TitreFilet,
} from "./mise-en-page-ui";
import { ICONES_SOURCE, IconeSource } from "./source";

// Boîte de réception (contrat boite-documents-comptes, section 4) : une seule liste en deux groupes, « À traiter » puis
// « Pour info », et « Traité » replié en bas. Un élément = une décision. Web : liste et détail côte à côte.
// App : la liste, puis le détail en pile avec l'action sous le pouce.

export function Boite() {
  const { app } = useCadre();
  const miseEnPage = useMiseEnPage();
  const { enTete } = useHaut();
  const variante = useVarianteBoite();
  const { elements, traites } = useBoite();
  const [ouvert, setOuvert] = useParametre("e");
  const premier =
    elements.find((e) => e.aTraiter && !traites.has(e.id)) ?? elements[0];
  const courant = elements.find((e) => e.id === ouvert) ?? null;

  if (app) {
    if (courant)
      return <DetailApp element={courant} onRetour={() => setOuvert(null)} />;
    return (
      <>
        <NavigationHeader
          platform="app"
          title="Réception"
          subtitle={sousTitre(elements, traites)}
        />
        <div className="px-4 pt-2 pb-6">
          <Liste courant={null} onOuvrir={setOuvert} />
        </div>
      </>
    );
  }

  // Direction A (cadre=dense, d'après Linear) : deux volets à barre d'outils fine, lignes serrées, détail centré et
  // propriétés à droite.
  if (miseEnPage === "dense") {
    const affiche = courant ?? premier;
    const n = elements.filter((e) => e.aTraiter && !traites.has(e.id)).length;
    return (
      <div className="flex h-full">
        <div className="flex w-96 shrink-0 flex-col border-r border-border">
          <BarreOutils
            outils={
              <IconButton
                variant="ghost"
                size="sm"
                aria-label="Filtrer"
                icon={<ListFilter />}
              />
            }
          >
            <h1 className="text-label-md">Boîte de réception</h1>
            <span className="text-body-xs text-muted-foreground tabular-nums">
              {n}
            </span>
          </BarreOutils>
          <div className="min-h-0 flex-1 overflow-y-auto p-2">
            <ListeDense courant={affiche?.id ?? null} onOuvrir={setOuvert} />
          </div>
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          {affiche ? (
            <>
              <BarreOutils
                outils={
                  <IconButton
                    variant="ghost"
                    size="sm"
                    aria-label="Plus d’actions"
                    icon={<Ellipsis />}
                  />
                }
              >
                <span className="truncate text-body-sm text-muted-foreground">
                  {affiche.source}
                  <ChevronRight
                    aria-hidden
                    className="mx-1 inline icon-xs align-middle"
                  />
                  <span className="text-foreground">{affiche.titre}</span>
                </span>
              </BarreOutils>
              <div className="flex min-h-0 flex-1 overflow-y-auto">
                <div className="mx-auto w-full max-w-2xl px-10 py-10">
                  <Detail element={affiche} />
                </div>
                <Proprietes element={affiche} />
              </div>
            </>
          ) : (
            <div className="p-8">
              <RienATraiter />
            </div>
          )}
        </div>
      </div>
    );
  }

  // Direction B (cadre=centre, d'après Wise) : une colonne de lecture centrée, grand titre, lignes aérées à icône ronde ;
  // le détail prend la colonne, avec un retour rond.
  // Direction B (cadre=centre, d'après Wise, retenue) : colonne centrée de 64 rem ; la liste et le détail de la
  // notification restent côte à côte (retour du 28/10), le détail suit le défilement.
  if (miseEnPage === "centre" && variante)
    return (
      <BoiteBrouillon
        variante={variante}
        ouvert={ouvert}
        onOuvrir={setOuvert}
      />
    );

  if (miseEnPage === "centre") {
    const affiche = courant ?? premier;
    return (
      <div className="h-full overflow-y-auto">
        <div
          className={cn(
            "mx-auto flex max-w-5xl flex-col px-8 pb-14",
            enTete === "grand" ? "gap-8 pt-8" : "gap-6 pt-6",
          )}
        >
          {enTete === "ligne" ? (
            <header className="flex items-baseline gap-3">
              <h1 className="text-heading-sm">Boîte de réception</h1>
              <p className="text-body-sm text-muted-foreground">
                {sousTitre(elements, traites)}
              </p>
            </header>
          ) : (
            <header
              className={cn(
                "flex flex-col",
                enTete === "grand" ? "gap-2" : "gap-1",
              )}
            >
              <h1
                className={
                  enTete === "grand" ? "text-heading-lg" : "text-heading-md"
                }
              >
                Boîte de réception
              </h1>
              <p
                className={cn(
                  "text-muted-foreground",
                  enTete === "grand" ? "text-body-md" : "text-body-sm",
                )}
              >
                {sousTitre(elements, traites)}
              </p>
            </header>
          )}
          <div className="grid grid-cols-[minmax(0,22rem)_minmax(0,1fr)] gap-10">
            <ListeCentree courant={affiche?.id ?? null} onOuvrir={setOuvert} />
            <div className="sticky top-8 self-start border-l border-border pl-10">
              {affiche ? <Detail element={affiche} /> : <RienATraiter />}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const affiche = courant ?? premier;
  return (
    <div className="flex h-full">
      <div className="flex w-104 shrink-0 flex-col gap-4 overflow-y-auto border-r border-border p-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-heading-md">Boîte de réception</h1>
          <p className="text-body-sm text-muted-foreground">
            {sousTitre(elements, traites)}
          </p>
        </div>
        <Liste courant={affiche?.id ?? null} onOuvrir={setOuvert} />
      </div>
      <div className="min-w-0 flex-1 overflow-y-auto p-8">
        {affiche ? <Detail element={affiche} /> : <RienATraiter />}
      </div>
    </div>
  );
}

function sousTitre(elements: Element[], traites: Set<string>) {
  const n = elements.filter((e) => e.aTraiter && !traites.has(e.id)).length;
  if (n === 0)
    return "Rien à traiter, Abby te prévient dès qu’il y a du nouveau.";
  return `${n} ${n > 1 ? "décisions t’attendent" : "décision t’attend"}`;
}

/* ---------- Liste ---------- */

function Liste({
  courant,
  onOuvrir,
}: {
  courant: string | null;
  onOuvrir: (id: string) => void;
}) {
  const { elements, traites } = useBoite();
  const [voirTraites, setVoirTraites] = useState(false);
  const aTraiter = elements.filter((e) => e.aTraiter && !traites.has(e.id));
  const pourInfo = elements.filter((e) => !e.aTraiter && !traites.has(e.id));
  const faits = elements.filter((e) => traites.has(e.id));
  return (
    <div className="flex flex-col gap-5">
      {aTraiter.length === 0 && pourInfo.length === 0 ? (
        <RienATraiter />
      ) : (
        <>
          <Groupe
            titre="À traiter"
            elements={aTraiter}
            courant={courant}
            onOuvrir={onOuvrir}
          />
          <Groupe
            titre="Pour info"
            elements={pourInfo}
            courant={courant}
            onOuvrir={onOuvrir}
          />
        </>
      )}
      {faits.length > 0 && (
        <section className="flex flex-col gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="self-start"
            aria-expanded={voirTraites}
            iconRight={
              <ChevronDown
                className={cn(
                  "transition-transform duration-fast",
                  voirTraites && "rotate-180",
                )}
              />
            }
            onClick={() => setVoirTraites((avant) => !avant)}
          >
            Traité ({faits.length})
          </Button>
          {voirTraites && (
            <LignesElements
              elements={faits}
              courant={courant}
              onOuvrir={onOuvrir}
              attenue
            />
          )}
        </section>
      )}
    </div>
  );
}

function Groupe({
  titre,
  elements,
  courant,
  onOuvrir,
}: {
  titre: string;
  elements: Element[];
  courant: string | null;
  onOuvrir: (id: string) => void;
}) {
  if (elements.length === 0) return null;
  return (
    <section aria-label={titre} className="flex flex-col gap-1">
      {
        <h2 className="flex items-center gap-2 px-1 pb-1 text-label-sm text-muted-foreground">
          {titre}
          <Badge
            variant="soft"
            tone={titre === "À traiter" ? "highlight" : "neutral"}
            size="sm"
          >
            {String(elements.length)}
          </Badge>
        </h2>
      }
      <LignesElements
        elements={elements}
        courant={courant}
        onOuvrir={onOuvrir}
      />
    </section>
  );
}

function LignesElements({
  elements,
  courant,
  onOuvrir,
  attenue = false,
}: {
  elements: Element[];
  courant: string | null;
  onOuvrir: (id: string) => void;
  attenue?: boolean;
}) {
  const etats = useEtatsLigne();
  return (
    <ul className="flex flex-col gap-1">
      {elements.map((e) => (
        <li key={e.id}>
          <Item
            asChild
            variant={e.id === courant ? "muted" : "default"}
            className={cn(
              "gap-3 p-3",
              e.id === courant ? etats.choisie : etats.repos,
            )}
          >
            <button
              type="button"
              aria-current={e.id === courant ? "true" : undefined}
              onClick={() => onOuvrir(e.id)}
            >
              <ItemMedia>
                <IconeSource source={e.source} urgent={e.urgent && !attenue} />
              </ItemMedia>
              <ItemContent className="gap-0.5">
                <ItemTitle className={cn(attenue && "text-muted-foreground")}>
                  {e.titre}
                </ItemTitle>
                <span className="text-body-xs text-muted-foreground">
                  {e.source} · {e.quand}
                </span>
              </ItemContent>
              <ItemActions>
                {attenue ? (
                  <Check
                    aria-label="Traité"
                    className="icon-md text-muted-foreground"
                  />
                ) : (
                  <ChevronRight aria-hidden />
                )}
              </ItemActions>
            </button>
          </Item>
        </li>
      ))}
    </ul>
  );
}

function RienATraiter() {
  return (
    <Empty variant="outline">
      <EmptyContent>
        <EmptyTitle>Rien à traiter</EmptyTitle>
        <EmptyDescription>
          Abby dépose ici ce qu’il a préparé pour toi et ce qui se passe sur tes
          factures et tes comptes.
        </EmptyDescription>
      </EmptyContent>
    </Empty>
  );
}

/* ---------- Listes des directions dense et centrée ---------- */

/** Direction dense : une ligne serrée par élément, la date à droite, « À traiter » puis « Pour info ». */
function ListeDense({
  courant,
  onOuvrir,
}: {
  courant: string | null;
  onOuvrir: (id: string) => void;
}) {
  const { elements, traites } = useBoite();
  const groupes = [
    {
      titre: "À traiter",
      elements: elements.filter((e) => e.aTraiter && !traites.has(e.id)),
    },
    {
      titre: "Pour info",
      elements: elements.filter((e) => !e.aTraiter && !traites.has(e.id)),
    },
    { titre: "Traité", elements: elements.filter((e) => traites.has(e.id)) },
  ].filter((g) => g.elements.length > 0);
  return (
    <div className="flex flex-col gap-3">
      {groupes.map((g) => (
        <section key={g.titre} aria-label={g.titre}>
          <h2 className="px-3 pt-1 pb-1.5 text-label-sm text-muted-foreground">
            {g.titre}
          </h2>
          <ul className="flex flex-col">
            {g.elements.map((e) => {
              const choisi = e.id === courant;
              return (
                <li key={e.id}>
                  <button
                    type="button"
                    aria-current={choisi ? "true" : undefined}
                    onClick={() => onOuvrir(e.id)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left outline-none transition-colors duration-fast focus-visible:inset-ring-2 focus-visible:inset-ring-focus-border",
                      choisi ? "bg-muted" : "hover:bg-card-hover",
                    )}
                  >
                    <IconeSource source={e.source} urgent={e.urgent} />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span
                        className={cn(
                          "truncate text-label-md",
                          traites.has(e.id) && "text-muted-foreground",
                        )}
                      >
                        {e.titre}
                      </span>
                      <span className="truncate text-body-xs text-muted-foreground">
                        {e.source}
                      </span>
                    </span>
                    <span className="shrink-0 self-start pt-0.5 text-body-xs text-muted-foreground">
                      {e.quand}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Direction dense : les propriétés de l'élément, en colonne à droite du détail. */
function Proprietes({ element }: { element: Element }) {
  const { traites } = useBoite();
  const fait = traites.has(element.id);
  const Icone = ICONES_SOURCE[element.source];
  const lignes = [
    { libelle: "Source", valeur: element.source, icone: <Icone /> },
    { libelle: "Reçu", valeur: element.quand, icone: <Clock /> },
    {
      libelle: "État",
      valeur: fait ? "Traité" : element.aTraiter ? "À traiter" : "Pour info",
      icone: fait ? <CircleCheck /> : <Circle />,
    },
    ...(element.urgent && !fait
      ? [{ libelle: "Priorité", valeur: "À faire vite", icone: <Flame /> }]
      : []),
  ];
  return (
    <aside
      aria-label="Propriétés"
      className="w-64 shrink-0 border-l border-border px-6 py-10"
    >
      <h3 className="pb-3 text-label-sm text-muted-foreground">Propriétés</h3>
      <dl className="flex flex-col gap-3">
        {lignes.map((l) => (
          <div key={l.libelle} className="flex items-center gap-2 text-body-sm">
            <dt className="sr-only">{l.libelle}</dt>
            <span aria-hidden className="text-muted-foreground [&_svg]:icon-sm">
              {l.icone}
            </span>
            <dd>{l.valeur}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}

/** Direction centrée : lignes aérées à icône ronde, groupes titrés sur un filet. */
function ListeCentree({
  courant,
  onOuvrir,
}: {
  courant: string | null;
  onOuvrir: (id: string) => void;
}) {
  const { elements, traites } = useBoite();
  const groupes = [
    {
      titre: "À traiter",
      elements: elements.filter((e) => e.aTraiter && !traites.has(e.id)),
    },
    {
      titre: "Pour info",
      elements: elements.filter((e) => !e.aTraiter && !traites.has(e.id)),
    },
  ].filter((g) => g.elements.length > 0);
  if (groupes.length === 0) return <RienATraiter />;
  return (
    <div className="flex flex-col gap-10">
      {groupes.map((g) => (
        <section
          key={g.titre}
          aria-label={g.titre}
          className="flex flex-col gap-2"
        >
          <TitreFilet>{g.titre}</TitreFilet>
          <ul className="-mx-3 flex flex-col">
            {g.elements.map((e) => {
              const Icone = ICONES_SOURCE[e.source];
              return (
                <li key={e.id}>
                  <button
                    type="button"
                    aria-current={e.id === courant ? "true" : undefined}
                    onClick={() => onOuvrir(e.id)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left outline-none transition-colors duration-fast focus-visible:inset-ring-2 focus-visible:inset-ring-focus-border",
                      e.id === courant ? "bg-muted" : "hover:bg-card-hover",
                    )}
                  >
                    <IconeRonde>
                      <Icone />
                    </IconeRonde>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      {/* L'urgence se dit en mots (badge ambre), pas en rose : le rose reste à ce qu'Abby propose. */}
                      <span className="flex flex-wrap items-center gap-2 text-label-md">
                        {e.titre}
                        {e.urgent && (
                          <Badge variant="soft" tone="warning" size="sm">
                            À faire vite
                          </Badge>
                        )}
                      </span>
                      <span className="text-body-xs text-muted-foreground">
                        {e.source} · {e.quand}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

/* ---------- Détail ---------- */

function DetailApp({
  element,
  onRetour,
}: {
  element: Element;
  onRetour: () => void;
}) {
  return (
    <>
      <NavigationHeader
        platform="app"
        type="stack"
        compact
        title={element.source}
        onBack={onRetour}
        backLabel="Réception"
      />
      <div className="flex flex-1 flex-col px-4 pt-2 pb-6">
        <Detail element={element} />
      </div>
    </>
  );
}

function Detail({ element }: { element: Element }) {
  const { traites } = useBoite();
  const miseEnPage = useMiseEnPage();
  const fait = traites.has(element.id);
  const Icone = ICONES_SOURCE[element.source];
  return (
    <article
      className={cn(
        "flex flex-1 flex-col gap-5",
        miseEnPage === "actuel" && "max-w-xl",
        miseEnPage === "centre" && "gap-8",
      )}
      aria-labelledby={`titre-${element.id}`}
    >
      <header className="flex flex-col gap-2">
        {miseEnPage === "centre" && (
          <div className="pb-2">
            <IconeRonde>
              <Icone />
            </IconeRonde>
          </div>
        )}
        {/* Direction dense : la source et la date passent dans les propriétés, à droite. */}
        {miseEnPage !== "dense" && (
          <span className="flex items-center gap-2 text-body-xs text-muted-foreground">
            {element.source} · {element.quand}
            {element.urgent && !fait && (
              <Badge variant="soft" tone="warning" size="sm">
                À faire vite
              </Badge>
            )}
          </span>
        )}
        <h2
          id={`titre-${element.id}`}
          className={
            miseEnPage === "actuel" ? "text-heading-md" : "text-heading-lg"
          }
        >
          {element.titre}
        </h2>
      </header>
      {fait && (
        <Alert
          tone="success"
          title="C’est fait"
          description="Rangé dans Traité. Tu le retrouves en bas de la liste."
        />
      )}
      <ContenuDetail element={element} fait={fait} />
    </article>
  );
}

function ContenuDetail({ element, fait }: { element: Element; fait: boolean }) {
  switch (element.type) {
    case "declaration":
      return <DetailDeclaration element={element} fait={fait} />;
    case "facture-refusee":
      return <DetailRefus element={element} fait={fait} />;
    case "transactions":
      return <DetailTransactions element={element} fait={fait} />;
    case "facture-recue":
      return <DetailFactureRecue element={element} fait={fait} />;
    case "justificatifs":
      return <DetailJustificatifs element={element} fait={fait} />;
    case "compte-pro":
      return <DetailComptePro element={element} fait={fait} />;
    case "facture-payee":
    case "facture-acceptee":
      return (
        <>
          <p className="text-body-sm text-muted-foreground">{element.resume}</p>
          <Actions>
            <Button variant="outline">Voir la facture</Button>
          </Actions>
        </>
      );
    case "tache":
      return (
        <>
          <p className="text-body-sm text-muted-foreground">
            {element.resume}. Abby te guide, tu peux reprendre plus tard.
          </p>
          <ActionsPrincipales
            element={element}
            fait={fait}
            principale={element.titre}
          />
        </>
      );
  }
}

/** Pied d'actions : en bas de l'écran dans l'app (sous le pouce), à la suite du contenu sur le web. */
function Actions({ children }: { children: ReactNode }) {
  const { app } = useCadre();
  const variante = use(VarianteContexte);
  // Brouillon POC v6 : actions alignées à droite, la principale au bout. « Expliquer » est monté en tête du contenu.
  if (variante && !app)
    return (
      <div className="flex flex-row-reverse flex-wrap items-center gap-2 pt-1">
        {children}
      </div>
    );
  return (
    <div
      className={cn(
        "flex flex-wrap gap-3",
        app && "mt-auto flex-col pt-4 [&>*]:w-full",
      )}
    >
      {children}
    </div>
  );
}

function ActionsPrincipales({
  element,
  fait,
  principale,
  secondaires,
}: {
  element: Element;
  fait: boolean;
  principale: string;
  secondaires?: ReactNode;
}) {
  const { traiter } = useBoite();
  const { app } = useCadre();
  if (fait) return null;
  return (
    <Actions>
      <Button size={app ? "lg" : "md"} onClick={() => traiter(element.id)}>
        {principale}
      </Button>
      {secondaires}
    </Actions>
  );
}

function DetailDeclaration({
  element,
  fait,
}: {
  element: Element;
  fait: boolean;
}) {
  const lien = useLien();
  const variante = use(VarianteContexte);
  return (
    <>
      <p className="text-body-sm text-muted-foreground">
        Préparée à partir de tes {DECLARATION.factures} factures payées. Une
        fois validée, Abby la transmet à l’URSSAF.
      </p>
      {variante ? (
        <div className="grid grid-cols-3 gap-2">
          <Tuile
            libelle="Chiffre d’affaires"
            valeur={montantTexte(DECLARATION.ca, false)}
          />
          <Tuile
            libelle="Cotisations estimées"
            valeur={montantTexte(DECLARATION.cotisations, false)}
          />
          <Tuile libelle="À valider avant le" valeur={DECLARATION.echeance} />
        </div>
      ) : (
        <Card variant="outline">
          <CardContent className="gap-4">
            <Ligne libelle="Période" valeur={DECLARATION.periode} />
            <Ligne
              libelle="Chiffre d’affaires encaissé"
              valeur={montantTexte(DECLARATION.ca, false)}
              fort
            />
            <Ligne
              libelle="Cotisations estimées"
              valeur={montantTexte(DECLARATION.cotisations, false)}
            />
            <Ligne libelle="À valider avant le" valeur={DECLARATION.echeance} />
          </CardContent>
        </Card>
      )}
      <ActionsPrincipales
        element={element}
        fait={fait}
        principale="Valider et transmettre"
        secondaires={
          <Button asChild variant="outline">
            <Link
              href={lien(`${RACINE}/documents`, { doc: "declaration-ca" })}
              scroll={false}
            >
              Voir le détail
            </Link>
          </Button>
        }
      />
    </>
  );
}

function Ligne({
  libelle,
  valeur,
  fort = false,
}: {
  libelle: string;
  valeur: string;
  fort?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <span className="text-body-sm text-muted-foreground">{libelle}</span>
      <span
        className={cn(
          "tabular-nums",
          fort ? "text-heading-sm" : "text-label-md",
        )}
      >
        {valeur}
      </span>
    </div>
  );
}

function DetailRefus({ element, fait }: { element: Element; fait: boolean }) {
  return (
    <>
      <Card variant="outline">
        <CardHeader>
          <CardTitle className="flex justify-between gap-4">
            <span>F-2026-091 · Studio Vallée</span>
            <span className="tabular-nums">
              {montantTexte(element.montant ?? 0, false)}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="gap-2">
          <p className="text-body-sm text-muted-foreground">
            Motif du refus indiqué par le client
          </p>
          <blockquote className="text-body-md">{MOTIF_REFUS}</blockquote>
        </CardContent>
      </Card>
      <ActionsPrincipales
        element={element}
        fait={fait}
        principale="Corriger et renvoyer"
        secondaires={
          <>
            <Button variant="outline">Créer un avoir</Button>
            <Button variant="ghost">Voir la facture</Button>
          </>
        }
      />
    </>
  );
}

function DetailTransactions({
  element,
  fait,
}: {
  element: Element;
  fait: boolean;
}) {
  const { confirmer, traiter } = useBoite();
  const { app } = useCadre();
  const lien = useLien();
  const aConfirmer = useAConfirmer();
  const [decochees, setDecochees] = useState<Set<string>>(() => new Set());
  const choisies = aConfirmer.filter((t) => !decochees.has(t.id));
  if (fait || aConfirmer.length === 0) {
    return (
      <p className="text-body-sm text-muted-foreground">
        Toutes les transactions de la semaine sont confirmées. Elles sont
        reportées dans tes livres.
      </p>
    );
  }
  return (
    <>
      <p className="text-body-sm text-muted-foreground">
        Catégorie et TVA proposées par Abby. Décoche celles à revoir.
      </p>
      <ul
        className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl bg-background ring-1 ring-border"
        aria-label="Transactions à confirmer"
      >
        {aConfirmer.map((t) => {
          const coche = !decochees.has(t.id);
          return (
            <li key={t.id}>
              <Item className="gap-3 rounded-none p-3">
                <ItemMedia>
                  <Checkbox
                    checked={coche}
                    aria-label={`Confirmer ${t.nom}, ${t.categorie}, TVA ${t.tva}`}
                    onChange={() =>
                      setDecochees((avant) => {
                        const suivant = new Set(avant);
                        if (suivant.has(t.id)) suivant.delete(t.id);
                        else suivant.add(t.id);
                        return suivant;
                      })
                    }
                  />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{t.nom}</ItemTitle>
                  <span className="flex flex-wrap gap-1.5">
                    <Badge variant="soft" tone="info" size="sm">
                      {t.categorie}
                    </Badge>
                    <Badge variant="outline" size="sm">
                      {`TVA ${t.tva}`}
                    </Badge>
                  </span>
                </ItemContent>
                <ItemActions>
                  <span className="text-label-md tabular-nums">
                    {montantTexte(t.montant)}
                  </span>
                </ItemActions>
              </Item>
            </li>
          );
        })}
      </ul>
      <Actions>
        <Button
          size={app ? "lg" : "md"}
          disabled={choisies.length === 0}
          onClick={() => {
            confirmer(choisies.map((t) => t.id));
            if (choisies.length === aConfirmer.length) traiter(element.id);
          }}
        >
          {`Confirmer ${choisies.length} transaction${choisies.length > 1 ? "s" : ""}`}
        </Button>
        <Button asChild variant="outline">
          <Link
            href={lien(`${RACINE}/comptes`, { filtre: "a-confirmer" })}
            scroll={false}
          >
            Ouvrir dans Comptes
          </Link>
        </Button>
      </Actions>
    </>
  );
}

function DetailFactureRecue({
  element,
  fait,
}: {
  element: Element;
  fait: boolean;
}) {
  return (
    <>
      <Card variant="outline">
        <CardContent className="gap-4">
          <Ligne libelle="Fournisseur" valeur="Free Pro" />
          <Ligne libelle="Facture" valeur="FP-88213, du 22 oct." />
          <Ligne
            libelle="Montant TTC"
            valeur={montantTexte(element.montant ?? 0, false)}
            fort
          />
          <Ligne
            libelle="Paiement"
            valeur="Prélevé le 23 oct. sur le compte pro"
          />
        </CardContent>
      </Card>
      <p className="text-body-sm text-muted-foreground">
        Rapprochée du prélèvement du 23 oct. : elle sert de justificatif.
      </p>
      <ActionsPrincipales
        element={element}
        fait={fait}
        principale="Valider"
        secondaires={<Button variant="outline">Contester</Button>}
      />
    </>
  );
}

function DetailJustificatifs({
  element,
  fait,
}: {
  element: Element;
  fait: boolean;
}) {
  const { deposer, deposes, traiter } = useBoite();
  const { app } = useCadre();
  const fichier = useRef<HTMLInputElement>(null);
  const manquants = TRANSACTIONS.filter(
    (t) =>
      t.justificatif === "manquant" &&
      t.compte !== "manuel" &&
      !deposes.has(t.id),
  );
  if (fait || manquants.length === 0) {
    return (
      <p className="text-body-sm text-muted-foreground">
        Tous tes justificatifs sont rattachés.
      </p>
    );
  }
  return (
    <>
      <p className="text-body-sm text-muted-foreground">
        Photos, PDF ou e-mails, en vrac : Abby rattache chaque pièce.
      </p>
      <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl bg-background ring-1 ring-border">
        {manquants.map((t) => (
          <li key={t.id}>
            <Item className="items-center gap-3 rounded-none p-3">
              <ItemContent>
                <ItemTitle>{t.nom}</ItemTitle>
                <ItemDescription>{`${t.jour}, ${t.categorie}`}</ItemDescription>
              </ItemContent>
              <ItemActions>
                <span className="text-label-md tabular-nums">
                  {montantTexte(t.montant)}
                </span>
              </ItemActions>
            </Item>
          </li>
        ))}
      </ul>
      <input
        ref={fichier}
        type="file"
        multiple
        hidden
        onChange={() => {
          deposer(manquants.map((t) => t.id));
          traiter(element.id);
        }}
      />
      <Actions>
        <Button
          size={app ? "lg" : "md"}
          iconLeft={<Upload />}
          onClick={() => fichier.current?.click()}
        >
          Déposer mes justificatifs
        </Button>
      </Actions>
    </>
  );
}

function DetailComptePro({
  element,
  fait,
}: {
  element: Element;
  fait: boolean;
}) {
  const { etat } = useEtat();
  if (etat.compte === "en-cours") {
    return (
      <p className="text-body-sm text-muted-foreground">
        Swan vérifie ton identité, en moins de 72 h ouvrées. D’ici là, ton
        compte est limité : pas de paiement par carte, et 150 € de solde au
        plus. Rien à faire de ton côté, Abby te prévient ici dès que c’est prêt.
      </p>
    );
  }
  const suspendu = etat.compte === "suspendu";
  return (
    <>
      <p className="text-body-sm text-muted-foreground">
        {suspendu
          ? "Swan a suspendu ton compte en attendant une pièce. Les virements que tu reçois arrivent toujours ; les paiements par carte et les virements sortants sont bloqués."
          : "Pour finir d’ouvrir ton compte, Swan demande un justificatif de domicile de moins de 3 mois : facture d’énergie, de box internet ou avis d’imposition."}
      </p>
      <ActionsPrincipales
        element={element}
        fait={fait}
        principale="Envoyer la pièce"
      />
    </>
  );
}

/* ---------- Variantes d'après le brouillon « POC Abby v6 chaud » (retour du 28/10) ---------- */

// V1 retenue le 28/10 (fidèle au brouillon : lignes à badge d'état et heure, contenu dans une surface grise, sans point
// « non lu »). boite=avant rejoue l'ancienne version (liste et contenu séparés par un filet) le temps de valider.
type VarianteBoite = "v1";

function useVarianteBoite(): VarianteBoite | null {
  return useSearchParams().get("boite") === "avant" ? null : "v1";
}

const VarianteContexte = createContext<VarianteBoite | null>(null);

// Fond du contenu de la notification : carte blanche à contour, retenue le 28/10 (le gris du brouillon, le sans fond et
// le gris très clair écartés).

const ONGLETS_BOITE = [
  { id: "tout", libelle: "Tout" },
  { id: "a-traiter", libelle: "À traiter" },
  { id: "pour-info", libelle: "Pour info" },
  { id: "traite", libelle: "Traité" },
] as const;

function BoiteBrouillon({
  variante,
  ouvert,
  onOuvrir,
}: {
  variante: VarianteBoite;
  ouvert: string | null;
  onOuvrir: (id: string) => void;
}) {
  const { elements, traites, traiter } = useBoite();
  const [onglet, setOnglet] = useParametre("onglet");
  const enCours = elements
    .filter((e) => !traites.has(e.id))
    .sort((a, b) => Number(b.aTraiter) - Number(a.aTraiter));
  const listes: Record<string, Element[]> = {
    tout: enCours,
    "a-traiter": enCours.filter((e) => e.aTraiter),
    "pour-info": enCours.filter((e) => !e.aTraiter),
    traite: elements.filter((e) => traites.has(e.id)),
  };
  const actif = onglet && onglet in listes ? onglet : "tout";
  const liste = listes[actif];
  const affiche = liste.find((e) => e.id === ouvert) ?? liste[0];
  const pourInfo = listes["pour-info"];
  return (
    <VarianteContexte value={variante}>
      <div className="h-full overflow-y-auto">
        <div className="mx-auto flex max-w-5xl flex-col gap-5 px-8 pt-6 pb-14">
          {/* Sans sous-titre (retour du 28/10) : le nombre à traiter est sur l'onglet. */}
          <header className="flex items-center justify-between gap-4">
            <h1 className="text-heading-md">Boîte de réception</h1>
            {pourInfo.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => pourInfo.forEach((e) => traiter(e.id))}
              >
                Tout marquer comme lu
              </Button>
            )}
          </header>
          <Onglets
            libelle="Filtrer la boîte"
            onglets={ONGLETS_BOITE.map((o) => ({
              ...o,
              nombre: o.id === "a-traiter" ? listes[o.id].length : undefined,
            }))}
            actif={actif}
            onChoisir={(id) => setOnglet(id === "tout" ? null : id)}
          />
          {liste.length === 0 ? (
            <VideOnglet onglet={actif} />
          ) : (
            <div className="grid grid-cols-[minmax(0,22rem)_minmax(0,1fr)] gap-6">
              <ul className="flex flex-col gap-1">
                {liste.map((e) => (
                  <li key={e.id}>
                    <LigneBrouillon
                      element={e}
                      fait={traites.has(e.id)}
                      choisi={e.id === affiche?.id}
                      onOuvrir={() => onOuvrir(e.id)}
                    />
                  </li>
                ))}
              </ul>
              {affiche && (
                <div className="sticky top-6 self-start rounded-3xl bg-background p-6 inset-ring inset-ring-border">
                  <DetailBrouillon element={affiche} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </VarianteContexte>
  );
}

// Couleur de l'urgence (retour du 28/10 : « un pb de couleur », le beige et le brun du soft warning), paramètre
// urgence= (temporaire). avant : soft warning. contour : contour neutre, seule l'horloge en orange. marine : plein
// marine, comme le compteur de la sidebar (par défaut, reco). rouge : soft destructive.
function BadgeUrgent() {
  const urgence = useSearchParams().get("urgence");
  if (urgence === "avant")
    return (
      <Badge variant="soft" tone="warning" size="sm" iconLeft={<Clock />}>
        À faire vite
      </Badge>
    );
  if (urgence === "contour")
    return (
      <Badge
        variant="outline"
        size="sm"
        iconLeft={<Clock className="text-warning" />}
      >
        À faire vite
      </Badge>
    );
  if (urgence === "rouge")
    return (
      <Badge variant="soft" tone="destructive" size="sm" iconLeft={<Clock />}>
        À faire vite
      </Badge>
    );
  return (
    <Badge size="sm" iconLeft={<Clock />}>
      À faire vite
    </Badge>
  );
}

/** État d'un élément en badge : l'urgence en ambre et en mots, le reste en contour neutre. */
function BadgeEtat({ element: e, fait }: { element: Element; fait: boolean }) {
  if (fait)
    return (
      <Badge variant="outline" size="sm" iconLeft={<CircleCheck />}>
        Traité
      </Badge>
    );
  if (e.aTraiter && e.urgent) return <BadgeUrgent />;
  if (e.aTraiter)
    return (
      <Badge variant="outline" size="sm" iconLeft={<Clock />}>
        À traiter
      </Badge>
    );
  return (
    <Badge variant="outline" size="sm" iconLeft={<Info />}>
      Pour info
    </Badge>
  );
}

function LigneBrouillon({
  element: e,
  fait,
  choisi,
  onOuvrir,
}: {
  element: Element;
  fait: boolean;
  choisi: boolean;
  onOuvrir: () => void;
}) {
  return (
    <button
      type="button"
      aria-current={choisi ? "true" : undefined}
      onClick={onOuvrir}
      className={cn(
        "flex w-full flex-col gap-1 rounded-2xl p-3 text-left outline-none transition-colors duration-fast focus-visible:inset-ring-2 focus-visible:inset-ring-focus-border",
        choisi ? "bg-muted" : "hover:bg-card-hover",
      )}
    >
      <span className="flex w-full items-center justify-between gap-2">
        <BadgeEtat element={e} fait={fait} />
        <span className="shrink-0 text-body-xs text-muted-foreground">
          {e.quand}
        </span>
      </span>
      <span
        className={cn("pt-0.5 text-label-md", fait && "text-muted-foreground")}
      >
        {e.titre}
      </span>
      <span className="line-clamp-2 text-body-xs text-muted-foreground">
        {e.resume}
      </span>
    </button>
  );
}

function DetailBrouillon({ element }: { element: Element }) {
  const { traites } = useBoite();
  const fait = traites.has(element.id);
  return (
    <article
      className="flex flex-col gap-5"
      aria-labelledby={`titre-${element.id}`}
    >
      {/* La source ne revient pas en badge (elle répète le titre) ; l'assistant a sa place fixe, en haut à droite. */}
      <header className="flex flex-col gap-3">
        <span className="flex items-center gap-2">
          <BadgeEtat element={element} fait={fait} />
          <span className="flex-1 text-body-xs text-muted-foreground">
            {element.quand}
          </span>
          <BoutonIA>Expliquer</BoutonIA>
        </span>
        <h2 id={`titre-${element.id}`} className="text-heading-md">
          {element.titre}
        </h2>
      </header>
      {fait && (
        <Alert
          tone="success"
          title="C’est fait"
          description="Rangé dans Traité, l’onglet du bout."
        />
      )}
      <ContenuDetail element={element} fait={fait} />
    </article>
  );
}

/** Chiffre clé en tuile blanche, comme les montants de la déclaration du brouillon. */
function Tuile({ libelle, valeur }: { libelle: string; valeur: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl bg-muted p-4">
      <span className="text-body-xs text-muted-foreground">{libelle}</span>
      <span className="text-heading-sm tabular-nums">{valeur}</span>
    </div>
  );
}

/** État vide propre à chaque onglet (retour du 28/10 : « Rien à traiter » sous « Traité » ne voulait rien dire). */
const VIDES: Record<
  string,
  { titre: string; texte: string; icone: ReactNode }
> = {
  tout: {
    titre: "Ta boîte est vide",
    texte:
      "Abby dépose ici ce qu’il prépare pour toi et ce qui se passe sur tes factures et tes comptes.",
    icone: <Inbox />,
  },
  "a-traiter": {
    titre: "Rien à traiter",
    texte: "Tout est fait. Abby te prévient ici dès qu’une décision t’attend.",
    icone: <CircleCheck />,
  },
  "pour-info": {
    titre: "Aucune info pour l’instant",
    texte: "Les paiements reçus et les réponses de tes clients arrivent ici.",
    icone: <Info />,
  },
  traite: {
    titre: "Rien de traité pour l’instant",
    texte:
      "Ce que tu valides ou ranges passe ici, pour le retrouver plus tard.",
    icone: <Check />,
  },
};

/** Onglet vide : la page n'a plus deux colonnes, le message se centre sur toute la largeur (choix B du 28/10). */
function VideOnglet({ onglet }: { onglet: string }) {
  const vide = VIDES[onglet] ?? VIDES.tout;
  return (
    <Empty className="py-16">
      <EmptyMedia>
        <IconeRonde>{vide.icone}</IconeRonde>
      </EmptyMedia>
      <EmptyContent>
        <EmptyTitle>{vide.titre}</EmptyTitle>
        <EmptyDescription>{vide.texte}</EmptyDescription>
      </EmptyContent>
    </Empty>
  );
}
