"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Circle,
  CircleCheck,
  Clock,
  Ellipsis,
  Flame,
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
import { useMiseEnPage } from "../_lib/mise-en-page";
import { BarreOutils, IconeRonde, TitreFilet } from "./mise-en-page-ui";
import { ICONES_SOURCE, IconeSource } from "./source";

// Boîte de réception (contrat boite-documents-comptes, section 4) : une seule liste en deux groupes, « À traiter » puis
// « Pour info », et « Traité » replié en bas. Un élément = une décision. Web : liste et détail côte à côte.
// App : la liste, puis le détail en pile avec l'action sous le pouce.

export function Boite() {
  const { app } = useCadre();
  const miseEnPage = useMiseEnPage();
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
  if (miseEnPage === "centre") {
    const affiche = courant ?? premier;
    const file = elements.filter((e) => e.aTraiter && !traites.has(e.id));
    const rang = affiche ? file.findIndex((e) => e.id === affiche.id) : -1;
    return (
      <div className="h-full overflow-y-auto">
        <div className="mx-auto flex max-w-5xl flex-col gap-8 px-8 pt-8 pb-14">
          <header className="flex flex-col gap-2">
            <h1 className="text-heading-lg">Boîte de réception</h1>
            <p className="text-body-md text-muted-foreground">
              {sousTitre(elements, traites)}
            </p>
          </header>
          {/* La ligne choisie et son contenu forment une seule surface grise : la ligne déborde jusqu'au panneau, sans
              coin ni espace entre les deux (passe Impeccable layout du 28/10). */}
          <div className="grid gap-6 lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)] lg:gap-0">
            <ListeCentree courant={affiche?.id ?? null} onOuvrir={setOuvert} />
            <section
              aria-label="Contenu de la notification"
              className="flex flex-col self-start rounded-3xl bg-muted lg:sticky lg:top-8"
            >
              {rang >= 0 && (
                <div className="flex items-center justify-between gap-3 px-8 pt-5">
                  <span className="text-label-sm text-muted-foreground tabular-nums">
                    {rang + 1} sur {file.length} à traiter
                  </span>
                  <span className="flex gap-1">
                    <IconButton
                      variant="ghost"
                      size="sm"
                      aria-label="Notification précédente"
                      icon={<ChevronUp />}
                      disabled={rang === 0}
                      onClick={() => setOuvert(file[rang - 1].id)}
                    />
                    <IconButton
                      variant="ghost"
                      size="sm"
                      aria-label="Notification suivante"
                      icon={<ChevronDown />}
                      disabled={rang === file.length - 1}
                      onClick={() => setOuvert(file[rang + 1].id)}
                    />
                  </span>
                </div>
              )}
              <div className={cn("px-8 pb-8", rang >= 0 ? "pt-3" : "pt-8")}>
                {affiche ? <Detail element={affiche} /> : <RienATraiter />}
              </div>
            </section>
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
          <ul className="-ml-3 flex flex-col lg:mr-0">
            {g.elements.map((e) => {
              const Icone = ICONES_SOURCE[e.source];
              return (
                <li key={e.id}>
                  <button
                    type="button"
                    aria-current={e.id === courant ? "true" : undefined}
                    onClick={() => onOuvrir(e.id)}
                    onKeyDown={(event) => {
                      // Flèches haut et bas : passer d'une notification à l'autre sans quitter le clavier.
                      if (event.key !== "ArrowDown" && event.key !== "ArrowUp")
                        return;
                      event.preventDefault();
                      const tous = groupes.flatMap((x) => x.elements);
                      const i = tous.findIndex((x) => x.id === e.id);
                      const cible =
                        tous[i + (event.key === "ArrowDown" ? 1 : -1)];
                      if (!cible) return;
                      onOuvrir(cible.id);
                      document
                        .querySelector<HTMLButtonElement>(
                          `[data-element="${cible.id}"]`,
                        )
                        ?.focus();
                    }}
                    data-element={e.id}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-2xl py-3 pl-3 text-left outline-none transition-colors duration-fast focus-visible:inset-ring-2 focus-visible:inset-ring-focus-border",
                      e.id === courant
                        ? "bg-muted pr-3 lg:rounded-r-none lg:pr-6"
                        : "pr-3 hover:bg-card-hover lg:mr-3",
                    )}
                  >
                    <IconeRonde ton={e.id === courant ? "blanc" : "neutre"}>
                      <Icone />
                    </IconeRonde>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="text-label-md">{e.titre}</span>
                      {/* L'urgence se dit en mots (badge ambre), pas en rose ; sur la ligne des métadonnées pour que
                          toutes les lignes gardent la même hauteur. */}
                      <span className="flex flex-wrap items-center gap-2 text-body-xs text-muted-foreground">
                        {e.source} · {e.quand}
                        {e.urgent && (
                          <Badge variant="soft" tone="warning" size="sm">
                            À faire vite
                          </Badge>
                        )}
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
  const meta = (
    <span className="flex flex-wrap items-center gap-2 text-body-xs text-muted-foreground">
      {element.source} · {element.quand}
      {element.urgent && !fait && (
        <Badge variant="soft" tone="warning" size="sm">
          À faire vite
        </Badge>
      )}
    </span>
  );
  return (
    <article
      className={cn(
        "flex flex-1 flex-col gap-5",
        miseEnPage === "actuel" && "max-w-xl",
        miseEnPage === "centre" && "gap-6",
      )}
      aria-labelledby={`titre-${element.id}`}
    >
      <header className="flex flex-col gap-2">
        {/* Direction dense : la source et la date passent dans les propriétés, à droite. Direction centrée : le titre
            d'abord, la source et la date dessous (pas de surtitre). */}
        {miseEnPage === "actuel" && meta}
        <h2
          id={`titre-${element.id}`}
          className={
            miseEnPage === "dense" ? "text-heading-lg" : "text-heading-md"
          }
        >
          {element.titre}
        </h2>
        {miseEnPage === "centre" && meta}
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
  return (
    <>
      <p className="text-body-sm text-muted-foreground">
        Préparée à partir de tes {DECLARATION.factures} factures payées. Une
        fois validée, Abby la transmet à l’URSSAF.
      </p>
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
        className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl ring-1 ring-border"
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
      <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl ring-1 ring-border">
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
