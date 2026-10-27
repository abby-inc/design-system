"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  ChevronRight,
  Clock,
  Copy,
  FileText,
  FlaskConical,
  Landmark,
  Plus,
  Receipt,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { IconButton } from "@/components/ui/icon-button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { cn } from "@/lib/utils";
import {
  CA_ANNEE,
  CA_MENSUEL,
  DOCUMENTS,
  FACTURES,
  FACTURES_TEST,
  MOIS,
  PLAFOND_MICRO,
  SOLDE,
  TRANSACTIONS,
  type Facture,
  type Pilier,
  type Tache,
} from "../_lib/donnees";
import { useEtat } from "../_lib/etat";
import { Progression } from "./progression";

// Tuiles de l'accueil, communes aux trois variantes et aux deux plateformes. Une tuile = une Card soft (fond muted),
// ses lignes en Item sur fond background, comme l'inspiration. Au premier jour, une tuile vide devient une
// invitation précise (CA2), jamais un graphique ou un tableau vide.

export function Tuile({
  titre,
  lien,
  href = "#",
  description,
  children,
  pied,
  className,
}: {
  titre: string;
  lien?: string;
  /** Destination du lien de la tuile (page de l'app). */
  href?: string;
  description?: ReactNode;
  children?: ReactNode;
  pied?: ReactNode;
  className?: string;
}) {
  return (
    <Card variant="soft" className={cn("min-w-0", className)}>
      <CardHeader>
        <CardTitle as="h2">{titre}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {lien && (
          <CardAction>
            <Button asChild variant="link" size="sm" iconRight={<ArrowRight />}>
              <Link href={href} scroll={false}>
                {lien}
              </Link>
            </Button>
          </CardAction>
        )}
      </CardHeader>
      {children && <CardContent className="gap-1">{children}</CardContent>}
      {pied && <CardFooter>{pied}</CardFooter>}
    </Card>
  );
}

/* ---------- À faire ---------- */

export function LigneTache({
  tache,
  faite,
  onBasculer,
}: {
  tache: Tache;
  faite: boolean;
  onBasculer: () => void;
}) {
  return (
    <Item className="gap-3 p-3" data-faite={faite || undefined}>
      <ItemMedia>
        <Checkbox
          checked={faite}
          onChange={onBasculer}
          aria-label={
            faite
              ? `${tache.titre} : faite, décocher`
              : `Marquer comme faite : ${tache.titre}`
          }
        />
      </ItemMedia>
      <ItemContent className="gap-2">
        <ItemTitle
          className={cn(faite && "text-muted-foreground line-through")}
        >
          {tache.titre}
        </ItemTitle>
        <span className="flex flex-wrap gap-2">
          <Badge
            variant="soft"
            tone={tache.urgente && !faite ? "warning" : "neutral"}
            size="sm"
            iconLeft={tache.urgente ? <Clock /> : undefined}
          >
            {tache.raison}
          </Badge>
        </span>
      </ItemContent>
      <ItemActions>
        <IconButton
          variant="ghost"
          size="sm"
          aria-label={`Ouvrir : ${tache.titre}`}
          icon={<ChevronRight />}
        />
      </ItemActions>
    </Item>
  );
}

export function ListeTaches({
  taches,
  vide,
}: {
  taches: Tache[];
  vide?: string;
}) {
  const { faites, basculerFaite } = useEtat();
  if (taches.length === 0) {
    return (
      <p className="px-1 py-2 text-body-sm text-muted-foreground">
        {vide ?? "Rien à faire pour l’instant."}
      </p>
    );
  }
  return (
    <ul className="flex flex-col gap-1">
      {taches.map((tache) => (
        <li key={tache.id}>
          <LigneTache
            tache={tache}
            faite={faites.has(tache.id)}
            onBasculer={() => basculerFaite(tache.id)}
          />
        </li>
      ))}
    </ul>
  );
}

/** Progression des premiers pas : « 2 sur 5 », annoncée en texte, la barre n'est qu'un appui visuel. */
export function EnTetePremiersPas({ taches }: { taches: Tache[] }) {
  const { faites } = useEtat();
  const faitesIci = taches.filter((t) => faites.has(t.id)).length;
  return (
    <div className="flex flex-col gap-2 px-1 pb-2">
      <p className="text-body-sm text-muted-foreground">
        {faitesIci} sur {taches.length} fait{faitesIci > 1 ? "s" : ""}
      </p>
      <Progression
        valeur={faitesIci}
        total={taches.length}
        libelle="Premiers pas"
      />
    </div>
  );
}

/* ---------- Facturer ---------- */

const STATUT: Record<
  Facture["statut"],
  { libelle: string; tone: "destructive" | "info" | "neutral" }
