"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  CreditCard,
  Download,
  Landmark,
  Layers,
  PenLine,
  Plus,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ChoiceChip, ChoiceChipGroup } from "@/components/ui/choice-chip";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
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
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useAConfirmer, useBoite } from "../_lib/boite";
import { useCadre } from "../_lib/cadre";
import { useMiseEnPage } from "../_lib/mise-en-page";
import { EtoileIA } from "./ia";
import {
  BandeauGroupe,
  BarreOutils,
  IconeRonde,
  Onglets,
  Pastilles,
  RetourRond,
  TitreFilet,
} from "./mise-en-page-ui";
import { useEtatsLigne } from "../_lib/etats-ligne";
import {
  CATEGORIES,
  COMPTES,
  ONGLETS_COMPTE,
  TAUX_TVA,
  TRANSACTIONS,
  montantTexte,
  type Compte,
  type Transaction,
} from "../_lib/compta";
import { useEtat } from "../_lib/etat";
import { RACINE, useLien, useParametre } from "../_lib/lien";

// Comptes (contrat boite-documents-comptes, section 4) : toute la compta passe par les transactions. On entre par un
// compte, ou par « Tous les comptes » (D11 : transactions mélangées, total des seuls comptes réels). Les onglets
// dépendent du type ; seule la saisie manuelle permet d'ajouter une transaction. Web : colonne « Mes comptes » et
// détail d'une transaction à droite. App : sélecteur de compte en feuille, détail en pile.

const TOUS = "tous";

/** Comptes visibles selon le scénario : le compte pro n'a de solde qu'ouvert ou suspendu (D13 de l'accueil). */
function useComptes() {
  const { etat } = useEtat();
  return COMPTES.map((c) => {
    if (c.type !== "pro") return c;
    const avecSolde = etat.compte === "ouvert" || etat.compte === "suspendu";
    return { ...c, solde: avecSolde ? c.solde : null };
  });
}

function etatComptePro(compte: ReturnType<typeof useEtat>["etat"]["compte"]) {
  switch (compte) {
    case "non-ouvert":
      return "Pas encore ouvert";
    case "pieces":
      return "Pièce demandée";
    case "en-cours":
      return "Vérification en cours";
    case "suspendu":
      return "Suspendu";
    case "refuse":
      return "Demande refusée";
    default:
      return null;
  }
}

export function Comptes() {
  const { etat } = useEtat();
  const { app } = useCadre();
  if (etat.maturite === "premier-jour") return <PremiereVisite />;
  return app ? <ComptesApp /> : <ComptesWeb />;
}

/* ---------- Première visite ---------- */

function PremiereVisite() {
  const { changer } = useEtat();
  const { app } = useCadre();
  const lien = useLien();
  const choix = [
    {
      icone: <Landmark />,
      titre: "Ouvrir un compte pro Abby",
      badge: "Recommandé",
      texte:
        "Tes transactions arrivent toutes seules, déjà rangées. Ouverture en ligne, en quelques minutes.",
      action: () => changer({ maturite: "actif", compte: "pieces" }),
    },
    {
      icone: <Building2 />,
      titre: "Connecter ma banque",
      badge: "Pro",
      texte: "Tes comptes existants se synchronisent chaque jour.",
      action: () => changer({ maturite: "actif" }),
    },
    {
      icone: <PenLine />,
      titre: "Saisir à la main",
      badge: "Gratuit",
      texte:
        "Sans connecter de banque : ton compte en saisie manuelle est déjà prêt.",
      action: () => changer({ maturite: "actif" }),
    },
  ];
  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-xl flex-col gap-6",
        app ? "px-4 pt-6 pb-6" : "py-16",
      )}
    >
      <div className="flex flex-col gap-2">
        <h1 className="text-heading-lg">Ta compta part de tes transactions</h1>
        <p className="text-body-sm text-muted-foreground">
          Chaque entrée ou sortie d’argent devient une transaction. Abby la
          range, et en tire tes livres et tes déclarations. D’où viennent les
          tiennes ?
        </p>
      </div>
      <ul className="flex flex-col gap-2">
        {choix.map((c) => (
          <li key={c.titre}>
            <Item asChild variant="outline" align="center">
              <button type="button" onClick={c.action}>
                <ItemMedia>
                  <DecorativeIcon icon={c.icone} tone="neutral" size="md" />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle className="flex flex-wrap items-center gap-2">
                    {c.titre}
                    <Badge
                      variant="soft"
                      tone={c.badge === "Recommandé" ? "highlight" : "neutral"}
                      size="sm"
                    >
                      {c.badge}
                    </Badge>
                  </ItemTitle>
                  <ItemDescription>{c.texte}</ItemDescription>
                </ItemContent>
                <ItemActions>
                  <ChevronRight aria-hidden />
                </ItemActions>
              </button>
            </Item>
          </li>
        ))}
      </ul>
      <p className="text-body-sm text-muted-foreground">
        Tu pourras ajouter les autres plus tard, rien n’est définitif.
      </p>
      <Button asChild variant="ghost" className="self-start">
        <Link href={lien(RACINE)} scroll={false}>
          Plus tard
        </Link>
      </Button>
    </div>
  );
}

/* ---------- Web ---------- */

