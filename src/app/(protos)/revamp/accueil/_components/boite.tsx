"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, ChevronRight, Upload } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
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
import { useStyleUi } from "../_lib/style-ui";
import {
  DECLARATION,
  MOTIF_REFUS,
  TRANSACTIONS,
  montantTexte,
  type Element,
} from "../_lib/compta";
import { useEtat } from "../_lib/etat";
import { RACINE, useLien, useParametre } from "../_lib/lien";
import { IconeSource } from "./source";

// Boîte de réception (contrat boite-documents-comptes, section 4) : une seule liste en deux groupes, « À traiter » puis
// « Pour info », et « Traité » replié en bas. Un élément = une décision. Web : liste et détail côte à côte.
// App : la liste, puis le détail en pile avec l'action sous le pouce.

export function Boite() {
  const { app } = useCadre();
  const { hi } = useStyleUi();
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

  const affiche = courant ?? premier;
  // Option « panneaux » (hi=b) : liste et détail en deux surfaces posées sur un fond muted.
  const panneaux = hi === "b";
  return (
    <div className={cn("flex h-full", panneaux && "gap-3 bg-muted p-3")}>
      <div
        className={cn(
          "flex w-104 shrink-0 flex-col gap-4 overflow-y-auto p-6",
          panneaux ? "rounded-2xl bg-background" : "border-r border-border",
        )}
      >
        <div className="flex flex-col gap-1">
          <h1
            className={
              hi === "a" ? "font-brand text-brand-lg italic" : "text-heading-lg"
            }
          >
            Boîte de réception
          </h1>
          <p className="text-body-sm text-muted-foreground">
            {sousTitre(elements, traites)}
          </p>
        </div>
        <Liste courant={affiche?.id ?? null} onOuvrir={setOuvert} />
      </div>
      <div
        className={cn(
          "min-w-0 flex-1 overflow-y-auto p-8",
          panneaux && "rounded-2xl bg-background",
        )}
      >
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
  const { hi } = useStyleUi();
  if (elements.length === 0) return null;
  return (
    <section aria-label={titre} className="flex flex-col gap-1">
      {hi === "0" ? (
        <h2 className="px-1 pb-1 text-label-sm text-muted-foreground">
          {titre} <span className="tabular-nums">({elements.length})</span>
        </h2>
      ) : (
        <h2 className="flex items-center gap-2 px-1 pb-1 text-label-md text-foreground">
          {titre}
          <Badge
            variant="soft"
            tone={titre === "À traiter" ? "highlight" : "neutral"}
            size="sm"
          >
            {String(elements.length)}
          </Badge>
        </h2>
      )}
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
  const { hi } = useStyleUi();
  return (
    <ul className="flex flex-col gap-1">
      {elements.map((e) => (
        <li key={e.id}>
          <Item
            asChild
            variant={e.id === courant ? "muted" : "default"}
            className={cn(
              "gap-3 p-3",
              hi === "c" && e.id === courant && "bg-highlight-subtle",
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
              <ItemContent>
                <span className="text-body-xs text-muted-foreground">
                  {e.source} · {e.quand}
                </span>
                <ItemTitle
                  className={cn(
                    attenue && "text-muted-foreground",
                    hi === "a" && "text-label-lg",
                  )}
                >
                  {e.titre}
                </ItemTitle>
                <ItemDescription>{e.resume}</ItemDescription>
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
    <Empty variant="soft">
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
  const { hi } = useStyleUi();
  const { traites } = useBoite();
  const fait = traites.has(element.id);
  return (
    <article
      className="flex max-w-2xl flex-1 flex-col gap-6"
      aria-labelledby={`titre-${element.id}`}
    >
      <header className="flex flex-col gap-2">
        <span
          className={cn(
            "flex items-center gap-2 text-body-sm",
            hi === "c" ? "text-highlight-text" : "text-muted-foreground",
          )}
        >
          {element.source} · {element.quand}
          {element.urgent && !fait && (
            <Badge variant="soft" tone="warning" size="sm">
              À faire vite
            </Badge>
          )}
        </span>
        <h2
          id={`titre-${element.id}`}
          className={hi === "0" ? "text-heading-md" : "text-heading-lg"}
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
          <p className="text-body-md text-muted-foreground">{element.resume}</p>
          <Actions>
            <Button variant="outline">Voir la facture</Button>
          </Actions>
        </>
      );
    case "tache":
      return (
        <>
          <p className="text-body-md text-muted-foreground">
            {element.resume}. Abby te guide pas à pas, tu peux t’arrêter et
            reprendre plus tard.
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
      <p className="text-body-md text-muted-foreground">
        Abby l’a préparée à partir de tes {DECLARATION.factures} factures payées
        ce trimestre. Vérifie le montant, puis valide : Abby la transmet à
        l’URSSAF.
      </p>
      <Card variant="soft">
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
      <Card variant="soft">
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
          <blockquote className="rounded-lg bg-background p-4 text-body-md">
            {MOTIF_REFUS}
          </blockquote>
        </CardContent>
      </Card>
      <p className="text-body-md text-muted-foreground">
        Tu peux corriger la facture et la renvoyer, ou l’annuler avec un avoir.
      </p>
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
      <p className="text-body-md text-muted-foreground">
        Toutes les transactions de la semaine sont confirmées. Elles sont
        reportées dans tes livres.
      </p>
    );
  }
  return (
    <>
      <p className="text-body-md text-muted-foreground">
        Abby a proposé une catégorie et une TVA pour chacune. Décoche celles à
        revoir, puis confirme : elles partent dans tes livres.
      </p>
      <ul className="flex flex-col gap-1" aria-label="Transactions à confirmer">
        {aConfirmer.map((t) => {
          const coche = !decochees.has(t.id);
          return (
            <li key={t.id}>
              <Item variant="muted" className="gap-3 p-3">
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
      <Card variant="soft">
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
      <p className="text-body-md text-muted-foreground">
        Reçue par la facturation électronique. Abby l’a rapprochée du
        prélèvement : elle sert de justificatif, et elle est rangée dans
        Documents.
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
      <p className="text-body-md text-muted-foreground">
        Tous tes justificatifs sont rattachés.
      </p>
    );
  }
  return (
    <>
      <p className="text-body-md text-muted-foreground">
        Dépose-les en vrac : photos, PDF, e-mails transférés. Abby lit chaque
        pièce et la rattache à la bonne transaction.
      </p>
      <ul className="flex flex-col gap-1">
        {manquants.map((t) => (
          <li key={t.id}>
            <Item variant="muted" className="items-center gap-3 p-3">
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
      <p className="text-body-md text-muted-foreground">
        Swan vérifie ton identité, en moins de 72 h ouvrées. D’ici là, ton
        compte est limité : pas de paiement par carte, et 150 € de solde au
        plus. Rien à faire de ton côté, Abby te prévient ici dès que c’est prêt.
      </p>
    );
  }
  const suspendu = etat.compte === "suspendu";
  return (
    <>
      <p className="text-body-md text-muted-foreground">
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