> = {
  retard: { libelle: "En retard", tone: "destructive" },
  envoyee: { libelle: "Envoyée", tone: "info" },
  brouillon: { libelle: "Brouillon", tone: "neutral" },
};

export function LigneFacture({ facture }: { facture: Facture }) {
  const statut = STATUT[facture.statut];
  return (
    <Item asChild className="gap-3 p-3">
      <a href="#">
        <ItemContent>
          <ItemTitle className="truncate" title={facture.client}>
            {facture.client}
          </ItemTitle>
          <ItemDescription>
            {facture.statut === "brouillon"
              ? "Brouillon, pas encore numérotée"
              : `${facture.numero}, échéance ${facture.echeance}`}
          </ItemDescription>
        </ItemContent>
        <ItemActions className="flex-col items-end gap-1">
          <span className="text-label-md tabular-nums">{facture.montant}</span>
          <Badge variant="soft" tone={statut.tone} size="sm">
            {statut.libelle}
          </Badge>
        </ItemActions>
      </a>
    </Item>
  );
}

export function TuileFacturer({ className }: { className?: string }) {
  const { etat } = useEtat();
  const enTest = etat.persona === "rien";
  if (etat.maturite === "premier-jour" || etat.persona === "creation") {
    return (
      <Tuile titre="Factures" className={className}>
        <Invitation
          icone={<Receipt />}
          titre={
            etat.persona === "creation"
              ? "Vos factures arrivent avec votre SIRET"
              : "Votre première facture"
          }
          texte={
            etat.persona === "creation"
              ? "Préparez-la dès maintenant, elle partira dès que l’entreprise sera immatriculée."
              : enTest
                ? "Essayez sans SIRET : elle reste une facture d’essai tant que l’entreprise n’est pas renseignée."
                : "Deux minutes, et elle part au format électronique."
          }
          action={enTest ? "Essayer en mode test" : "Créer une facture"}
        />
      </Tuile>
    );
  }
  const factures = enTest ? FACTURES_TEST : FACTURES;
  return (
    <Tuile
      titre={enTest ? "Factures d’essai" : "Factures en attente"}
      lien="Facturation"
      className={className}
    >
      <ul className="flex flex-col gap-1">
        {factures.map((f) => (
          <li key={f.numero}>
            <LigneFacture facture={f} />
          </li>
        ))}
      </ul>
    </Tuile>
  );
}

/* ---------- Mon argent ---------- */

export function TuileChiffreAffaires({
  className,
  compacte = false,
}: {
  className?: string;
  compacte?: boolean;
}) {
  const { etat } = useEtat();
  if (
    etat.maturite === "premier-jour" ||
    etat.persona === "creation" ||
    etat.persona === "rien"
  ) {
    return (
      <Tuile titre="Chiffre d’affaires" className={className}>
        <p className="px-1 text-body-sm text-muted-foreground">
          Il se calcule seul à partir de vos factures payées. Rien à saisir.
        </p>
      </Tuile>
    );
  }
  return (
    <Tuile
      titre="Chiffre d’affaires"
      lien="Analyses"
      description="12 derniers mois"
      className={className}
    >
      <p className="px-1 text-heading-lg tabular-nums">{CA_ANNEE}</p>
      <Courbe hauteur={compacte ? 72 : 120} />
    </Tuile>
  );
}