function ComptesWeb() {
  const comptes = useComptes();
  const [id, setId] = useParametre("cpt");
  const [transaction, setTransaction] = useParametre("t");
  const courant = id ?? TOUS;
  const t = TRANSACTIONS.find((x) => x.id === transaction) ?? null;
  const miseEnPage = useMiseEnPage();
  const variante = useVarianteComptes();
  const compte = comptes.find((c) => c.id === courant) ?? null;
  const totalReel = comptes.reduce(
    (s, c) => s + (c.type !== "manuel" && c.solde !== null ? c.solde : 0),
    0,
  );
  const solde = compte ? compte.solde : totalReel;
  const choixComptes = [
    { valeur: TOUS, libelle: "Tous" },
    ...comptes.map((c) => ({ valeur: c.id, libelle: c.nom })),
  ];

  // Direction A (cadre=dense, d'après Linear) : une barre d'outils (titre, comptes en pastilles, solde), puis la liste
  // pleine largeur en lignes serrées, groupées par jour en bandeaux gris ; le détail en volet à droite.
  if (miseEnPage === "dense") {
    return (
      <div className="flex h-full">
        <div className="flex min-w-0 flex-1 flex-col">
          <BarreOutils
            outils={
              <>
                {solde !== null && (
                  <span className="pr-2 text-label-md tabular-nums">
                    {montantTexte(solde, false)}
                  </span>
                )}
                <IconButton
                  variant="ghost"
                  size="sm"
                  aria-label="Ajouter un compte"
                  icon={<Plus />}
                />
              </>
            }
          >
            <h1 className="pr-2 text-label-md">Comptes</h1>
            <Pastilles
              libelle="Mes comptes"
              options={choixComptes}
              valeur={courant}
              onChoisir={(c) => setId(c === TOUS ? null : c)}
            />
          </BarreOutils>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {compte?.type === "pro" && (
              <div className="border-b border-border p-4">
                <BandeauComptePro />
              </div>
            )}
            <ListeTransactions
              compteId={courant}
              onTransaction={setTransaction}
              transactionOuverte={transaction}
            />
          </div>
        </div>
        {t && (
          <aside
            aria-label="Détail de la transaction"
            className="flex w-96 shrink-0 flex-col border-l border-border"
          >
            <BarreOutils
              outils={
                <IconButton
                  variant="ghost"
                  size="sm"
                  aria-label="Fermer le détail"
                  icon={<X />}
                  onClick={() => setTransaction(null)}
                />
              }
            >
              <span className="text-label-md">Transaction</span>
            </BarreOutils>
            <div className="min-h-0 flex-1 overflow-y-auto p-6">
              <DetailTransaction transaction={t} />
            </div>
          </aside>
        )}
      </div>
    );
  }

  // Direction B (cadre=centre, d'après Wise) : une colonne centrée. Solde en grand, actions en pastilles, comptes en
  // cartes, puis les transactions ; une transaction ouverte prend la colonne, avec un retour rond.
  if (miseEnPage === "centre" && variante && !t)
    return (
      <ComptesBrouillon
        variante={variante}
        comptes={comptes}
        courant={courant}
        totalReel={totalReel}
        onChoisir={(c) => setId(c === TOUS ? null : c)}
        onTransaction={setTransaction}
      />
    );

  if (miseEnPage === "centre") {
    return (
      <div className="relative h-full overflow-y-auto">
        {t && (
          <div className="absolute top-8 left-8">
            <RetourRond
              libelle="Retour aux comptes"
              onRetour={() => setTransaction(null)}
            />
          </div>
        )}
        {/* Colonne de 64 rem au plus pour les listes, 42 rem pour le détail (un formulaire étiré se lit mal) ;
            en dessous, toute la largeur avec 32 px de marge. */}
        <div
          className={cn(
            "mx-auto flex flex-col gap-10 px-8 pt-8 pb-14",
            t ? "max-w-2xl" : "max-w-5xl",
          )}
        >
          {t ? (
            <DetailTransaction transaction={t} />
          ) : (
            <>
              <header className="flex flex-col gap-5">
                <div className="flex flex-col gap-1">
                  <h1 className="text-body-md text-muted-foreground">
                    {compte ? compte.nom : "Solde total"}
                  </h1>
                  {solde !== null && (
                    <p className="text-heading-lg tabular-nums">
                      {montantTexte(solde, false)}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button className="rounded-full" iconLeft={<ArrowUpRight />}>
                    Faire un virement
                  </Button>
                  <Button
                    variant="secondary"
                    className="rounded-full"
                    iconLeft={<Plus />}
                  >
                    Ajouter une transaction
                  </Button>
                  <Button
                    variant="secondary"
                    className="rounded-full"
                    iconLeft={<Upload />}
                  >
                    Importer un relevé
                  </Button>
                </div>
              </header>
              <CartesComptes
                comptes={comptes}
                courant={courant}
                totalReel={totalReel}
                onChoisir={(c) => setId(c === TOUS ? null : c)}
              />
              {compte?.type === "pro" && <BandeauComptePro />}
              <ListeTransactions
                compteId={courant}
                onTransaction={setTransaction}
                transactionOuverte={null}
              />
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full">
      <nav
        aria-label="Mes comptes"
        className="flex w-64 shrink-0 flex-col gap-1 overflow-y-auto border-r border-border p-4"
      >
        <h2 className="px-2 pb-2 text-label-sm text-muted-foreground">
          Mes comptes
        </h2>
        <ListeComptes
          comptes={comptes}
          courant={courant}
          onChoisir={(c) => setId(c === TOUS ? null : c)}
        />
        <Button
          variant="ghost"
          size="sm"
          iconLeft={<Plus />}
          className="mt-2 self-start"
        >
          Ajouter un compte
        </Button>
      </nav>
      <div className="flex min-w-0 flex-1 flex-col gap-6 overflow-y-auto p-8">
        <VueCompte
          compteId={courant}
          onTransaction={setTransaction}
          transactionOuverte={transaction}
        />
      </div>
      {t && (
        <aside
          aria-label="Détail de la transaction"
          className="w-96 shrink-0 overflow-y-auto border-l border-border p-6"
        >
          <DetailTransaction
            transaction={t}
            onFermer={() => setTransaction(null)}
          />
        </aside>
      )}
    </div>
  );
}

function ListeComptes({
  comptes,
  courant,
  onChoisir,
}: {
  comptes: Compte[];
  courant: string;
  onChoisir: (id: string) => void;
}) {
  const { etat } = useEtat();
  const totalReel = comptes.reduce(
    (somme, c) =>
      somme + (c.type !== "manuel" && c.solde !== null ? c.solde : 0),
    0,
  );
  const lignes = [
    {
      id: TOUS,
      nom: "Tous les comptes",
      detail: `${montantTexte(totalReel, false)}, comptes réels`,
      icone: <Layers />,
    },
    ...comptes.map((c) => ({
      id: c.id,
      nom: c.nom,
      detail:
        c.solde !== null
          ? montantTexte(c.solde, false)
          : c.type === "pro"
            ? (etatComptePro(etat.compte) ?? c.detail)
            : "Pas de solde",
      icone:
        c.type === "pro" ? (
          <Landmark />
        ) : c.type === "banque" ? (
          <Building2 />
        ) : (
          <PenLine />
        ),
    })),
  ];
  const etats = useEtatsLigne();
  return (
    <ul className="flex flex-col gap-1">
      {lignes.map((l) => (
        <li key={l.id}>
          <Item
            asChild
            variant={l.id === courant ? "muted" : "default"}
            align="center"
            className={cn(
              "gap-3 p-2.5",
              l.id === courant ? etats.choisie : etats.repos,
            )}
          >
            <button
              type="button"
              aria-current={l.id === courant ? "true" : undefined}
              onClick={() => onChoisir(l.id)}
            >
              <ItemMedia>
                <DecorativeIcon icon={l.icone} tone="neutral" size="sm" />
              </ItemMedia>
              <ItemContent className="gap-0.5">
                <ItemTitle>{l.nom}</ItemTitle>
                <ItemDescription className="tabular-nums">
                  {l.detail}
                </ItemDescription>
              </ItemContent>
            </button>
          </Item>
        </li>
      ))}
    </ul>
  );
}

/** Direction centrée : les comptes en cartes, comme les comptes de Wise. */
function CartesComptes({
  comptes,
  courant,
  totalReel,
  onChoisir,
}: {
  comptes: Compte[];
  courant: string;
  totalReel: number;
  onChoisir: (id: string) => void;
}) {
  const { etat } = useEtat();
  const cartes = [
    {
      id: TOUS,
      nom: "Tous les comptes",
      detail: montantTexte(totalReel, false),
      icone: <Layers />,
    },
    ...comptes.map((c) => ({
      id: c.id,
      nom: c.nom,
      detail:
        c.solde !== null
          ? montantTexte(c.solde, false)
          : c.type === "pro"
            ? (etatComptePro(etat.compte) ?? c.detail)
            : "Pas de solde",
      icone:
        c.type === "pro" ? (
          <Landmark />
        ) : c.type === "banque" ? (
          <Building2 />
        ) : (
          <PenLine />
        ),
    })),
  ];
  return (
    <nav aria-label="Mes comptes">
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {cartes.map((c) => {
          const choisi = c.id === courant;
          return (
            <li key={c.id}>
              <button
                type="button"
                aria-current={choisi ? "true" : undefined}
                onClick={() => onChoisir(c.id)}
                className={cn(
                  "flex h-full w-full flex-col items-start gap-6 rounded-3xl p-4 text-left outline-none transition-colors duration-fast focus-visible:ring-[3px] focus-visible:ring-ring",
                  choisi
                    ? "bg-muted inset-ring-2 inset-ring-foreground"
                    : "bg-surface-subtle hover:bg-muted",
                )}
              >
                <span
                  aria-hidden
                  className="flex size-9 items-center justify-center rounded-full bg-background [&_svg]:icon-sm"
                >
                  {c.icone}
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-label-md">{c.nom}</span>
                  <span className="text-body-sm text-muted-foreground tabular-nums">
                    {c.detail}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/* ---------- App ---------- */

function ComptesApp() {
  const comptes = useComptes();
  const [id, setId] = useParametre("cpt");
  const [transaction, setTransaction] = useParametre("t");
  const [selecteur, setSelecteur] = useState(false);
  const { conteneur } = useCadre();
  const courant = id ?? TOUS;
  const t = TRANSACTIONS.find((x) => x.id === transaction) ?? null;
  const nom =
    courant === TOUS
      ? "Tous les comptes"
      : (comptes.find((c) => c.id === courant)?.nom ?? "");

  if (t) {
    return (
      <>
        <NavigationHeader
          platform="app"
          type="stack"
          compact
          title="Transaction"
          onBack={() => setTransaction(null)}
          backLabel="Comptes"
        />
        <div className="flex flex-1 flex-col px-4 pt-2 pb-6">
          <DetailTransaction transaction={t} />
        </div>
      </>
    );
  }

  return (
    <>
      <NavigationHeader platform="app" title="Comptes" />
      <div className="flex flex-col gap-4 px-4 pt-1 pb-6">
        <Button
          variant="secondary"
          className="self-start"
          iconRight={<ChevronDown />}
          aria-haspopup="dialog"
          onClick={() => setSelecteur(true)}
        >
          {nom}
        </Button>
        <VueCompte
          compteId={courant}
          onTransaction={setTransaction}
          transactionOuverte={null}
        />
      </div>
      <Sheet open={selecteur} onOpenChange={setSelecteur}>
        <SheetContent side="bottom" container={conteneur}>
          <SheetTitle>Mes comptes</SheetTitle>
          <SheetBody>
            <ListeComptes
              comptes={comptes}
              courant={courant}
              onChoisir={(c) => {
                setId(c === TOUS ? null : c);
                setSelecteur(false);
              }}
            />
          </SheetBody>
        </SheetContent>
      </Sheet>
    </>
  );
}

/* ---------- Un compte ---------- */

function VueCompte({
  compteId,
  onTransaction,
  transactionOuverte,
}: {
  compteId: string;
  onTransaction: (id: string) => void;
  transactionOuverte: string | null;
}) {
  const { etat } = useEtat();
  const { app } = useCadre();
  const comptes = useComptes();
  const compte = comptes.find((c) => c.id === compteId) ?? null;
  const onglets = compte
    ? ONGLETS_COMPTE[compte.type]
    : [{ id: "transactions", libelle: "Transactions" }];
  const [onglet, setOnglet] = useParametre("onglet");
  const actif = onglets.find((o) => o.id === onglet)?.id ?? "transactions";
  const [ajout, setAjout] = useState(false);

  const proSansCompte = compte?.type === "pro" && compte.solde === null;
  const totalReel = comptes.reduce(
    (s, c) => s + (c.type !== "manuel" && c.solde !== null ? c.solde : 0),
    0,
  );

  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          {!app && (
            <h1 className="text-heading-md">
              {compte?.nom ?? "Tous les comptes"}
            </h1>
          )}
          <p className="text-body-sm text-muted-foreground">
            {compte?.detail ??
              "Les transactions de tous tes comptes, de la plus récente à la plus ancienne"}
          </p>
          {(compte ? compte.solde !== null : true) && (
            <p className="text-heading-lg tabular-nums">
              {montantTexte(compte?.solde ?? totalReel, false)}
              {!compte && (
                <span className="ml-2 text-body-sm text-muted-foreground">
                  sur tes comptes réels
                </span>
              )}
            </p>
          )}
        </div>
        {compte?.type === "pro" && etat.compte === "ouvert" && (
          <Button variant="outline" iconLeft={<ArrowUpRight />}>
            Faire un virement
          </Button>
        )}
        {compte?.type === "manuel" && (
          <Button iconLeft={<Plus />} onClick={() => setAjout(true)}>
            Ajouter une transaction
          </Button>
        )}
      </header>

      {compte?.type === "pro" && <BandeauComptePro />}

      {!proSansCompte && onglets.length > 1 && (
        <Onglets
          libelle="Sections du compte"
          onglets={onglets}
          actif={actif}
          onChoisir={(o) => setOnglet(o === "transactions" ? null : o)}
        />
      )}

      {!proSansCompte && actif === "transactions" && (
        <ListeTransactions
          compteId={compteId}
          onTransaction={onTransaction}
          transactionOuverte={transactionOuverte}
        />
      )}
      {!proSansCompte && actif === "virements" && <Virements />}
      {!proSansCompte && actif === "cartes" && <Cartes />}
      {!proSansCompte && actif === "rib" && <Rib compte={compte!} />}

      <AjoutTransaction open={ajout} onOpenChange={setAjout} />
    </>
  );
}

/** État du compte pro d'après Swan : ce qui est bloqué et quoi faire. Jamais un solde trompeur (D13 de l'accueil). */
function BandeauComptePro() {
  const { etat } = useEtat();
  const lien = useLien();
  const versBoite = (
    <Button asChild variant="outline" size="sm">
      <Link href={lien(`${RACINE}/boite`, { e: "kyc" })} scroll={false}>
        Voir dans la boîte
      </Link>
    </Button>
  );
  switch (etat.compte) {
    case "non-ouvert":
      return (
        <Card variant="outline">
          <CardHeader>
            <CardTitle as="h2">Un compte pro relié à ta compta</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Tes transactions arrivent déjà rangées, tes paiements se
              rapprochent seuls de tes factures. Ouverture en ligne, avec Swan,
              établissement agréé.
            </p>
          </CardContent>
          <CardFooter>
            <Button>Ouvrir mon compte pro</Button>
          </CardFooter>
        </Card>
      );
    case "pieces":
      return (
        <Alert
          tone="warning"
          title="Une pièce manque pour ouvrir ton compte"
          description="Swan demande un justificatif de domicile de moins de 3 mois."
          action={versBoite}
        />
      );
    case "en-cours":
      return (
        <Alert
          tone="info"
          title="Vérification en cours, moins de 72 h ouvrées"
          description="D’ici là, ton compte est limité : pas de paiement par carte, 150 € de solde au plus. Rien à faire de ton côté."
        />
      );
    case "suspendu":
      return (
        <Alert
          tone="destructive"
          title="Compte suspendu en attendant une pièce"
          description="Les virements reçus arrivent toujours ; les paiements par carte et les virements sortants sont bloqués."
          action={versBoite}
        />
      );
    case "refuse":
      return (
        <Alert
          variant="outline"
          tone="neutral"
          title="Ta demande n’a pas pu aboutir"
          description="Swan n’a pas pu ouvrir ton compte. Tu peux connecter ta banque à la place, ou nous écrire."
        />
      );
    default:
      return null;
  }
}

/* ---------- Transactions ---------- */

function ListeTransactions({
  compteId,
  onTransaction,
  transactionOuverte,
  onAjouter,
}: {
  compteId: string;
  onTransaction: (id: string) => void;
  transactionOuverte: string | null;
  /** Variantes du brouillon : la liste porte sa barre d'outils (filtres, « Catégoriser », ajout), sans titre. */
  onAjouter?: () => void;
}) {
  const { confirmees, deposes } = useBoite();
  const lien = useLien();
  const aConfirmerTous = useAConfirmer();
  const [filtre, setFiltre] = useParametre("filtre");
  const duCompte = TRANSACTIONS.filter(
    (t) => compteId === TOUS || t.compte === compteId,
  );
  const estAConfirmer = (t: Transaction) =>
    Boolean(t.aConfirmer) && !confirmees.has(t.id);
  const estSansJustif = (t: Transaction) =>
    t.justificatif === "manquant" && !deposes.has(t.id);
  const nAConfirmer = duCompte.filter(estAConfirmer).length;
  const nSansJustif = duCompte.filter(estSansJustif).length;
  const visibles = duCompte.filter((t) =>
    filtre === "a-confirmer"
      ? estAConfirmer(t)
      : filtre === "sans-justificatif"
        ? estSansJustif(t)
        : true,
  );
  const jours = [...new Set(visibles.map((t) => t.jour))];
  const miseEnPage = useMiseEnPage();
  const filtres = [
    { valeur: null, libelle: "Toutes" },
    { valeur: "a-confirmer", libelle: `À confirmer (${nAConfirmer})` },
    {
      valeur: "sans-justificatif",
      libelle: `Sans justificatif (${nSansJustif})`,
    },
  ];
  const lignes = (jour: string) =>
    visibles
      .filter((t) => t.jour === jour)
      .map((t) => ({
        t,
        props: {
          transaction: t,
          avecCompte: compteId === TOUS,
          aConfirmer: estAConfirmer(t),
          sansJustif: estSansJustif(t),
          ouverte: t.id === transactionOuverte,
          onOuvrir: () => onTransaction(t.id),
        },
      }));
  const vide = (
    <p className="px-4 py-6 text-body-sm text-muted-foreground">
      Rien ici : tout est en ordre.
    </p>
  );

  // Direction dense : filtres en pastilles sur une ligne, jours en bandeaux gris, lignes serrées.
  if (miseEnPage === "dense") {
    return (
      <div className="flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2">
          <Pastilles
            libelle="Filtrer les transactions"
            options={filtres}
            valeur={filtre}
            onChoisir={setFiltre}
          />
          {nAConfirmer > 0 && aConfirmerTous.length > 0 && (
            <Button
              asChild
              variant="ghost"
              size="sm"
              iconLeft={<Sparkles />}
              className="text-highlight-text"
            >
              <Link
                href={lien(`${RACINE}/boite`, { e: "transactions" })}
                scroll={false}
              >
                {nAConfirmer} catégories proposées par Abby
              </Link>
            </Button>
          )}
        </div>
        {visibles.length === 0
          ? vide
          : jours.map((jour) => (
              <section key={jour} aria-label={jour}>
                <BandeauGroupe titre={jour} nombre={lignes(jour).length} />
                <ul>
                  {lignes(jour).map(({ t, props }) => (
                    <li key={t.id}>
                      <LigneDense {...props} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
      </div>
    );
  }

  // Direction centrée : titre « Transactions », jours sur un filet, lignes aérées à icône ronde.
  if (miseEnPage === "centre") {
    return (
      <section
        aria-labelledby="titre-transactions"
        className="flex flex-col gap-6"
      >
        {onAjouter ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="titre-transactions" className="sr-only">
              Transactions
            </h2>
            <Pastilles
              libelle="Filtrer les transactions"
              options={filtres}
              valeur={filtre}
              onChoisir={setFiltre}
            />
            <div className="flex flex-wrap gap-2">
              {nAConfirmer > 0 && aConfirmerTous.length > 0 && (
                <Button asChild variant="outline" iconLeft={<EtoileIA />}>
                  <Link
                    href={lien(`${RACINE}/boite`, { e: "transactions" })}
                    scroll={false}
                  >
                    Catégoriser
                  </Link>
                </Button>
              )}
              <Button iconLeft={<Plus />} onClick={onAjouter}>
                Ajouter une transaction
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="titre-transactions" className="text-heading-md">
              Transactions
            </h2>
            <Pastilles
              libelle="Filtrer les transactions"
              options={filtres}
              valeur={filtre}
              onChoisir={setFiltre}
            />
          </div>
        )}
        {visibles.length === 0
          ? vide
          : jours.map((jour) => (
              <section
                key={jour}
                aria-label={jour}
                className="flex flex-col gap-2"
              >
                <TitreFilet>{jour}</TitreFilet>
                <ul className="-mx-3 flex flex-col">
                  {lignes(jour).map(({ t, props }) => (
                    <li key={t.id}>
                      <LigneCentree {...props} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {nAConfirmer > 0 && aConfirmerTous.length > 0 && (
        <Alert
          tone="highlight"
          icon={<Sparkles />}
          title={`${nAConfirmer} catégorie${nAConfirmer > 1 ? "s" : ""} proposée${nAConfirmer > 1 ? "s" : ""} par Abby`}
          description="Confirme-les d’un coup, ou une par une dans le détail."
          action={
            <Button asChild variant="outline" size="sm">
              <Link
                href={lien(`${RACINE}/boite`, { e: "transactions" })}
                scroll={false}
              >
                Tout revoir
              </Link>
            </Button>
          }
        />
      )}
      <ChoiceChipGroup
        legend="Filtrer les transactions"
        hideLegend
        className="flex flex-wrap gap-2"
      >
        {[
          { valeur: null, libelle: "Toutes" },
          { valeur: "a-confirmer", libelle: `À confirmer (${nAConfirmer})` },
          {
            valeur: "sans-justificatif",
            libelle: `Sans justificatif (${nSansJustif})`,
          },
        ].map((f) => (
          <ChoiceChip
            key={f.libelle}
            name="filtre"
            value={f.valeur ?? "toutes"}
            checked={filtre === f.valeur}
            onChange={() => setFiltre(f.valeur)}
          >
            {f.libelle}
          </ChoiceChip>
        ))}
      </ChoiceChipGroup>
      {visibles.length === 0 ? (
        <p className="py-6 text-body-sm text-muted-foreground">
          Rien ici : tout est en ordre.
        </p>
      ) : (
        jours.map((jour) => (
          <section key={jour} aria-label={jour} className="flex flex-col gap-1">
            <h3 className="px-1 text-label-sm text-muted-foreground">{jour}</h3>
            <ul className="flex flex-col gap-1">
              {visibles
                .filter((t) => t.jour === jour)
                .map((t) => (
                  <li key={t.id}>
                    <LigneTransaction
                      transaction={t}
                      avecCompte={compteId === TOUS}
                      aConfirmer={estAConfirmer(t)}
                      sansJustif={estSansJustif(t)}
                      ouverte={t.id === transactionOuverte}
                      onOuvrir={() => onTransaction(t.id)}
                    />
                  </li>
                ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}

type ProprietesLigne = {
  transaction: Transaction;
  avecCompte: boolean;
  aConfirmer: boolean;
  sansJustif: boolean;
  ouverte: boolean;
  onOuvrir: () => void;
};

/** Direction dense : une ligne de 44 px, nom, catégorie et pièces à gauche, compte et montant à droite. */
function LigneDense({
  transaction: t,
  avecCompte,
  aConfirmer,
  sansJustif,
  ouverte,
  onOuvrir,
}: ProprietesLigne) {
  const compte = COMPTES.find((c) => c.id === t.compte)!;
  const Sens = t.montant > 0 ? ArrowDownLeft : ArrowUpRight;
  return (
    <button
      type="button"
      aria-current={ouverte ? "true" : undefined}
      onClick={onOuvrir}
      className={cn(
        "flex h-11 w-full items-center gap-3 px-4 text-left outline-none transition-colors duration-fast focus-visible:inset-ring-2 focus-visible:inset-ring-focus-border",
        ouverte ? "bg-muted" : "hover:bg-card-hover",
      )}
    >
      <Sens aria-hidden className="icon-sm shrink-0 text-muted-foreground" />
      <span className="w-40 shrink-0 truncate text-label-md">{t.nom}</span>
      <span className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden">
        <Badge
          variant="soft"
          tone={aConfirmer ? "info" : "neutral"}
          size="sm"
          iconLeft={aConfirmer ? <Sparkles /> : undefined}
        >
          {aConfirmer ? `${t.categorie}, à confirmer` : t.categorie}
        </Badge>
        {sansJustif && (
          <Badge variant="soft" tone="warning" size="sm">
            Sans justificatif
          </Badge>
        )}
      </span>
      {avecCompte && (
        <span className="w-32 shrink-0 truncate text-body-xs text-muted-foreground max-lg:hidden">
          {compte.nom}
        </span>
      )}
      <span
        className={cn(
          "w-28 shrink-0 text-right text-label-md tabular-nums",
          t.montant > 0 && "text-success",
        )}
      >
        {montantTexte(t.montant)}
      </span>
    </button>
  );
}

/** Direction centrée : icône ronde, nom en grand, catégorie et compte dessous, montant à droite. */
function LigneCentree({
  transaction: t,
  avecCompte,
  aConfirmer,
  sansJustif,
  onOuvrir,
}: ProprietesLigne) {
  const compte = COMPTES.find((c) => c.id === t.compte)!;
  const Sens = t.montant > 0 ? ArrowDownLeft : ArrowUpRight;
  // Sobre : sous-titre gris, seul « à confirmer » prend l'accent (pas de pastille rose sur chaque ligne).
  const sousTitre = (
    <>
      {t.categorie}
      {aConfirmer && (
        <span className="text-highlight-text"> · à confirmer</span>
      )}
      {sansJustif && " · sans justificatif"}
      {avecCompte && ` · ${compte.nom}`}
    </>
  );
  return (
    <button
      type="button"
      onClick={onOuvrir}
      className="flex w-full items-center gap-4 rounded-2xl px-3 py-3 text-left outline-none transition-colors duration-fast hover:bg-card-hover focus-visible:inset-ring-2 focus-visible:inset-ring-focus-border"
    >
      <IconeRonde>
        <Sens />
      </IconeRonde>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-label-lg">{t.nom}</span>
        <span className="text-body-sm text-muted-foreground">{sousTitre}</span>
      </span>
      <span
        className={cn(
          "shrink-0 text-label-lg tabular-nums",
          t.montant > 0 && "text-success",
        )}
      >
        {montantTexte(t.montant)}
      </span>
    </button>
  );
}

function LigneTransaction({
  transaction: t,
  avecCompte,
  aConfirmer,
  sansJustif,
  ouverte,
  onOuvrir,
}: {
  transaction: Transaction;
  avecCompte: boolean;
  aConfirmer: boolean;
  sansJustif: boolean;
  ouverte: boolean;
  onOuvrir: () => void;
}) {
  const etats = useEtatsLigne();
  const compte = COMPTES.find((c) => c.id === t.compte)!;
  return (
    <Item
      asChild
      variant={ouverte ? "muted" : "default"}
      className={cn("gap-3 p-3", ouverte ? etats.choisie : etats.repos)}
    >
      <button
        type="button"
        aria-current={ouverte ? "true" : undefined}
        onClick={onOuvrir}
      >
        <ItemMedia>
          <DecorativeIcon
            icon={t.montant > 0 ? <ArrowDownLeft /> : <ArrowUpRight />}
            tone="neutral"
            size="sm"
          />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{t.nom}</ItemTitle>
          <span className="flex flex-wrap items-center gap-1.5">
            <Badge
              variant="soft"
              tone={aConfirmer ? "info" : "neutral"}
              size="sm"
              iconLeft={aConfirmer ? <Sparkles /> : undefined}
            >
              {aConfirmer ? `${t.categorie}, à confirmer` : t.categorie}
            </Badge>
            {sansJustif && (
              <Badge variant="soft" tone="warning" size="sm">
                Sans justificatif
              </Badge>
            )}
            {avecCompte && (
              <span className="text-body-xs text-muted-foreground">
                {compte.nom}
              </span>
            )}
          </span>
        </ItemContent>
        <ItemActions>
          <span
            className={cn(
              "text-label-md tabular-nums",
              t.montant > 0 && "text-success",
            )}
          >
            {montantTexte(t.montant)}
          </span>
        </ItemActions>
      </button>
    </Item>
  );
}

/** Détail d'une transaction (repris de la V2 des wireframes) : catégorie, TVA, justificatif, facture rapprochée. */
function DetailTransaction({
  transaction: t,
  onFermer,
}: {
  transaction: Transaction;
  onFermer?: () => void;
}) {
  const { confirmees, confirmer, deposes, deposer } = useBoite();
  const { app, conteneur } = useCadre();
  const [categorie, setCategorie] = useState(t.categorie);
  const [tva, setTva] = useState(t.tva);
  const fichier = useRef<HTMLInputElement>(null);
  const aConfirmer = t.aConfirmer && !confirmees.has(t.id);
  const sansJustif = t.justificatif === "manquant" && !deposes.has(t.id);
  const compte = COMPTES.find((c) => c.id === t.compte)!;
  const presentation = app ? ("sheet" as const) : undefined;
  const miseEnPage = useMiseEnPage();
  return (
    <div key={t.id} className="flex h-full flex-col gap-5">
      <div className="flex flex-col gap-1">
        {
          <div className="flex items-start justify-between gap-2">
            <h2
              className={
                miseEnPage === "centre" ? "text-heading-lg" : "text-heading-sm"
              }
            >
              {t.nom}
            </h2>
            {onFermer && (
              <Button variant="ghost" size="sm" onClick={onFermer}>
                Fermer
              </Button>
            )}
          </div>
        }
        <p
          className={cn(
            "text-heading-md tabular-nums",
            t.montant > 0 && "text-success",
          )}
        >
          {montantTexte(t.montant)}
        </p>
        <p className="text-body-sm text-muted-foreground">
          {t.jour}, {compte.nom}
        </p>
        <p className="font-mono text-body-xs text-muted-foreground">
          {t.libelle}
        </p>
      </div>

      {aConfirmer && (
        <Alert
          tone="highlight"
          icon={<Sparkles />}
          title="Proposé par Abby"
          description="Vérifie la catégorie et la TVA."
        />
      )}

      <Field label="Catégorie">
        <Select
          value={categorie}
          onValueChange={setCategorie}
          presentation={app ? "stack" : undefined}
          container={conteneur}
        >
          {CATEGORIES.map((c) => (
            <SelectItem key={c} value={c}>
              {c}
            </SelectItem>
          ))}
        </Select>
      </Field>
      <Field label="TVA">
        <Select
          value={tva}
          onValueChange={setTva}
          presentation={presentation}
          container={conteneur}
        >
          {TAUX_TVA.map((c) => (
            <SelectItem key={c} value={c}>
              {c}
            </SelectItem>
          ))}
        </Select>
      </Field>

      <div className="flex flex-col gap-2">
        <span className="text-label-md">Justificatif</span>
        {t.justificatif === "facture" ? (
          <Item variant="outline" align="center" className="gap-3 p-3">
            <ItemMedia>
              <Check aria-hidden className="icon-md text-success" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{t.facture}</ItemTitle>
              <ItemDescription>Rapprochée automatiquement</ItemDescription>
            </ItemContent>
          </Item>
        ) : sansJustif ? (
          <>
            <input
              ref={fichier}
              type="file"
              hidden
              onChange={() => deposer([t.id])}
            />
            <Button
              variant="outline"
              iconLeft={<Upload />}
              className="self-start"
              onClick={() => fichier.current?.click()}
            >
              Ajouter un justificatif
            </Button>
          </>
        ) : (
          <Item variant="outline" align="center" className="gap-3 p-3">
            <ItemMedia>
              <Check aria-hidden className="icon-md text-success" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Justificatif joint</ItemTitle>
            </ItemContent>
          </Item>
        )}
      </div>

      {aConfirmer && (
        <div className={cn("flex flex-col gap-2", app && "mt-auto")}>
          <Button size={app ? "lg" : "md"} onClick={() => confirmer([t.id])}>
            Confirmer
          </Button>
        </div>
      )}
      {!aConfirmer && t.aConfirmer && (
        <p className="text-body-sm text-muted-foreground">
          Confirmée : reportée dans tes livres.
        </p>
      )}
    </div>
  );
}

/* ---------- Autres onglets du compte pro ---------- */

function Virements() {
  const virements = [
    {
      nom: "Loyer bureau, SCI Les Tilleuls",
      quand: "Tous les 5 du mois",
      montant: -650,
    },
    { nom: "Remboursement Paul Martin", quand: "Le 14 oct.", montant: -120 },
  ];
  return (
    <div className="flex flex-col gap-4">
      <Alert
        variant="outline"
        tone="neutral"
        title="Chaque virement se valide avec Swan"
        description="Swan te demande de confirmer sur ton téléphone."
      />
      <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl ring-1 ring-border">
        {virements.map((v) => (
          <li key={v.nom}>
            <Item className="items-center gap-3 rounded-none p-3">
              <ItemContent>
                <ItemTitle>{v.nom}</ItemTitle>
                <ItemDescription>{v.quand}</ItemDescription>
              </ItemContent>
              <ItemActions>
                <span className="text-label-md tabular-nums">
                  {montantTexte(v.montant)}
                </span>
              </ItemActions>
            </Item>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Cartes() {
  const cartes = [
    {
      nom: "Carte physique",
      numero: "•••• 4821",
      detail: "Plafond 2 500 € par mois",
    },
    {
      nom: "Carte virtuelle",
      numero: "•••• 9930",
      detail: "Pour tes abonnements",
    },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {cartes.map((c) => (
        <Card key={c.nom} variant="outline">
          <CardHeader>
            <CardTitle as="h3" className="flex items-center gap-2">
              <CreditCard aria-hidden className="icon-md" />
              {c.nom}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-mono text-label-lg tabular-nums">{c.numero}</p>
            <p className="text-muted-foreground">{c.detail}</p>
          </CardContent>
          <CardFooter>
            <Button variant="outline" size="sm">
              Gérer
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}

function Rib({ compte }: { compte: Compte }) {
  const iban =
    compte.type === "pro"
      ? "FR76 1679 8000 0100 0012 3448 21"
      : "FR76 1820 6002 0465 0012 7781 932";
  return (
    <Card variant="outline" className="max-w-xl">
      <CardContent className="gap-3">
        <Ligne libelle="Titulaire" valeur="Romain Saguin EI" />
        <Ligne libelle="IBAN" valeur={iban} mono />
        <Ligne
          libelle="BIC"
          valeur={compte.type === "pro" ? "SWNBFR22" : "AGRIFRPP882"}
          mono
        />
      </CardContent>
      <CardFooter>
        <Button variant="secondary" size="sm" iconLeft={<Copy />}>
          Copier l’IBAN
        </Button>
        <Button variant="outline" size="sm" iconLeft={<Download />}>
          Télécharger le RIB
        </Button>
      </CardFooter>
    </Card>
  );
}

function Ligne({
  libelle,
  valeur,
  mono = false,
}: {
  libelle: string;
  valeur: string;
  mono?: boolean;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-body-sm text-muted-foreground">{libelle}</span>
      <span className={cn("text-label-md", mono && "font-mono tabular-nums")}>
        {valeur}
      </span>
    </div>
  );
}

/* ---------- Variantes d'après le brouillon « POC Abby v6 chaud » (retour du 28/10) ---------- */

// Paramètre comptes= (temporaire, à comparer). Commun : titre « Comptes », comptes en cartes, « Ajouter un compte » en
// pointillés, onglets du compte, barre d'outils (filtres, « Catégoriser » à l'étoile de l'assistant, ajout), et nos
// lignes de transactions (préférées à son tableau). v1 : cartes du brouillon (type en badge, solde, détail). v2 : le
// solde en grand en tête, comme Wise, puis les cartes. v3 : les comptes en pastilles sur une ligne, plus de place aux
// transactions. avant : la version précédente.
type VarianteComptes = "v1" | "v2" | "v3";

function useVarianteComptes(): VarianteComptes | null {
  const valeur = useSearchParams().get("comptes");
  if (valeur === "avant") return null;
  return valeur === "v2" || valeur === "v3" ? valeur : "v1";
}

const TYPE_COMPTE: Record<Compte["type"], string> = {
  pro: "Compte pro",
  banque: "Banque connectée",
  manuel: "Saisie manuelle",
};

function ComptesBrouillon({
  variante,
  comptes,
  courant,
  totalReel,
  onChoisir,
  onTransaction,
}: {
  variante: VarianteComptes;
  comptes: Compte[];
  courant: string;
  totalReel: number;
  onChoisir: (id: string) => void;
  onTransaction: (id: string) => void;
}) {
  const { etat } = useEtat();
  const compte = comptes.find((c) => c.id === courant) ?? null;
  const onglets = compte
    ? ONGLETS_COMPTE[compte.type]
    : [{ id: "transactions", libelle: "Transactions" }];
  const [onglet, setOnglet] = useParametre("onglet");
  const actif = onglets.find((o) => o.id === onglet)?.id ?? "transactions";
  const [ajout, setAjout] = useState(false);
  const proSansCompte = compte?.type === "pro" && compte.solde === null;
  const solde = compte ? compte.solde : totalReel;
  const virement = etat.compte === "ouvert" && compte?.type !== "manuel";
  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-8 pt-6 pb-14">
        {variante === "v2" ? (
          <header className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h1 className="text-body-sm text-muted-foreground">
                {compte ? compte.nom : "Solde total"}
              </h1>
              {solde !== null && (
                <p className="text-heading-lg tabular-nums">
                  {montantTexte(solde, false)}
                </p>
              )}
            </div>
            {virement && (
              <div className="flex flex-wrap gap-2">
                <Button className="rounded-full" iconLeft={<ArrowUpRight />}>
                  Faire un virement
                </Button>
                <Button
                  variant="secondary"
                  className="rounded-full"
                  iconLeft={<Upload />}
                >
                  Importer un relevé
                </Button>
              </div>
            )}
          </header>
        ) : (
          <header className="flex items-end justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h1 className="text-heading-md">Comptes</h1>
              <p className="text-body-sm text-muted-foreground tabular-nums">
                {montantTexte(totalReel, false)} sur tes comptes réels
              </p>
            </div>
            {virement && (
              <Button variant="outline" size="sm" iconLeft={<ArrowUpRight />}>
                Faire un virement
              </Button>
            )}
          </header>
        )}

        {variante === "v3" ? (
          <PastillesComptes
            comptes={comptes}
            courant={courant}
            totalReel={totalReel}
            onChoisir={onChoisir}
          />
        ) : (
          <CartesBrouillon
            comptes={comptes}
            courant={courant}
            totalReel={totalReel}
            onChoisir={onChoisir}
          />
        )}

        {compte?.type === "pro" && <BandeauComptePro />}

        {!proSansCompte && (
          <Onglets
            libelle="Sections du compte"
            onglets={onglets}
            actif={actif}
            onChoisir={(o) => setOnglet(o === "transactions" ? null : o)}
          />
        )}
        {!proSansCompte && actif === "transactions" && (
          <ListeTransactions
            compteId={courant}
            onTransaction={onTransaction}
            transactionOuverte={null}
            onAjouter={() => setAjout(true)}
          />
        )}
        {!proSansCompte && actif === "virements" && <Virements />}
        {!proSansCompte && actif === "cartes" && <Cartes />}
        {!proSansCompte && actif === "rib" && compte && <Rib compte={compte} />}
        <AjoutTransaction open={ajout} onOpenChange={setAjout} />
      </div>
    </div>
  );
}

/** Ce qu'affiche une carte de compte : solde, ou l'état du compte pro tant qu'il n'a pas de solde. */
function useResumeComptes(comptes: Compte[], totalReel: number) {
  const { etat } = useEtat();
  return [
    {
      id: TOUS,
      type: "Tous les comptes",
      valeur: montantTexte(totalReel, false),
      detail: "Comptes réels",
      icone: <Layers />,
      nom: "Tous",
    },
    ...comptes.map((c) => ({
      id: c.id,
      type: TYPE_COMPTE[c.type],
      valeur:
        c.solde !== null
          ? montantTexte(c.solde, false)
          : c.type === "pro"
            ? (etatComptePro(etat.compte) ?? "Pas de solde")
            : "Pas de solde",
      detail: c.type === "banque" ? c.nom : c.detail,
      icone:
        c.type === "pro" ? (
          <Landmark />
        ) : c.type === "banque" ? (
          <Building2 />
        ) : (
          <PenLine />
        ),
      nom: c.nom,
    })),
  ];
}

/** v1, v2 : cartes du brouillon, type en badge, solde, détail ; la carte d'ajout en pointillés. */
function CartesBrouillon({
  comptes,
  courant,
  totalReel,
  onChoisir,
}: {
  comptes: Compte[];
  courant: string;
  totalReel: number;
  onChoisir: (id: string) => void;
}) {
  const cartes = useResumeComptes(comptes, totalReel);
  return (
    <nav aria-label="Mes comptes">
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
        {cartes.map((c) => {
          const choisi = c.id === courant;
          return (
            <li key={c.id}>
              <button
                type="button"
                aria-current={choisi ? "true" : undefined}
                onClick={() => onChoisir(c.id)}
                className={cn(
                  "flex h-full w-full flex-col items-start gap-3 rounded-2xl p-4 text-left outline-none transition-colors duration-fast focus-visible:ring-[3px] focus-visible:ring-ring",
                  choisi
                    ? "bg-background inset-ring-2 inset-ring-foreground"
                    : "bg-muted hover:bg-muted-hover",
                )}
              >
                <Badge variant="outline" size="sm">
                  {c.type}
                </Badge>
                <span className="flex w-full min-w-0 flex-col gap-0.5">
                  <span className="text-heading-sm tabular-nums">
                    {c.valeur}
                  </span>
                  <span className="truncate text-body-xs text-muted-foreground">
                    {c.detail}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
        <li>
          <button
            type="button"
            className="flex h-full min-h-28 w-full flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-border text-label-md text-muted-foreground outline-none transition-colors duration-fast hover:bg-card-hover hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
          >
            <Plus aria-hidden className="icon-md" />
            Ajouter un compte
          </button>
        </li>
      </ul>
    </nav>
  );
}

/** v3 : les comptes en pastilles sur une ligne, nom et solde ; le choisi en marine plein, comme les filtres. */
function PastillesComptes({
  comptes,
  courant,
  totalReel,
  onChoisir,
}: {
  comptes: Compte[];
  courant: string;
  totalReel: number;
  onChoisir: (id: string) => void;
}) {
  const cartes = useResumeComptes(comptes, totalReel);
  return (
    <nav aria-label="Mes comptes" className="flex flex-wrap gap-2">
      {cartes.map((c) => {
        const choisi = c.id === courant;
        return (
          <button
            key={c.id}
            type="button"
            aria-current={choisi ? "true" : undefined}
            onClick={() => onChoisir(c.id)}
            className={cn(
              "flex h-12 items-center gap-2.5 rounded-full pr-5 pl-2 text-left outline-none transition-colors duration-fast focus-visible:ring-[3px] focus-visible:ring-ring",
              choisi
                ? "bg-primary text-primary-foreground"
                : "bg-muted hover:bg-muted-hover",
            )}
          >
            <span
              aria-hidden
              className="flex size-8 items-center justify-center rounded-full bg-background text-foreground [&_svg]:icon-sm"
            >
              {c.icone}
            </span>
            <span className="text-label-md">{c.nom}</span>
            <span
              className={cn(
                "text-body-sm tabular-nums",
                choisi ? "text-primary-foreground/80" : "text-muted-foreground",
              )}
            >
              {c.valeur}
            </span>
          </button>
        );
      })}
      <Button variant="ghost" iconLeft={<Plus />} className="h-12 rounded-full">
        Ajouter un compte
      </Button>
    </nav>
  );
}

/* ---------- Ajouter une transaction (saisie manuelle) ---------- */

function AjoutTransaction({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { app, conteneur } = useCadre();
  const [sens, setSens] = useState<"entree" | "sortie">("entree");
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      presentation={app ? "sheet" : undefined}
    >
      <DialogContent container={conteneur}>
        <DialogTitle>Ajouter une transaction</DialogTitle>
        <DialogDescription>
          Une entrée ou une sortie d’argent hors de tes comptes : vente au
          marché, paiement en espèces.
        </DialogDescription>
        <DialogBody className="flex flex-col gap-4">
          <ChoiceChipGroup legend="Sens" className="flex gap-2">
            <ChoiceChip
              name="sens"
              value="entree"
              checked={sens === "entree"}
              onChange={() => setSens("entree")}
            >
              Entrée d’argent
            </ChoiceChip>
            <ChoiceChip
              name="sens"
              value="sortie"
              checked={sens === "sortie"}
              onChange={() => setSens("sortie")}
            >
              Sortie d’argent
            </ChoiceChip>
          </ChoiceChipGroup>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Montant">
              <Input inputMode="decimal" placeholder="0,00" append="€" />
            </Field>
            <Field label="Date">
              <Input defaultValue="27/10/2026" />
            </Field>
          </div>
          <Field label="Libellé">
            <Input placeholder="Ex. Vente marché du samedi" />
          </Field>
          <Field label="Catégorie">
            <Select
              defaultValue={sens === "entree" ? "Vente" : "Matériel"}
              presentation={app ? "stack" : undefined}
              container={conteneur}
            >
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </Select>
          </Field>
          <Button
            variant="outline"
            iconLeft={<Upload />}
            className="self-start"
          >
            Ajouter un justificatif (facultatif)
          </Button>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button onClick={() => onOpenChange(false)}>Ajouter</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
