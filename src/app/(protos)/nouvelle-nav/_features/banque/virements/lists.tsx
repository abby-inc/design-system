"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyActions, EmptyContent, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import type { Beneficiary, Wire } from "../../../_data/types";
import { ProtoTable, ProtoTd, ProtoTh, ProtoTr } from "../../../_ui/table";
import { dateFr, eurosCents, formatIban } from "../format";
import { BeneficiaryAvatar, KindBadge, StatusBadge, WireLabel } from "./shared";

const Amount = ({ value }: { value: number }) => <span className="whitespace-nowrap tabular-nums">{eurosCents(value)}</span>;

// --- Historique ------------------------------------------------------------------------------------

export function HistoryTable({ wires, onSelect }: { wires: Wire[]; onSelect: (id: string) => void }) {
  return (
    <ProtoTable>
      <thead>
        <tr>
          <ProtoTh>Bénéficiaire</ProtoTh>
          <ProtoTh>Libellé</ProtoTh>
          <ProtoTh className="w-36">Statut</ProtoTh>
          <ProtoTh className="w-40">Date d’exécution</ProtoTh>
          <ProtoTh align="right" className="w-40">
            Montant
          </ProtoTh>
        </tr>
      </thead>
      <tbody>
        {wires.map((w) => (
          <ProtoTr key={w.id} interactive onClick={() => onSelect(w.id)}>
            <ProtoTd className="text-label-md">{w.beneficiary.name}</ProtoTd>
            <ProtoTd>
              <WireLabel label={w.label} />
            </ProtoTd>
            <ProtoTd>
              <StatusBadge status={w.status} />
            </ProtoTd>
            <ProtoTd className="tabular-nums">{dateFr(w.executionDate)}</ProtoTd>
            <ProtoTd align="right" className="text-label-md">
              <Amount value={w.amount} />
            </ProtoTd>
          </ProtoTr>
        ))}
      </tbody>
    </ProtoTable>
  );
}

export function HistoryEmpty({ onNewWire }: { onNewWire: () => void }) {
  return (
    <Empty variant="outline">
      <EmptyMedia>
        <div aria-hidden className="flex w-64 flex-col gap-1 rounded-2xl bg-background p-4 text-left shadow-sm inset-ring inset-ring-border">
          <span className="text-label-sm text-muted-foreground">Virement</span>
          <span className="text-body-sm text-muted-foreground">Vous avez envoyé</span>
          <span className="text-heading-md text-foreground">1 250,00 €</span>
          <span className="text-label-md text-foreground">Marie Dupont</span>
          <span className="text-body-sm text-muted-foreground">FR76 •••• 1842</span>
        </div>
      </EmptyMedia>
      <EmptyContent>
        <EmptyTitle as="h2">Faites votre premier virement</EmptyTitle>
        <EmptyDescription>
          Payez un fournisseur, réglez une facture ou transférez de l’argent vers un autre compte, directement depuis votre compte pro.
        </EmptyDescription>
      </EmptyContent>
      <EmptyActions>
        <Button onClick={onNewWire}>Effectuer un virement</Button>
      </EmptyActions>
    </Empty>
  );
}

// --- À venir ---------------------------------------------------------------------------------------

export function UpcomingTable({ wires, onSelect }: { wires: Wire[]; onSelect: (id: string) => void }) {
  return (
    <ProtoTable>
      <thead>
        <tr>
          <ProtoTh>Bénéficiaire</ProtoTh>
          <ProtoTh>Libellé</ProtoTh>
          <ProtoTh className="w-36">Envoi</ProtoTh>
          <ProtoTh className="w-44">Prochaine exécution</ProtoTh>
          <ProtoTh align="right" className="w-40">
            Montant
          </ProtoTh>
        </tr>
      </thead>
      <tbody>
        {wires.map((w) => (
          <ProtoTr key={w.id} interactive onClick={() => onSelect(w.id)}>
            <ProtoTd className="text-label-md">{w.beneficiary.name}</ProtoTd>
            <ProtoTd>
              <WireLabel label={w.label} />
            </ProtoTd>
            <ProtoTd>
              <KindBadge wire={w} />
            </ProtoTd>
            <ProtoTd className="tabular-nums">{dateFr(w.executionDate)}</ProtoTd>
            <ProtoTd align="right" className="text-label-md">
              <Amount value={w.amount} />
            </ProtoTd>
          </ProtoTr>
        ))}
      </tbody>
    </ProtoTable>
  );
}

