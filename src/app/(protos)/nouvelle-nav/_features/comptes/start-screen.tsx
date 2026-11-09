"use client";

import { PageHeader } from "@/components/ui/page-header";
import { Picto } from "@/components/ui/picto";
import { ProtoTopBar } from "../../_layout/top-bar";
import { AccountChoices } from "./add-account";

/** Point de départ : tant qu'aucune transaction et aucun compte connecté. */
export function StartScreen() {
  return (
    <>
      <ProtoTopBar title="Comptes" />
      <div className="flex flex-1 items-center justify-center px-8 py-12">
        <div className="flex w-full max-w-xl flex-col items-center gap-8">
          <Picto name="chart" color="rose" size="lg" />
          <PageHeader
            align="center"
            title="Votre compta part de vos transactions"
            subtitle="Choisissez comment elles arrivent dans Abby. Vous pourrez en ajouter d’autres plus tard."
          />
          <div className="w-full">
            <AccountChoices />
          </div>
        </div>
      </div>
    </>
  );
}
