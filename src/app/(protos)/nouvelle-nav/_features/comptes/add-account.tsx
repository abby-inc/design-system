"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Landmark, Link2, PencilLine } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Select, SelectItem } from "@/components/ui/select";
import { canConnectBank, canOpenProAccount, PLAN_LABEL, upgradeFor } from "../../_data/plans";
import { activeAccounts } from "../../_data/selectors";
import { MANUAL_ACCOUNT_ID } from "../../_data/scenarios/helpers";
import { actions, useDb } from "../../_data/store";
import type { PlanTier } from "../../_data/types";
import { routes } from "../../_layout/routes";
import { UpgradeDialog } from "./upgrade-dialog";

const BANKS = ["BNP Paribas", "Crédit Agricole", "Société Générale", "LCL", "Boursorama", "Qonto", "Shine", "Caisse d’Épargne"];

type Upgrade = { plan: PlanTier; title: string; description: string; then: () => void };

/**
 * Les trois sources de transactions : 1 compte pro, N banques (Bridge), 1 saisie manuelle.
 * Sert au point de départ et à « Ajouter un compte ». N'affiche que ce qu'on peut encore ajouter.
 */
export function AccountChoices({ onDone }: { onDone?: () => void }) {
  const db = useDb();
  const router = useRouter();
  const [bankOpen, setBankOpen] = useState(false);
  const [upgrade, setUpgrade] = useState<Upgrade | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const hasPro = db.accounts.some((a) => a.type === "pro");
  const banks = db.accounts.filter((a) => a.type === "bridge").length;
  const manualActive = activeAccounts(db).some((a) => a.type === "manual");

  const go = (id: string) => {
    onDone?.();
    router.push(routes.compte(id));
  };

  const openPro = async () => {
    setBusy("pro");
    const a = await actions.openProAccount();
    setBusy(null);
    if (a) go(a.id);
  };

  const proChoice = () => {
    if (canOpenProAccount(db.plan.tier)) return openPro();
    setUpgrade({
      plan: "start",
      title: "Le compte pro arrive avec le plan Start",
      description: "Un IBAN français, une carte et vos transactions directement dans votre compta. Le compte pro reste utilisable quel que soit votre plan ensuite.",
      then: openPro,
    });
  };

  const bankChoice = () => {
    if (canConnectBank(db)) return setBankOpen(true);
    const plan = upgradeFor("bank", db);
    setUpgrade({
      plan,
      title: banks ? "Connecter plusieurs banques" : "Connecter votre banque",
      description: banks
        ? `Le plan ${PLAN_LABEL[plan]} synchronise autant de banques que vous voulez, et rassemble toutes vos transactions dans une seule vue.`
        : `Le plan ${PLAN_LABEL[plan]} récupère vos transactions chaque jour et les catégorise pour vous.`,
      then: () => setBankOpen(true),
    });
  };

  const manualChoice = async () => {
    setBusy("manual");
    await actions.enableManualAccount();
    setBusy(null);
    go(MANUAL_ACCOUNT_ID);
  };

  const bankPlan = banks ? "business" : "pro";

  return (
    <>
      <ItemGroup className="flex flex-col gap-3">
        {!hasPro && (
          <Choice
            icon={<Landmark />}
            title="Ouvrir un compte pro Abby"
            description="Un IBAN français en quelques minutes. Vos transactions arrivent toutes seules dans votre compta."
            badge={<Badge variant="soft" tone="highlight" size="sm">Recommandé</Badge>}
            onClick={proChoice}
            loading={busy === "pro"}
          />
        )}
        <Choice
          icon={<Link2 />}
          title={banks ? "Connecter une autre banque" : "Connecter ma banque"}
          description="On récupère vos transactions chaque jour, en lecture seule (DSP2)."
          badge={
            db.plan.tier === bankPlan || db.plan.tier === "business" ? undefined : (
              <Badge variant="outline" size="sm">{PLAN_LABEL[bankPlan]}</Badge>
            )
          }
          onClick={bankChoice}
        />
        {!manualActive && (
          <Choice
            icon={<PencilLine />}
            title="Saisir mes transactions à la main"
            description="Toujours gratuit. Pour démarrer, ou pour l’espèce."
            onClick={manualChoice}
            loading={busy === "manual"}
          />
        )}
      </ItemGroup>
      <ConnectBankDialog open={bankOpen} onOpenChange={setBankOpen} onConnected={go} />
      {upgrade && (
        <UpgradeDialog
          open
          onOpenChange={(o) => !o && setUpgrade(null)}
          plan={upgrade.plan}
          title={upgrade.title}
          description={upgrade.description}
          onUpgraded={() => {
            const then = upgrade.then;
            setUpgrade(null);
            then();
          }}
        />
      )}
    </>
  );
}

function Choice({
  icon,
  title,
  description,
  badge,
  onClick,
  loading,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  badge?: ReactNode;
  onClick: () => void;
  loading?: boolean;
}) {
  return (
    <Item asChild variant="outline" align="center">
      <button type="button" onClick={onClick} disabled={loading}>
        <ItemMedia>
          <DecorativeIcon icon={icon} tone="highlight" size="lg" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>
            <span className="flex items-center gap-2">
              {title} {badge}
            </span>
          </ItemTitle>
          <ItemDescription>{description}</ItemDescription>
        </ItemContent>
        <ItemActions>
          <ChevronRight aria-hidden className="icon-md text-muted-foreground" />
        </ItemActions>
      </button>
    </Item>
  );
}

function ConnectBankDialog({
  open,
  onOpenChange,
  onConnected,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onConnected: (id: string) => void;
}) {
  const [bank, setBank] = useState("");
  const [loading, setLoading] = useState(false);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Connecter ma banque</DialogTitle>
        <DialogDescription>
          Connexion sécurisée par notre partenaire Bridge, simulée dans ce proto. Abby consulte vos transactions sans jamais pouvoir faire de virement.
        </DialogDescription>
        <DialogBody>
          <Field label="Votre banque">
            <Select value={bank} onValueChange={setBank} placeholder="Choisir votre banque">
              {BANKS.map((b) => (
                <SelectItem key={b} value={b}>
                  {b}
                </SelectItem>
              ))}
            </Select>
          </Field>
        </DialogBody>
        <DialogFooter>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button
            disabled={!bank}
            loading={loading}
            onClick={async () => {
              setLoading(true);
              const a = await actions.connectBank(bank);
              setLoading(false);
              if (a) {
                onOpenChange(false);
                setBank("");
                onConnected(a.id);
              }
            }}
          >
            Connecter
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function AddAccountDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Ajouter un compte</DialogTitle>
        <DialogDescription>Avec plusieurs comptes, vous retrouvez toutes vos transactions dans une seule vue.</DialogDescription>
        <DialogBody>
          <AccountChoices onDone={() => onOpenChange(false)} />
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
