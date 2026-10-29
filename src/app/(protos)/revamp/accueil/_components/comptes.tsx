"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  CircleX,
  Copy,
  CreditCard,
  Download,
  Landmark,
  Layers,
  PenLine,
  Plus,
  RefreshCw,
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
import { Logo } from "@/components/ui/logo";
import { PaymentIcon } from "@/components/ui/payment-icon";
import { Select, SelectItem } from "@/components/ui/select";
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useAConfirmer, useBoite } from "../_lib/boite";
import { useCadre } from "../_lib/cadre";
import { useMiseEnPage } from "../_lib/mise-en-page";
import { BoutonIA, EtoileIA } from "./ia";
import { Progression } from "./progression";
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
  const brouillon = useVarianteComptes();
  const vue2 = useVueComptes();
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
  if (miseEnPage === "centre" && vue2 && !t)
    return <ComptesVue variante={vue2} onTransaction={setTransaction} />;

  if (miseEnPage === "centre" && brouillon && !t)
    return (
      <ComptesBrouillon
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
              rapprochent seuls de tes factures. Ouverture en ligne, en quelques
              minutes.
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
          description="Il manque un justificatif de domicile de moins de 3 mois."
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
          description="Ton compte n’a pas pu être ouvert. Tu peux connecter ta banque à la place, ou nous écrire."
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
  comptes,
  filtreComptes,
  barre = Boolean(onAjouter),
}: {
  compteId: string;
  onTransaction: (id: string) => void;
  transactionOuverte: string | null;
  /** Variantes du brouillon : la liste porte sa barre d'outils (filtres, « Catégoriser », ajout), sans titre. */
  onAjouter?: () => void;
  /** Comptes retenus par le filtre (retour du 29/10 : toutes les transactions, filtrables par compte). Vide : tous. */
  comptes?: string[];
  /** Le filtre par compte, posé au-dessus de la barre d'outils. */
  filtreComptes?: ReactNode;
  barre?: boolean;
}) {
  const { confirmees, deposes } = useBoite();
  const lien = useLien();
  const router = useRouter();
  const aConfirmerTous = useAConfirmer();
  const [filtre, setFiltre] = useParametre("filtre");
  const duCompte = TRANSACTIONS.filter((t) =>
    comptes
      ? comptes.length === 0 || comptes.includes(t.compte)
      : compteId === TOUS || t.compte === compteId,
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
  // Un filtre vide ne s'affiche pas (« À confirmer (0) »), sauf s'il est choisi.
  const filtres = [
    { valeur: null, libelle: "Toutes" },
    ...(nAConfirmer > 0 || filtre === "a-confirmer"
      ? [{ valeur: "a-confirmer", libelle: `À confirmer (${nAConfirmer})` }]
      : []),
    ...(nSansJustif > 0 || filtre === "sans-justificatif"
      ? [
          {
            valeur: "sans-justificatif",
            libelle: `Sans justificatif (${nSansJustif})`,
          },
        ]
      : []),
  ];
  const lignes = (jour: string) =>
    visibles
      .filter((t) => t.jour === jour)
      .map((t) => ({
        t,
        props: {
          transaction: t,
          avecCompte: comptes ? comptes.length !== 1 : compteId === TOUS,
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
        {filtreComptes}
        {barre ? (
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
                <BoutonIA
                  className="h-10 px-4 text-label-md"
                  onClick={() =>
                    router.push(lien(`${RACINE}/boite`, { e: "transactions" }))
                  }
                >
                  Catégoriser
                </BoutonIA>
              )}
              {onAjouter && (
                <Button iconLeft={<Plus />} onClick={onAjouter}>
                  Ajouter une transaction
                </Button>
              )}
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
      {/* Proposition de l'assistant : sa petite étoile, texte gris (choix du 28/10, plus de rose plat). */}
      {aConfirmer && (
        <>
          {" · "}
          <EtoileIA className="inline icon-xs align-[-1px]" /> à confirmer
        </>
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

// Virements, Cartes, RIB (retour du 29/10 : « ça va pas du tout, on comprend pas ») : refaits d'après les écrans de
// l'app actuelle envoyés par Romain, dans la nouvelle coquille. Sans actions de fonctionnalité (pas de « Effectuer un
// virement », pas d'ajout de bénéficiaire) et sans nommer le partenaire bancaire. Le DS n'a ni tableau ni Tabs : tableau
// et onglets locaux, notés dans audit-ds.md.

const VIREMENTS = {
  historique: [
    {
      beneficiaire: "SCI Les Tilleuls",
      libelle: "Loyer octobre",
      statut: "envoye" as const,
      date: "05/10/2026",
      montant: 650,
    },
    {
      beneficiaire: "Paul Martin",
      libelle: "Remboursement déjeuner client",
      statut: "envoye" as const,
      date: "14/10/2026",
      montant: 120,
    },
    {
      beneficiaire: "Imprimerie Duval",
      libelle: null,
      statut: "rejete" as const,
      date: "02/10/2026",
      montant: 340,
    },
  ],
  aVenir: [
    {
      beneficiaire: "SCI Les Tilleuls",
      libelle: "Loyer",
      envoi: "Récurrent",
      date: "05/11/2026",
      montant: 650,
    },
  ],
  beneficiaires: [
    { nom: "SCI Les Tilleuls", iban: "FR76 •••• •••• 1023" },
    { nom: "Paul Martin", iban: "FR76 •••• •••• 7741" },
    { nom: "Imprimerie Duval", iban: "FR76 •••• •••• 3390" },
  ],
};

// Virements (retours du 29/10 : pas de sous-onglets, « historique et panneau », « l'UI pas du tout moderne »). L'historique
// en lignes comme les transactions (initiales du bénéficiaire, libellé dessous, montant et statut à droite), groupé par
// mois ; au-dessus, deux tuiles qui résument À venir et Bénéficiaires et les ouvrent dans le panneau à droite. Pas de
// tableau à bordures, pas de badges dans les lignes : le statut se dit en petit, en couleur seulement s'il a échoué.

function Initiales({
  nom,
  surGris = false,
}: {
  nom: string;
  surGris?: boolean;
}) {
  const lettres = nom
    .split(/\s+/)
    .filter((m) => /^[A-ZÀ-Ý]/.test(m))
    .slice(0, 2)
    .map((m) => m[0])
    .join("");
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-full text-label-sm",
        surGris ? "bg-background" : "bg-muted",
      )}
    >
      {lettres}
    </span>
  );
}

function LigneVirement({
  nom,
  libelle,
  montant,
  detail,
  echec = false,
}: {
  nom: string;
  libelle: string | null;
  montant: number;
  detail: ReactNode;
  echec?: boolean;
}) {
  return (
    <li className="-mx-3 flex items-center gap-3 rounded-2xl px-3 py-3 transition-colors duration-fast hover:bg-card-hover">
      <Initiales nom={nom} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-label-md">{nom}</span>
        <span className="truncate text-body-xs text-muted-foreground">
          {libelle ?? "Sans libellé"}
        </span>
      </span>
      <span className="flex shrink-0 flex-col items-end">
        <span
          className={cn(
            "text-label-md tabular-nums",
            echec && "text-muted-foreground line-through",
          )}
        >
          {montantTexte(-montant)}
        </span>
        <span
          className={cn(
            "flex items-center gap-1 text-body-xs [&_svg]:icon-xs",
            echec ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {detail}
        </span>
      </span>
    </li>
  );
}

function Virements() {
  const [panneau, setPanneau] = useState<"a-venir" | "beneficiaires" | null>(
    null,
  );
  const prochain = VIREMENTS.aVenir[0];
  const historique = [
    {
      mois: "Octobre 2026",
      lignes: [...VIREMENTS.historique].sort((a, b) =>
        b.date.localeCompare(a.date),
      ),
    },
  ];
  const tuile =
    "flex items-center gap-4 rounded-2xl bg-muted p-4 text-left outline-none transition-colors duration-fast hover:bg-muted-hover focus-visible:ring-[3px] focus-visible:ring-ring";
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          className={tuile}
          onClick={() => setPanneau("a-venir")}
        >
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="text-label-sm text-muted-foreground">
              À venir · {VIREMENTS.aVenir.length}
            </span>
            <span className="flex items-baseline justify-between gap-3">
              <span className="truncate text-label-lg">
                {prochain.beneficiaire}
              </span>
              <span className="text-label-lg tabular-nums">
                {montantTexte(-prochain.montant)}
              </span>
            </span>
            <span className="flex items-center gap-1 text-body-xs text-muted-foreground [&_svg]:icon-xs">
              <RefreshCw aria-hidden />
              Chaque mois, prochain le 5 nov.
            </span>
          </span>
          <ChevronRight aria-hidden className="icon-md shrink-0" />
        </button>
        <button
          type="button"
          className={tuile}
          onClick={() => setPanneau("beneficiaires")}
        >
          <span className="flex min-w-0 flex-1 flex-col gap-2">
            <span className="text-label-sm text-muted-foreground">
              Bénéficiaires · {VIREMENTS.beneficiaires.length}
            </span>
            <span className="flex -space-x-2">
              {VIREMENTS.beneficiaires.map((b) => (
                <span key={b.nom} className="rounded-full ring-2 ring-muted">
                  <Initiales nom={b.nom} surGris />
                </span>
              ))}
            </span>
          </span>
          <ChevronRight aria-hidden className="icon-md shrink-0" />
        </button>
      </div>

      <section
        aria-labelledby="titre-historique"
        className="flex flex-col gap-2"
      >
        <h3 id="titre-historique" className="text-label-lg">
          Historique
        </h3>
        {historique.map((g) => (
          <div key={g.mois} className="flex flex-col gap-1">
            <TitreFilet>{g.mois}</TitreFilet>
            <ul className="flex flex-col">
              {g.lignes.map((v) => (
                <LigneVirement
                  key={v.beneficiaire + v.date}
                  nom={v.beneficiaire}
                  libelle={v.libelle}
                  montant={v.montant}
                  echec={v.statut === "rejete"}
                  detail={
                    v.statut === "rejete" ? (
                      <>
                        <CircleX aria-hidden />
                        Rejeté le {v.date.slice(0, 5)}
                      </>
                    ) : (
                      <>Envoyé le {v.date.slice(0, 5)}</>
                    )
                  }
                />
              ))}
            </ul>
          </div>
        ))}
      </section>

      <Sheet
        open={panneau !== null}
        onOpenChange={(o) => !o && setPanneau(null)}
      >
        <SheetContent side="right" className="max-w-130">
          <SheetTitle>
            {panneau === "a-venir" ? "Virements à venir" : "Bénéficiaires"}
          </SheetTitle>
          <SheetDescription>Compte pro</SheetDescription>
          <SheetBody>
            <ul className="flex flex-col">
              {panneau === "a-venir"
                ? VIREMENTS.aVenir.map((v) => (
                    <LigneVirement
                      key={v.beneficiaire}
                      nom={v.beneficiaire}
                      libelle={v.libelle}
                      montant={v.montant}
                      detail={
                        <>
                          <RefreshCw aria-hidden />
                          Le {v.date.slice(0, 5)}
                        </>
                      }
                    />
                  ))
                : VIREMENTS.beneficiaires.map((b) => (
                    <li
                      key={b.nom}
                      className="-mx-3 flex items-center gap-3 rounded-2xl px-3 py-3"
                    >
                      <Initiales nom={b.nom} />
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-label-md">{b.nom}</span>
                        <span className="text-body-xs text-muted-foreground tabular-nums">
                          {b.iban}
                        </span>
                      </span>
                    </li>
                  ))}
            </ul>
          </SheetBody>
        </SheetContent>
      </Sheet>
    </div>
  );
}

// Cartes (29/10, « inspire-toi des meilleures UI des SaaS ») : comme Mercury ou Qonto, les cartes se montrent en vraies
// cartes, grandes ; l'ordre reste celui de l'écran actuel (contrat, cartes, limite, paramètres).
const CARTES = [
  { numero: "2207", type: "Carte physique", sombre: true },
  { numero: "9930", type: "Carte virtuelle", sombre: false },
];

const PARAMETRES_CARTES = [
  { libelle: "Paiement en ligne", etat: "Activé" },
  { libelle: "Retraits aux distributeurs", etat: "Activés" },
  { libelle: "Paiement sans contact", etat: "Activé" },
  { libelle: "Paiements à l’étranger", etat: "Désactivés" },
];

/** Une carte bancaire dessinée au format carte (85,6 × 54 mm) : logo, puce, état, type, quatre derniers chiffres. */
function CarteBancaire({
  numero,
  type,
  sombre,
}: {
  numero: string;
  type: string;
  sombre: boolean;
}) {
  return (
    <a
      href="#"
      aria-label={`${type} •••• ${numero}, active`}
      className={cn(
        "group relative flex aspect-[1.586] flex-col justify-between overflow-hidden rounded-2xl p-5 outline-none transition-transform duration-fast hover:-translate-y-0.5 focus-visible:ring-[3px] focus-visible:ring-ring",
        sombre
          ? "bg-primary text-primary-foreground shadow-md"
          : "bg-gradient-to-br from-background to-muted text-foreground shadow-sm inset-ring inset-ring-border",
      )}
    >
      <span className="flex items-start justify-between">
        <Logo
          mascotte={false}
          size="small"
          alt=""
          className={cn(sombre && "text-primary-foreground")}
        />
        <span
          className={cn(
            "flex items-center gap-1.5 rounded-full px-2 py-0.5 text-label-sm",
            sombre ? "bg-primary-foreground/15" : "bg-background",
          )}
        >
          <span aria-hidden className="size-1.5 rounded-full bg-success" />
          Active
        </span>
      </span>
      <span
        aria-hidden
        className={cn(
          "h-7 w-9 rounded-md",
          sombre ? "bg-primary-foreground/25" : "bg-muted-hover",
        )}
      />
      <span className="flex items-end justify-between gap-3">
        <span className="flex flex-col gap-0.5">
          <span
            className={cn(
              "text-body-xs",
              sombre ? "text-primary-foreground/70" : "text-muted-foreground",
            )}
          >
            {type}
          </span>
          <span className="text-label-lg tracking-wide tabular-nums">
            •••• {numero}
          </span>
        </span>
        <PaymentIcon name="Mastercard" height={22} alt="" />
      </span>
    </a>
  );
}

function Cartes() {
  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="titre-contrat" className="flex flex-col gap-4">
        <div className="flex items-baseline gap-3">
          <h3 id="titre-contrat" className="text-label-lg">
            Contrat Standard
          </h3>
          <a href="#" className="text-body-sm underline underline-offset-2">
            Voir en détail
          </a>
        </div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          {CARTES.map((c) => (
            <CarteBancaire key={c.numero} {...c} />
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <h3 className="text-label-lg">Limite de dépenses des cartes</h3>
        <span className="flex items-baseline gap-1.5 tabular-nums">
          <span className="text-heading-sm">1 284,50 €</span>
          <span className="text-body-sm text-muted-foreground">
            sur 5 000,00 € ce mois-ci
          </span>
        </span>
        <Progression
          valeur={1284.5}
          total={5000}
          libelle="1 284,50 € dépensés sur 5 000,00 € ce mois-ci"
          className="bg-muted"
        />
        <span className="text-body-xs text-muted-foreground tabular-nums">
          3 715,50 € restants
        </span>
      </section>

      <section aria-labelledby="titre-parametres" className="flex flex-col">
        <h3 id="titre-parametres" className="pb-2 text-label-lg">
          Paramètres des cartes
        </h3>
        <ul className="flex flex-col divide-y divide-border border-y border-border">
          {PARAMETRES_CARTES.map((p) => (
            <li key={p.libelle}>
              <a
                href="#"
                className="flex items-center gap-4 py-3.5 outline-none transition-colors duration-fast hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
              >
                <span className="flex-1 text-body-md">{p.libelle}</span>
                <span className="text-body-sm text-muted-foreground">
                  {p.etat}
                </span>
                <ChevronRight
                  aria-hidden
                  className="icon-sm text-muted-foreground"
                />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Rib({ compte }: { compte: Compte }) {
  // Comme les coordonnées de Chime ou de Wise : libellé au-dessus, valeur en gras, « Copier » en texte à droite, des
  // filets pleine largeur ; l'ordre et les boutons du bas restent ceux de l'écran actuel.
  const lignes = [
    { libelle: "Titulaire du compte", valeur: "ROMAIN SAGUIN EI" },
    {
      libelle: "IBAN",
      valeur:
        compte.type === "pro"
          ? "FR76 1679 8000 0100 0012 3448 21"
          : "FR76 1820 6002 0465 0012 7781 932",
    },
    { libelle: "BIC", valeur: "SNNNFR22XXX" },
    {
      libelle: "Adresse",
      valeur: "12 rue des Lilas, 69003 Lyon, France",
      note: "C’est l’adresse renseignée à la création de ton compte. Pour la modifier, contacte le support.",
    },
  ];
  return (
    <section aria-label="RIB" className="flex flex-col gap-6">
      <dl className="flex flex-col divide-y divide-border border-y border-border">
        {lignes.map((l) => (
          <div key={l.libelle} className="flex items-center gap-6 py-4">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <dt className="text-body-sm text-muted-foreground">
                {l.libelle}
              </dt>
              <dd className="text-heading-sm tabular-nums">{l.valeur}</dd>
              {l.note && (
                <dd className="text-body-xs text-muted-foreground">{l.note}</dd>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              aria-label={`Copier ${l.libelle.toLowerCase()}`}
            >
              Copier
            </Button>
          </div>
        ))}
      </dl>
      <div className="flex justify-end gap-2">
        <Button
          variant="secondary"
          iconLeft={<Copy />}
          className="rounded-full"
        >
          Copier l’ensemble
        </Button>
        <Button iconLeft={<Download />} className="rounded-full">
          Télécharger le RIB
        </Button>
      </div>
    </section>
  );
}

/* ---------- Variantes d'après le brouillon « POC Abby v6 chaud » (retour du 28/10) ---------- */

// V1 retenue le 28/10 : titre « Comptes » et total en sous-titre, comptes en cartes (type en badge), « Ajouter un compte »
// en pointillés, onglets du compte, barre d'outils (filtres, « Catégoriser » à l'étoile de l'assistant, ajout), et nos
// lignes de transactions (préférées à son tableau). comptes=avant rejoue la version précédente le temps de valider.
/** Deuxième passe (29/10) : comptes=a|b|c ; comptes=actuel rejoue la V1 retenue avant, comptes=avant la version d'avant. */
function useVueComptes(): VarianteComptes2 | null {
  const valeur = useSearchParams().get("comptes");
  if (valeur === "actuel" || valeur === "avant") return null;
  // 29/10 : retour à la mise en page du brouillon (comptes=actuel, par défaut) ; s, a, b, c restent rejouables.
  return valeur === "s" || valeur === "a" || valeur === "b" || valeur === "c"
    ? valeur
    : null;
}

function useVarianteComptes() {
  return useSearchParams().get("comptes") !== "avant";
}

const TYPE_COMPTE: Record<Compte["type"], string> = {
  pro: "Compte pro",
  banque: "Banque connectée",
  manuel: "Saisie manuelle",
};

// Retour du 29/10 : on repart du brouillon (cartes de comptes, onglets Transactions, RIB, Virements, Cartes, filtres,
// nos lignes de transactions). Pour comprendre que RIB, virements et cartes sont au compte pro (choix B) : sur ces
// onglets, la carte du compte pro s'allume et les autres s'effacent (la ligne « Compte pro » au-dessus du contenu est
// retirée le 29/10).
const ONGLETS_PRO = [
  { id: "rib", libelle: "RIB" },
  { id: "virements", libelle: "Virements" },
  { id: "cartes", libelle: "Cartes" },
];

function ComptesBrouillon({
  comptes,
  courant,
  totalReel,
  onChoisir,
  onTransaction,
}: {
  comptes: Compte[];
  courant: string;
  totalReel: number;
  onChoisir: (id: string) => void;
  onTransaction: (id: string) => void;
}) {
  const { etat } = useEtat();
  const pro = comptes.find((c) => c.type === "pro")!;
  const proOuvert = etat.compte === "ouvert" || etat.compte === "suspendu";
  const [onglet, setOnglet] = useParametre("onglet");
  const ongletsPro = proOuvert ? ONGLETS_PRO : [];
  const actif = ongletsPro.find((o) => o.id === onglet)?.id ?? "transactions";
  const surPro = actif !== "transactions";
  const [ajout, setAjout] = useState(false);
  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-8 pt-6 pb-14">
        <h1 className="text-heading-md">Comptes</h1>

        <CartesBrouillon
          comptes={comptes}
          courant={surPro ? pro.id : courant}
          totalReel={totalReel}
          onChoisir={(id) => {
            if (surPro) setOnglet(null);
            onChoisir(id);
          }}
          attenuer={surPro}
        />

        {!proOuvert && <BandeauComptePro />}

        <div
          role="tablist"
          aria-label="Sections"
          className="flex items-end gap-1 border-b border-border"
        >
          <Onglet
            actif={actif === "transactions"}
            onClick={() => setOnglet(null)}
          >
            Transactions
          </Onglet>
          {ongletsPro.map((o) => (
            <Onglet
              key={o.id}
              actif={actif === o.id}
              onClick={() => setOnglet(o.id)}
              aria-label={`${o.libelle}, compte pro`}
            >
              {o.libelle}
            </Onglet>
          ))}
        </div>

        {actif === "transactions" && (
          <ListeTransactions
            compteId={courant}
            onTransaction={onTransaction}
            transactionOuverte={null}
            onAjouter={courant === "manuel" ? () => setAjout(true) : undefined}
            barre
          />
        )}
        {actif === "virements" && <Virements />}
        {actif === "cartes" && <Cartes />}
        {actif === "rib" && <Rib compte={pro} />}
        <AjoutTransaction open={ajout} onOpenChange={setAjout} />
      </div>
    </div>
  );
}

/** Un onglet souligné, comme Onglets (mise-en-page-ui). */
function Onglet({
  actif,
  children,
  ...props
}: { actif: boolean; children: ReactNode } & React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={actif}
      className={cn(
        "-mb-px border-b-2 px-3 pt-1 pb-2.5 text-label-md outline-none transition-colors duration-fast focus-visible:ring-[3px] focus-visible:ring-ring",
        actif
          ? "border-foreground text-foreground"
          : "border-transparent text-muted-foreground hover:text-foreground",
      )}
      {...props}
    >
      {children}
    </button>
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
            : "—",
      // Détails courts, comme le brouillon : l'IBAN du compte pro, la banque et Bridge, la nature de la saisie.
      detail:
        c.type === "pro"
          ? "FR76 •••• 4821"
          : c.type === "banque"
            ? `${c.nom} via Bridge`
            : "Espèces, chèques…",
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

/** Cartes du brouillon, type en badge, solde, détail ; la carte d'ajout en pointillés. */
function CartesBrouillon({
  comptes,
  courant,
  totalReel,
  onChoisir,
  attenuer = false,
}: {
  comptes: Compte[];
  courant: string;
  totalReel: number;
  onChoisir: (id: string) => void;
  /** Sur RIB, Virements, Cartes : la carte du compte pro reste, les autres s'effacent. */
  attenuer?: boolean;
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
                  "flex h-full w-full flex-col items-start gap-3 rounded-2xl p-4 text-left outline-none transition-[background-color,opacity] duration-fast focus-visible:ring-[3px] focus-visible:ring-ring",
                  choisi
                    ? "bg-background inset-ring-2 inset-ring-foreground"
                    : "bg-muted hover:bg-muted-hover",
                  attenuer && !choisi && "opacity-40",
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

/* ---------- Comptes, deuxième passe (retour du 29/10) ---------- */

// Trois attentes : voir les transactions de tous les comptes et filtrer par compte ; comprendre que RIB, virements et
// cartes sont les outils du compte pro ; des actions plus présentes. Paramètre comptes= (temporaire) :
// a (défaut) : le compte pro en tête, en grande carte avec ses trois actions ; les autres comptes en dessous, plus
//   petits ; puis toutes les transactions, filtrables par compte.
// b : comme Wise, le solde total en grand, puis les actions du compte pro en boutons ronds titrés « Compte pro » ; les
//   comptes en cartes qui servent aussi de filtre (plusieurs à la fois).
// c : deux colonnes, les transactions à gauche, le compte pro et les autres comptes dans une colonne à droite.
// RIB, virements et cartes s'ouvrent dans le panneau à droite (Sheet), comme la facture de la Boîte.
// s (défaut depuis « c'est trop complexe », 29/10) : trois lignes seulement. Le titre avec, à droite, les trois outils
//   du compte pro groupés sous son nom ; une rangée de comptes (nom et solde) qui sert de filtre ; la liste.
type VarianteComptes2 = "s" | "a" | "b" | "c";

const PANNEAUX_PRO = {
  virements: "Virements",
  cartes: "Cartes",
  rib: "RIB",
} as const;
type PanneauPro = keyof typeof PANNEAUX_PRO;

function useFiltreComptes() {
  const [valeur, setValeur] = useParametre("voir");
  const choisis = valeur ? valeur.split(",") : [];
  const basculer = (id: string) => {
    const suivant = choisis.includes(id)
      ? choisis.filter((c) => c !== id)
      : [...choisis, id];
    setValeur(suivant.length ? suivant.join(",") : null);
  };
  return { choisis, basculer, tous: () => setValeur(null) };
}

function ComptesVue({
  variante,
  onTransaction,
}: {
  variante: VarianteComptes2;
  onTransaction: (id: string) => void;
}) {
  const { etat } = useEtat();
  const comptes = useComptes();
  const pro = comptes.find((c) => c.type === "pro")!;
  const autres = comptes.filter((c) => c.type !== "pro");
  const filtre = useFiltreComptes();
  const [panneau, setPanneau] = useParametre("panneau");
  const [ajout, setAjout] = useState(false);
  const proOuvert = etat.compte === "ouvert" || etat.compte === "suspendu";
  const totalReel = comptes.reduce(
    (somme, c) =>
      somme + (c.type !== "manuel" && c.solde !== null ? c.solde : 0),
    0,
  );
  const ouvrir = (id: PanneauPro) => setPanneau(id);
  // L'ajout vit sur la carte de la saisie manuelle ; il ne revient dans la barre que si on ne regarde qu'elle.
  const manuelVisible =
    filtre.choisis.length === 1 && filtre.choisis[0] === "manuel";

  const liste = (
    <ListeTransactions
      compteId={TOUS}
      comptes={filtre.choisis}
      onTransaction={onTransaction}
      transactionOuverte={null}
      barre
      onAjouter={manuelVisible ? () => setAjout(true) : undefined}
      filtreComptes={
        variante === "b" || variante === "s" ? undefined : (
          <PastillesFiltreComptes comptes={comptes} filtre={filtre} />
        )
      }
    />
  );

  const panneauPro = (
    <Sheet
      open={panneau !== null && panneau in PANNEAUX_PRO}
      onOpenChange={(o) => !o && setPanneau(null)}
    >
      <SheetContent side="right" className="max-w-150">
        <SheetTitle>
          {panneau && panneau in PANNEAUX_PRO
            ? PANNEAUX_PRO[panneau as PanneauPro]
            : ""}
        </SheetTitle>
        <SheetDescription>Compte pro</SheetDescription>
        <SheetBody className="flex flex-col gap-4">
          {panneau === "virements" && (
            <>
              <Button iconLeft={<ArrowUpRight />} className="self-start">
                Nouveau virement
              </Button>
              <Virements />
            </>
          )}
          {panneau === "cartes" && <Cartes />}
          {panneau === "rib" && <Rib compte={pro} />}
        </SheetBody>
      </SheetContent>
    </Sheet>
  );

  const actionsPro = (taille: "carte" | "rond" | "colonne" | "barre") => (
    <ActionsComptePro taille={taille} ouvert={proOuvert} onOuvrir={ouvrir} />
  );

  if (variante === "s")
    return (
      <div className="h-full overflow-y-auto">
        <div className="mx-auto flex max-w-5xl flex-col gap-6 px-8 pt-6 pb-14">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-heading-md">Comptes</h1>
            {proOuvert && (
              <div className="flex items-center gap-3">
                <span className="text-label-sm text-muted-foreground">
                  Compte pro
                </span>
                {actionsPro("barre")}
              </div>
            )}
          </header>
          {!proOuvert && <BandeauComptePro />}
          <RangeeComptes comptes={comptes} filtre={filtre} />
          {liste}
        </div>
        {panneauPro}
        <AjoutTransaction open={ajout} onOpenChange={setAjout} />
      </div>
    );

  if (variante === "c")
    return (
      <div className="h-full overflow-y-auto">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-8 pt-6 pb-14">
          <h1 className="text-heading-md">Comptes</h1>
          <div className="grid grid-cols-[minmax(0,1fr)_20rem] items-start gap-8">
            <section aria-label="Transactions" className="flex flex-col gap-4">
              <h2 className="text-heading-sm">Transactions</h2>
              {liste}
            </section>
            <aside className="sticky top-6 flex flex-col gap-3">
              <CarteComptePro compte={pro} compacte>
                {actionsPro("colonne")}
              </CarteComptePro>
              {autres.map((c) => (
                <CarteAutreCompte
                  key={c.id}
                  compte={c}
                  onAjouter={() => setAjout(true)}
                />
              ))}
              <BoutonAjouterCompte />
            </aside>
          </div>
        </div>
        {panneauPro}
        <AjoutTransaction open={ajout} onOpenChange={setAjout} />
      </div>
    );

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-8 pt-6 pb-14">
        {variante === "b" ? (
          <header className="flex flex-col gap-5">
            <div className="flex flex-col gap-1">
              <h1 className="text-body-sm text-muted-foreground">
                Solde total, comptes réels
              </h1>
              <p className="text-heading-lg tabular-nums">
                {montantTexte(totalReel, false)}
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-label-sm text-muted-foreground">
                Compte pro
              </span>
              {actionsPro("rond")}
            </div>
          </header>
        ) : (
          <h1 className="text-heading-md">Comptes</h1>
        )}

        {variante === "b" ? (
          <CartesFiltreComptes
            comptes={comptes}
            filtre={filtre}
            onAjouter={() => setAjout(true)}
          />
        ) : (
          <>
            <CarteComptePro compte={pro}>{actionsPro("carte")}</CarteComptePro>
            <div className="grid grid-cols-3 gap-3">
              {autres.map((c) => (
                <CarteAutreCompte
                  key={c.id}
                  compte={c}
                  onAjouter={() => setAjout(true)}
                />
              ))}
              <BoutonAjouterCompte />
            </div>
          </>
        )}

        {pro.type === "pro" && !proOuvert && <BandeauComptePro />}

        <section aria-label="Transactions" className="flex flex-col gap-4">
          <h2 className="text-heading-sm">Transactions</h2>
          {liste}
        </section>
      </div>
      {panneauPro}
      <AjoutTransaction open={ajout} onOpenChange={setAjout} />
    </div>
  );
}

/** Le compte pro, mis à part : c'est le seul qui porte RIB, virements et cartes. */
function CarteComptePro({
  compte,
  compacte = false,
  children,
}: {
  compte: Compte;
  compacte?: boolean;
  children: ReactNode;
}) {
  const { etat } = useEtat();
  return (
    <section
      aria-label="Compte pro"
      className={cn(
        "flex gap-5 rounded-3xl bg-muted",
        compacte ? "flex-col p-5" : "items-end justify-between p-6",
      )}
    >
      <div className="flex flex-col gap-1">
        <span className="flex items-center gap-2 text-label-md">
          <Landmark aria-hidden className="icon-sm" />
          Compte pro
        </span>
        {compte.solde !== null ? (
          <p
            className={cn(
              "tabular-nums",
              compacte ? "text-heading-md" : "text-heading-lg",
            )}
          >
            {montantTexte(compte.solde, false)}
          </p>
        ) : (
          <p className="text-heading-sm text-muted-foreground">
            {etatComptePro(etat.compte) ?? "Pas encore ouvert"}
          </p>
        )}
        <span className="text-body-xs text-muted-foreground">
          FR76 •••• 4821
        </span>
      </div>
      {children}
    </section>
  );
}

/** Les trois outils du compte pro, toujours ensemble et toujours visibles. */
function ActionsComptePro({
  taille,
  ouvert,
  onOuvrir,
}: {
  taille: "carte" | "rond" | "colonne" | "barre";
  ouvert: boolean;
  onOuvrir: (id: PanneauPro) => void;
}) {
  const actions = [
    {
      id: "virements" as const,
      libelle: "Faire un virement",
      court: "Virement",
      icone: <ArrowUpRight />,
    },
    { id: "rib" as const, libelle: "RIB", court: "RIB", icone: <Landmark /> },
    {
      id: "cartes" as const,
      libelle: "Cartes",
      court: "Cartes",
      icone: <CreditCard />,
    },
  ];
  if (taille === "rond")
    return (
      <div className="flex gap-6">
        {actions.map((a, i) => (
          <div key={a.id} className="flex flex-col items-center gap-1.5">
            <IconButton
              variant={i === 0 ? "primary" : "secondary"}
              size="lg"
              aria-label={a.libelle}
              icon={a.icone}
              className="size-14 rounded-full"
              disabled={!ouvert}
              onClick={() => onOuvrir(a.id)}
            />
            <span className="text-label-sm">{a.court}</span>
          </div>
        ))}
      </div>
    );
  return (
    <div
      className={cn(
        "flex gap-2",
        taille === "colonne" ? "flex-col [&>*]:w-full" : "flex-wrap",
      )}
    >
      {actions.map((a, i) => (
        <Button
          key={a.id}
          variant={i === 0 ? "primary" : "secondary"}
          size={taille === "barre" ? "md" : "lg"}
          iconLeft={a.icone}
          className={cn(
            taille !== "colonne" && "rounded-full",
            i > 0 && taille !== "barre" && "bg-background",
          )}
          disabled={!ouvert}
          onClick={() => onOuvrir(a.id)}
        >
          {a.libelle}
        </Button>
      ))}
    </div>
  );
}

/** Banque connectée ou saisie manuelle : plus petit que le compte pro, sans ses outils. */
function CarteAutreCompte({
  compte: c,
  onAjouter,
}: {
  compte: Compte;
  onAjouter: () => void;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl p-4 inset-ring inset-ring-border">
      <span className="flex items-center gap-2 text-label-md">
        {c.type === "banque" ? (
          <Building2 aria-hidden className="icon-sm" />
        ) : (
          <PenLine aria-hidden className="icon-sm" />
        )}
        <span className="truncate">{c.nom}</span>
      </span>
      {c.solde !== null ? (
        <span className="text-heading-sm tabular-nums">
          {montantTexte(c.solde, false)}
        </span>
      ) : (
        <span className="text-body-sm text-muted-foreground">
          Pas de solde, tu saisis tes mouvements
        </span>
      )}
      {c.type === "manuel" ? (
        <Button
          size="sm"
          variant="secondary"
          iconLeft={<Plus />}
          className="self-start rounded-full"
          onClick={onAjouter}
        >
          Ajouter une transaction
        </Button>
      ) : (
        <span className="text-body-xs text-muted-foreground">
          Synchronisé il y a 2 h
        </span>
      )}
    </div>
  );
}

function BoutonAjouterCompte() {
  return (
    <button
      type="button"
      className="flex min-h-24 flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-border text-label-md text-muted-foreground outline-none transition-colors duration-fast hover:bg-card-hover hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
    >
      <Plus aria-hidden className="icon-md" />
      Ajouter un compte
    </button>
  );
}

/** Variante s : une rangée de comptes, nom et solde, qui sert de filtre (plusieurs à la fois) ; « Tous » en tête,
 * « + » au bout pour ajouter un compte. Le choisi est en marine plein, comme les filtres. */
function RangeeComptes({
  comptes,
  filtre,
}: {
  comptes: Compte[];
  filtre: ReturnType<typeof useFiltreComptes>;
}) {
  const totalReel = comptes.reduce(
    (somme, c) =>
      somme + (c.type !== "manuel" && c.solde !== null ? c.solde : 0),
    0,
  );
  const pastille = (
    id: string | null,
    nom: string,
    solde: string,
    choisi: boolean,
    onClick: () => void,
  ) => (
    <button
      key={id ?? "tous"}
      type="button"
      aria-pressed={choisi}
      onClick={onClick}
      className={cn(
        "flex flex-col items-start rounded-2xl px-4 py-2.5 text-left outline-none transition-colors duration-fast focus-visible:ring-[3px] focus-visible:ring-ring",
        choisi
          ? "bg-primary text-primary-foreground"
          : "bg-muted hover:bg-muted-hover",
      )}
    >
      <span className="text-label-sm">{nom}</span>
      <span
        className={cn(
          "text-body-sm tabular-nums",
          choisi ? "text-primary-foreground" : "text-muted-foreground",
        )}
      >
        {solde}
      </span>
    </button>
  );
  return (
    <div
      role="group"
      aria-label="Comptes affichés"
      className="flex flex-wrap gap-2"
    >
      {pastille(
        null,
        "Tous les comptes",
        montantTexte(totalReel, false),
        filtre.choisis.length === 0,
        filtre.tous,
      )}
      {comptes.map((c) =>
        pastille(
          c.id,
          c.nom,
          c.solde !== null ? montantTexte(c.solde, false) : "Pas de solde",
          filtre.choisis.includes(c.id),
          () => filtre.basculer(c.id),
        ),
      )}
      <IconButton
        variant="ghost"
        size="lg"
        aria-label="Ajouter un compte"
        icon={<Plus />}
        className="self-center rounded-full"
      />
    </div>
  );
}

/** Filtre par compte en pastilles, plusieurs à la fois ; aucune choisie : tous les comptes. */
function PastillesFiltreComptes({
  comptes,
  filtre,
}: {
  comptes: Compte[];
  filtre: ReturnType<typeof useFiltreComptes>;
}) {
  return (
    <div
      role="group"
      aria-label="Comptes affichés"
      className="flex flex-wrap gap-1.5"
    >
      <Button
        size="sm"
        variant={filtre.choisis.length === 0 ? "primary" : "outline"}
        aria-pressed={filtre.choisis.length === 0}
        className="rounded-full"
        onClick={filtre.tous}
      >
        Tous les comptes
      </Button>
      {comptes.map((c) => {
        const choisi = filtre.choisis.includes(c.id);
        return (
          <Button
            key={c.id}
            size="sm"
            variant={choisi ? "primary" : "outline"}
            aria-pressed={choisi}
            iconLeft={choisi ? <Check /> : undefined}
            className="rounded-full"
            onClick={() => filtre.basculer(c.id)}
          >
            {c.nom}
          </Button>
        );
      })}
    </div>
  );
}

/** Variante b : les comptes en cartes, qui servent de filtre (plusieurs à la fois). */
function CartesFiltreComptes({
  comptes,
  filtre,
  onAjouter,
}: {
  comptes: Compte[];
  filtre: ReturnType<typeof useFiltreComptes>;
  onAjouter: () => void;
}) {
  return (
    <div className="grid grid-cols-4 gap-3">
      {comptes.map((c) => {
        const choisi = filtre.choisis.includes(c.id);
        return (
          <div
            key={c.id}
            className={cn(
              "relative flex flex-col gap-2 rounded-2xl p-4 transition-colors duration-fast",
              choisi
                ? "bg-background inset-ring-2 inset-ring-foreground"
                : "bg-muted hover:bg-muted-hover",
            )}
          >
            <button
              type="button"
              aria-pressed={choisi}
              onClick={() => filtre.basculer(c.id)}
              className="flex items-center justify-between gap-2 text-left text-label-md outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-[3px] focus-visible:after:ring-ring"
            >
              <span className="truncate">{c.nom}</span>
              <span
                aria-hidden
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full [&_svg]:icon-xs",
                  choisi
                    ? "bg-primary text-primary-foreground"
                    : "inset-ring inset-ring-border",
                )}
              >
                {choisi && <Check />}
              </span>
            </button>
            {c.solde !== null ? (
              <span className="text-heading-sm tabular-nums">
                {montantTexte(c.solde, false)}
              </span>
            ) : (
              <span className="text-body-sm text-muted-foreground">
                Pas de solde
              </span>
            )}
            {c.type === "manuel" && (
              <Button
                size="sm"
                variant="secondary"
                iconLeft={<Plus />}
                className="relative z-10 self-start rounded-full bg-background"
                onClick={onAjouter}
              >
                Ajouter
              </Button>
            )}
          </div>
        );
      })}
      <BoutonAjouterCompte />
    </div>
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
