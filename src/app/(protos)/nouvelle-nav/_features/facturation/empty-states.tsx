"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Picto, type PictoName } from "@/components/ui/picto";

export type SalesTab = "factures" | "devis";

/**
 * Pages vides de Facturation (Linear D-2422, Figma Onboarding Facturation) : un titre en deux temps, une phrase,
 * un bouton qui ouvre la création du document. Aucune mention du mode test : il n'apparaît qu'au premier choix.
 * Textes repris du Figma, passés au tutoiement du proto.
 */
const CONTENT: Record<SalesTab, { title: [string, string]; description: string; cta: string; picto: PictoName }> = {
  factures: {
    title: ["Facture facilement", "en toute conformité"],
    description: "Créez et envoyez vos factures en quelques clics, et soyez payé dans les temps.",
    cta: "Créer ma première facture",
    picto: "mail",
  },
  devis: {
    title: ["Préparez et envoyez", "vos devis facilement"],
    description: "Votre client signe en ligne, et le devis devient une facture en un clic.",
    cta: "Créer mon premier devis",
    picto: "message",
  },
};

export function SalesEmptyState({ tab, onCreate }: { tab: SalesTab; onCreate: () => void }) {
  const c = CONTENT[tab];
  return (
    <section className="flex flex-col items-center gap-6 px-4 py-16 text-center">
      <Picto name={c.picto} color="cyan" size="md" />
      <div className="flex max-w-lg flex-col gap-3">
        <h3 className="text-heading-lg text-foreground">
          {c.title[0]}
          <br />
          <span className="text-primary">{c.title[1]}</span>
        </h3>
        <p className="text-body-md text-muted-foreground">{c.description}</p>
      </div>
      <Button iconLeft={<Plus />} onClick={onCreate}>
        {c.cta}
      </Button>
    </section>
  );
}
