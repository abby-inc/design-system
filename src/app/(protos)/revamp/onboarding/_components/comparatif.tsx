"use client";

import { Fragment } from "react";
import { CircleCheck, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item";
import { ModalStack, ModalStackBody, ModalStackContent } from "@/components/ui/modal-stack";
import { PlanCard } from "@/components/ui/plan-card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { COMPARATIF, FORMULES, type FormuleId } from "../_lib/formules";
import { useMobile, useTailleBouton } from "../_lib/proto";

// Specs 6.2 · Comparer les formules, par-dessus l'écran des formules (Figma 277:39982 et 295:45754).
// Ordinateur : grande Dialog, les trois formules en tête puis le tableau. Mobile : Modal Stack, tableau compact
// (titres seuls, une colonne par formule, comme le Figma mobile). Le DS n'a pas de Table : lignes en Item (audit DS).

const MENTION = "Formules de création d’entreprise, paiement unique. L’abonnement Abby correspondant est inclus 6 mois, puis reconduit au tarif indiqué, sans engagement.";

// Le DS n'a pas de Table : chaque coche dit au lecteur d'écran pour quelle formule elle vaut (« Start : inclus »).
function Coche({ inclus, formule }: { inclus: boolean; formule: string }) {
  return (
    <span className="flex w-full justify-center">
      {inclus ? <CircleCheck aria-hidden className="icon-lg" /> : <Minus aria-hidden className="icon-lg text-muted-foreground" />}
      <span className="sr-only">
        {formule} : {inclus ? "inclus" : "non inclus"}
      </span>
    </span>
  );
}

type ComparatifProps = { open: boolean; onOpenChange: (open: boolean) => void; onChoisir: (id: FormuleId) => void };

export function Comparatif({ open, onOpenChange, onChoisir }: ComparatifProps) {
  const mobile = useMobile();
  const taille = useTailleBouton();

  const tableau = (
    <div className="flex flex-col gap-6">
      {COMPARATIF.map(({ section, lignes }) => (
        <section key={section} className="flex flex-col gap-1">
          <h3 className="text-label-sm text-muted-foreground uppercase">{section}</h3>
          <ItemGroup asChild className="gap-0">
            <ul>
              {lignes.map((ligne, i) => (
                <Fragment key={ligne.titre}>
                  {i > 0 && <Separator spacing="none" />}
                  <Item asChild className="items-center px-0">
                    <li>
                      <ItemContent>
                        <ItemTitle>{ligne.titre}</ItemTitle>
                        {!mobile && <ItemDescription>{ligne.detail}</ItemDescription>}
                      </ItemContent>
                      <ItemActions className={cn("grid shrink-0 grid-cols-3", mobile ? "w-40" : "w-180")}>
                        {ligne.inclus.map((inclus, j) => (
                          <Coche key={j} inclus={inclus} formule={FORMULES[j].nomCourt} />
                        ))}
                      </ItemActions>
                    </li>
                  </Item>
                </Fragment>
              ))}
            </ul>
          </ItemGroup>
        </section>
      ))}
      <p className="text-center text-body-xs text-muted-foreground">{MENTION}</p>
    </div>
  );

  if (mobile) {
    return (
      <ModalStack open={open} onOpenChange={onOpenChange}>
        <ModalStackContent title="Comparer les formules">
          <ModalStackBody>
            {/* En-tête du tableau : nom et prix de chaque formule, alignés sur les colonnes. */}
            <div className="flex justify-end">
              <div className="grid w-40 grid-cols-3 text-center">
                {FORMULES.map((f) => (
                  <span key={f.id} className={cn("flex flex-col text-label-sm", f.enAvant ? "text-highlight-text" : "text-muted-foreground")}>
                    {f.nomCourt}
                    <span className="text-foreground">{f.prix}</span>
                  </span>
                ))}
              </div>
            </div>
            {tableau}
            {/* Specs 6.2 : chaque formule garde son prix mensuel et son « Choisir ». */}
            <div className="flex flex-col gap-3">
              {FORMULES.map((f) => (
                <Button
                  key={f.id}
                  size={taille}
                  variant={f.enAvant ? "primary" : "outline"}
                  onClick={() => onChoisir(f.id)}
                >
                  Choisir {f.nomCourt} · {f.prix} puis {f.mensuel}
                </Button>
              ))}
            </div>
          </ModalStackBody>
        </ModalStackContent>
      </ModalStack>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* Plus large que la Dialog par défaut (440 px) : le DS n'a pas de dialogue plein écran (audit DS). */}
      <DialogContent className="max-w-300">
        <DialogTitle className="text-heading-lg">Comparer les formules</DialogTitle>
        <div className="flex flex-col gap-8 pt-4">
          <div className="flex justify-end">
            <div className="grid w-180 grid-cols-3 gap-4">
              {FORMULES.map((f) => (
                <PlanCard
                  key={f.id}
                  tone={f.enAvant ? "highlight" : "neutral"}
                  name={f.nom}
                  price={f.prix}
                  mention={`puis ${f.mensuel}`}
                  // Pas de badge ici : à cette largeur il passe sous le nom et décale le prix de Pro sous les autres.
                  // Le fond rose (highlight) signale déjà la formule la plus choisie.
                  features={[]}
                  action={
                    <Button variant={f.enAvant ? "primary" : "outline"} onClick={() => onChoisir(f.id)}>
                      Choisir
                    </Button>
                  }
                />
              ))}
            </div>
          </div>
          {tableau}
        </div>
      </DialogContent>
    </Dialog>
  );
}