/** Courbe du chiffre d'affaires : appui visuel, l'information est dans le texte (montant, mois en cours). */
function Courbe({ hauteur }: { hauteur: number }) {
  const max = Math.max(...CA_MENSUEL);
  const largeur = 300;
  const points = CA_MENSUEL.map((v, i) => [
    (i / (CA_MENSUEL.length - 1)) * largeur,
    hauteur - (v / max) * (hauteur - 8),
  ]);
  const ligne = points
    .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");
  const dernier = CA_MENSUEL.at(-1)!.toLocaleString("fr-FR");
  return (
    <figure className="flex flex-col gap-2 px-1">
      <svg
        viewBox={`0 0 ${largeur} ${hauteur}`}
        preserveAspectRatio="none"
        className="w-full overflow-visible"
        style={{ height: hauteur }}
        role="img"
        aria-label={`Chiffre d’affaires mensuel sur 12 mois, de novembre à octobre. Octobre : ${dernier} €, septembre : 4 675 €.`}
      >
        <path
          d={`${ligne} L${largeur},${hauteur} L0,${hauteur} Z`}
          className="fill-highlight-subtle"
        />
        <path
          d={ligne}
          className="fill-none stroke-chart-4"
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <figcaption
        className="flex justify-between text-body-xs text-muted-foreground"
        aria-hidden
      >
        {MOIS.map((m, i) => (
          <span
            key={i}
            className={cn(i === MOIS.length - 1 && "text-foreground")}
          >
            {m}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

/** Compte pro (D13) : jamais de solde à zéro. Non ouvert : invitation ; en cours : une tâche (Q14), pas de tuile. */
export function TuileComptePro({ className }: { className?: string }) {
  const { etat } = useEtat();
  // Ouverture en cours (pièces, vérification) : une tâche, pas de tuile (Q14). Refusé : rien à proposer ici.
  if (
    etat.compte === "pieces" ||
    etat.compte === "en-cours" ||
    etat.compte === "refuse"
  )
    return null;
  if (etat.compte === "non-ouvert") {
    return (
      <Tuile titre="Compte pro" className={className}>
        <Invitation
          icone={<Landmark />}
          titre="Un compte pro relié à vos factures"
          texte="Vos paiements se rapprochent seuls de vos factures. Ouverture en ligne, en quelques minutes."
          action="Ouvrir mon compte pro"
        />
      </Tuile>
    );
  }
  return (
    <Tuile
      titre="Solde"
      lien="Comptes"
      className={className}
      pied={
        <>
          <Button variant="outline" size="sm" iconLeft={<ArrowUpRight />}>
            Virement
          </Button>
          <Button variant="outline" size="sm" iconLeft={<Copy />}>
            RIB
          </Button>
        </>
      }
    >
      <p className="px-1 text-heading-lg tabular-nums">{SOLDE}</p>
      <p className="px-1 text-body-sm text-muted-foreground">Compte pro</p>
    </Tuile>
  );
}

export function TuileTransactions({ className }: { className?: string }) {
  const { etat } = useEtat();
  if (etat.maturite === "premier-jour") {
    return (
      <Tuile titre="Transactions" className={className}>
        <Invitation
          icone={<Building2 />}
          titre="Vos transactions, rangées pour vous"
          texte="Connectez votre banque : Abby range chaque dépense et vous dit quel justificatif manque."
          action="Connecter ma banque"
        />
      </Tuile>
    );
  }
  return (
    <Tuile titre="Dernières transactions" lien="Comptes" className={className}>
      <ul className="flex flex-col gap-1">
        {TRANSACTIONS.map((t) => (
          <li key={t.libelle}>
            <Item className="items-center gap-3 p-3">
              <ItemContent>
                <ItemTitle>{t.libelle}</ItemTitle>
                <ItemDescription>{t.date}</ItemDescription>
              </ItemContent>
              <ItemActions>
                <span
                  className={cn(
                    "text-label-md tabular-nums",
                    t.credit && "text-success",
                  )}
                >
                  {t.montant}
                </span>
              </ItemActions>
            </Item>
          </li>
        ))}
      </ul>
    </Tuile>
  );
}

/* ---------- Mes documents ---------- */

export function TuileDocuments({ className }: { className?: string }) {
  const { etat } = useEtat();
  if (etat.maturite === "premier-jour") {
    return (
      <Tuile titre="Documents" className={className}>
        <p className="px-1 text-body-sm text-muted-foreground">
          Abby tient vos livres, déclarations et attestations à jour. Ils
          apparaîtront ici dès votre première facture.
        </p>
      </Tuile>
    );
  }
  return (
    <Tuile titre="Documents récents" lien="Documents" className={className}>
      <ul className="flex flex-col gap-1">
        {DOCUMENTS.map((d) => (
          <li key={d.titre}>
            <Item asChild className="gap-3 p-3">
              <a href="#">
                <ItemMedia>
                  <FileText
                    aria-hidden
                    className="icon-md text-muted-foreground"
                  />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{d.titre}</ItemTitle>
                  <ItemDescription>{d.detail}</ItemDescription>
                </ItemContent>
              </a>
            </Item>
          </li>
        ))}
      </ul>
    </Tuile>
  );
}

/* ---------- Tuile propre au persona ---------- */

/** Ce qui change avec le persona (contrat, section 4) : plafond, TVA, avance immédiate, dossier, mode test. */
export function TuilePersona({ className }: { className?: string }) {
  const { etat } = useEtat();
  const actif = etat.maturite === "actif";
  switch (etat.persona) {
    case "micro":
      if (!actif) return null;
      return (
        <Tuile
          titre="Plafond de chiffre d’affaires"
          description="Micro-entreprise, prestations de services"
          className={className}
        >
          <div className="flex flex-col gap-2 px-1">
            <p className="text-body-sm">
              <span className="text-label-md tabular-nums">
                {PLAFOND_MICRO.encaisse.toLocaleString("fr-FR")} €
              </span>{" "}
              sur {PLAFOND_MICRO.plafond.toLocaleString("fr-FR")} € en 2026
            </p>
            <Progression
              valeur={PLAFOND_MICRO.encaisse}
              total={PLAFOND_MICRO.plafond}
              libelle="Plafond de chiffre d’affaires"
            />
            <p className="text-body-sm text-muted-foreground">
              Tranquille : 53 % du plafond atteint.
            </p>
          </div>
        </Tuile>
      );
    case "micro-tva":
    case "micro-tva-sap":
    case "societe":
      if (!actif) return null;
      return (
        <Tuile titre="TVA à reverser" lien="Déclarations" className={className}>
          <p className="px-1 text-heading-lg tabular-nums">1 284,00 €</p>
          <p className="px-1 text-body-sm text-muted-foreground">
            Septembre, déclaration prête à valider avant le 24 oct.
          </p>
        </Tuile>
      );
    case "micro-sap":
      if (!actif) return null;
      return (
        <Tuile
          titre="Avance immédiate"
          lien="Facturation"
          className={className}
        >
          <p className="px-1 text-heading-lg tabular-nums">640,00 €</p>
          <p className="px-1 text-body-sm text-muted-foreground">
            2 demandes validées par vos clients, versées sous 4 jours.
          </p>
        </Tuile>
      );
    case "rien":
      return (
        <Card variant="soft" tone="highlight" className={className}>
          <CardHeader>
            <CardTitle as="h2" className="flex items-center gap-2">
              <FlaskConical aria-hidden className="icon-md" />
              Mode test
            </CardTitle>
            <CardDescription>
              Vos factures sont des factures d’essai, sans valeur : elles ne
              partent pas à vos clients et ne comptent pas dans votre chiffre
              d’affaires. Renseignez votre SIRET pour en sortir.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button variant="secondary" size="sm">
              Renseigner mon SIRET
            </Button>
          </CardFooter>
        </Card>
      );
    case "creation":
      return <TuileDossier className={className} />;
  }
}

/** Création d'entreprise (D) : le dossier en trois étapes, les mêmes que l'onboarding (specs 6.1). */
export function TuileDossier({ className }: { className?: string }) {
  const { etat } = useEtat();
  const declaree = etat.maturite === "actif";
  const etapes = [
    {
      titre: "Formule choisie",
      detail: "Création Pro, payée",
      etat: "fait" as const,
    },
    {
      titre: "Déclaration de l’entreprise",
      detail: declaree ? "Envoyée le 20 oct." : "Formulaire guidé, 10 minutes",
      etat: declaree ? ("fait" as const) : ("en-cours" as const),
    },
    {
      titre: "Dossier au greffe",
      detail: declaree ? "SIRET attendu sous 5 jours" : "Après la déclaration",
      etat: declaree ? ("en-cours" as const) : ("a-venir" as const),
    },
  ];
  return (
    <Tuile
      titre="Votre entreprise"
      description="Création d’une micro-entreprise"
      className={className}
    >
      <ol className="flex flex-col gap-1">
        {etapes.map((e, i) => (
          <li key={e.titre}>
            <Item className="items-center gap-3 p-3">
              <ItemMedia>
                <span
                  aria-hidden
                  className={cn(
                    "flex size-6 items-center justify-center rounded-full text-label-sm",
                    e.etat === "fait" &&
                      "bg-success-soft text-success-soft-foreground",
                    e.etat === "en-cours" &&
                      "bg-primary text-primary-foreground",
                    e.etat === "a-venir" && "bg-muted text-muted-foreground",
                  )}
                >
                  {i + 1}
                </span>
              </ItemMedia>
              <ItemContent>
                <ItemTitle
                  className={cn(
                    e.etat === "a-venir" && "text-muted-foreground",
                  )}
                >
                  {e.titre}
                </ItemTitle>
                <ItemDescription>
                  {e.etat === "fait"
                    ? "Fait, "
                    : e.etat === "en-cours"
                      ? "En cours, "
                      : "À venir, "}
                  {e.detail.charAt(0).toLowerCase() + e.detail.slice(1)}
                </ItemDescription>
              </ItemContent>
            </Item>
          </li>
        ))}
      </ol>
      {!declaree && (
        <div className="px-1 pt-2">
          <Button>Déclarer mon entreprise</Button>
        </div>
      )}
    </Tuile>
  );
}

/* ---------- Invitation (tuile vide du premier jour) ---------- */

function Invitation({
  icone,
  titre,
  texte,
  action,
}: {
  icone: ReactNode;
  titre: string;
  texte: string;
  action: string;
}) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-2xl bg-background p-4">
      <DecorativeIcon icon={icone} tone="neutral" size="md" />
      <div className="flex flex-col gap-1">
        <p className="text-label-md">{titre}</p>
        <p className="text-body-sm text-muted-foreground">{texte}</p>
      </div>
      <Button variant="secondary" size="sm" iconLeft={<Plus />}>
        {action}
      </Button>
    </div>
  );
}

export const PILIERS: { id: Pilier; titre: string }[] = [
  { id: "facturer", titre: "Facturer" },
  { id: "argent", titre: "Mon argent" },
  { id: "documents", titre: "Mes documents" },
];
