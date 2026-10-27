"use client";

import { Sparkles } from "lucide-react";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import {
  premiersPas,
  tacheComptePro,
  tachesPreparees,
  type PersonaId,
  type Pilier,
  type Tache,
} from "../_lib/donnees";
import { useEtat, type Etat } from "../_lib/etat";
import { RACINE, useLien } from "../_lib/lien";
import { EnTetePremiersPas, ListeTaches, Tuile } from "./tuiles";

// Tuile À faire : le résumé de la boîte de réception (D14, renommée D3 du sujet boite-documents-comptes), avec ce qu'Abby a préparé. Au premier jour, la place des premiers pas
// suit la piste choisie dans le dock (Q12) : a dans la liste, b tuile à part, c groupe épinglé en tête.

export function tachesDuJour(etat: Etat): {
  premiers: Tache[];
  autres: Tache[];
} {
  const kyc = tacheComptePro(etat.compte);
  const extra = kyc ? [kyc] : [];
  if (etat.maturite === "premier-jour")
    return { premiers: premiersPas(etat.persona), autres: extra };
  return { premiers: [], autres: [...tachesPreparees(etat.persona), ...extra] };
}

/** Ce qu'Abby préparera ensuite : montre l'inversion de la charge dès le premier jour (moment d'activation à venir). */
function prochaine(persona: PersonaId) {
  if (persona === "rien" || persona === "creation") return null;
  if (persona === "societe")
    return {
      titre: "Votre déclaration de TVA",
      detail: "Abby la préparera pour vous avant le 24 nov.",
    };
  return {
    titre: "Votre déclaration de chiffre d’affaires",
    detail: "Abby la préparera pour vous avant le 31 janv.",
  };
}

function LigneAVenir({ persona }: { persona: PersonaId }) {
  const p = prochaine(persona);
  if (!p) return null;
  return (
    <Item variant="outline" className="gap-3 bg-transparent p-3">
      <ItemMedia>
        <Sparkles aria-hidden className="icon-md text-muted-foreground" />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>{p.titre}</ItemTitle>
        <ItemDescription>{p.detail}</ItemDescription>
      </ItemContent>
    </Item>
  );
}

const filtrer = (taches: Tache[], pilier?: Pilier) =>
  pilier ? taches.filter((t) => t.pilier === pilier) : taches;

export function TuileAFaire({
  pilier,
  className,
}: {
  pilier?: Pilier;
  className?: string;
}) {
  const { etat } = useEtat();
  const { premiers, autres } = tachesDuJour(etat);
  const versBoite = useLien()(`${RACINE}/boite`);
  const premierJour = etat.maturite === "premier-jour";
  const p = filtrer(premiers, pilier);
  const a = filtrer(autres, pilier);
  const aVenir = premierJour && (!pilier || pilier === "documents") && (
    <LigneAVenir persona={etat.persona} />
  );
  const titre = "À faire";

  // Piste b : les premiers pas ont leur propre tuile (TuilePremiersPas), À faire garde le reste.
  if (premierJour && etat.piste === "b") {
    if (a.length === 0 && !aVenir) return null;
    return (
      <Tuile
        titre={titre}
        lien={pilier ? undefined : "Tout voir"}
        href={versBoite}
        className={className}
      >
        {a.length > 0 && <ListeTaches taches={a} />}
        {aVenir}
      </Tuile>
    );
  }

  // Piste c : groupe épinglé « Premiers pas » en tête, avec sa progression, puis le reste.
  if (premierJour && etat.piste === "c" && p.length > 0) {
    return (
      <Tuile
        titre={titre}
        lien={pilier ? undefined : "Tout voir"}
        href={versBoite}
        className={className}
      >
        <section
          aria-label="Premiers pas"
          className="flex flex-col gap-1 rounded-2xl"
        >
          <h3 className="px-1 pt-1 text-label-sm text-muted-foreground">
            Premiers pas
          </h3>
          <EnTetePremiersPas taches={p} />
          <ListeTaches taches={p} />
        </section>
        {(a.length > 0 || aVenir) && (
          <section aria-label="Ensuite" className="mt-3 flex flex-col gap-1">
            <h3 className="px-1 text-label-sm text-muted-foreground">
              Ensuite
            </h3>
            {a.length > 0 && <ListeTaches taches={a} />}
            {aVenir}
          </section>
        )}
      </Tuile>
    );
  }

  // Piste a (et utilisateur actif) : une seule liste.
  const toutes = [...p, ...a];
  // Par piliers (V3) : un pilier sans tâche n'affiche pas de tuile vide.
  if (pilier && toutes.length === 0 && !aVenir) return null;
  return (
    <Tuile
      titre={titre}
      lien={pilier ? undefined : "Tout voir"}
      href={versBoite}
      className={className}
    >
      <ListeTaches
        taches={toutes}
        vide={pilier ? "Rien à faire ici." : undefined}
      />
      {aVenir}
    </Tuile>
  );
}

/** Piste b : tuile « Premiers pas » à part, au premier jour seulement. Disparaît quand tout est fait. */
export function TuilePremiersPas({
  pilier,
  className,
}: {
  pilier?: Pilier;
  className?: string;
}) {
  const { etat, faites } = useEtat();
  if (etat.maturite !== "premier-jour" || etat.piste !== "b") return null;
  const p = filtrer(premiersPas(etat.persona), pilier);
  if (p.length === 0 || p.every((t) => faites.has(t.id))) return null;
  return (
    <Tuile
      titre="Premiers pas"
      description="Pour bien démarrer avec Abby"
      className={className}
    >
      <EnTetePremiersPas taches={p} />
      <ListeTaches taches={p} />
    </Tuile>
  );
}