export function UpcomingEmpty({ onNewWire }: { onNewWire: () => void }) {
  const steps = [
    ["Virement 1", "Envoyé"],
    ["Virement 2", "Envoyé"],
    ["Virement 3", "Prochain virement"],
  ];
  return (
    <Empty variant="outline">
      <EmptyMedia>
        <ol aria-hidden className="flex w-64 flex-col gap-2 rounded-2xl bg-background p-4 text-left shadow-sm inset-ring inset-ring-border">
          {steps.map(([title, state], i) => (
            <li key={title} className="flex items-center gap-3">
              <span className={i < 2 ? "size-2.5 shrink-0 rounded-full bg-primary" : "size-2.5 shrink-0 rounded-full border-2 border-primary"} />
              <span className="flex-1 text-label-md text-foreground">{title}</span>
              <span className="text-body-sm text-muted-foreground">{state}</span>
            </li>
          ))}
        </ol>
      </EmptyMedia>
      <EmptyContent>
        <EmptyTitle as="h2">Aucun virement à venir</EmptyTitle>
        <EmptyDescription>
          Programmez un paiement à une date ultérieure ou qui se répète automatiquement : loyer, abonnement, etc.
        </EmptyDescription>
      </EmptyContent>
      <EmptyActions>
        <Button onClick={onNewWire}>Effectuer un virement</Button>
      </EmptyActions>
    </Empty>
  );
}

// --- Bénéficiaires ---------------------------------------------------------------------------------

export function BeneficiariesTable({
  beneficiaries,
  onWire,
}: {
  beneficiaries: Beneficiary[];
  onWire: (b: Beneficiary) => void;
}) {
  return (
    <ProtoTable>
      <thead>
        <tr>
          <ProtoTh>Nom</ProtoTh>
          <ProtoTh>IBAN</ProtoTh>
          <ProtoTh align="right" className="w-48">
            Actions
          </ProtoTh>
        </tr>
      </thead>
      <tbody>
        {beneficiaries.map((b) => (
          <ProtoTr key={b.id}>
            <ProtoTd>
              <span className="flex items-center gap-3">
                <BeneficiaryAvatar name={b.name} className="size-8 rounded-md text-label-sm" />
                <span className="text-label-md">{b.name}</span>
              </span>
            </ProtoTd>
            <ProtoTd className="tabular-nums">{formatIban(b.iban)}</ProtoTd>
            <ProtoTd align="right">
              <Button variant="link" size="sm" className="text-primary" onClick={() => onWire(b)}>
                Faire un virement
              </Button>
            </ProtoTd>
          </ProtoTr>
        ))}
      </tbody>
    </ProtoTable>
  );
}

export function BeneficiariesEmpty({ onNewBeneficiary }: { onNewBeneficiary: () => void }) {
  return (
    <Empty variant="outline">
      <EmptyMedia>
        <div aria-hidden className="flex w-64 items-center gap-3 rounded-2xl bg-background p-4 text-left shadow-sm inset-ring inset-ring-border">
          <BeneficiaryAvatar name="Marie Dupont" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-label-md text-foreground">Marie Dupont</span>
            <span className="text-body-sm text-muted-foreground">FR76 •••• 1842</span>
            <span className="text-label-sm text-primary">Effectuer un virement</span>
          </span>
        </div>
      </EmptyMedia>
      <EmptyContent>
        <EmptyTitle as="h2">Aucun bénéficiaire enregistré</EmptyTitle>
        <EmptyDescription>
          Enregistrez l’IBAN de vos fournisseurs, prestataires ou de votre compte personnel pour payer en quelques secondes, sans le ressaisir.
        </EmptyDescription>
      </EmptyContent>
      <EmptyActions>
        <Button variant="secondary" iconLeft={<Plus />} onClick={onNewBeneficiary}>
          Nouveau bénéficiaire
        </Button>
      </EmptyActions>
    </Empty>
  );
}
