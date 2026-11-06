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
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Field } from "@/components/ui/field";
import { Select, SelectItem } from "@/components/ui/select";
import { MANUAL_ACCOUNT_ID } from "../../_data/scenarios/helpers";
import { actions, useDb } from "../../_data/store";
import { routes } from "../../_layout/routes";

const BANKS = ["BNP Paribas", "Crédit Agricole", "Société Générale", "LCL", "Boursorama", "Qonto", "Shine"];

/** Les trois façons d'alimenter sa compta (point de départ et « Ajouter un compte »). */
export function AccountChoices({ withManual = true, onDone }: { withManual?: boolean; onDone?: () => void }) {
  const db = useDb();
  const router = useRouter();
  const [bankOpen, setBankOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const hasPro = db.accounts.some((a) => a.type === "pro");

  const openPro = async () => {
    setBusy("pro");
    const a = await actions.openProAccount();
    setBusy(null);
    if (a) {
      onDone?.();
      router.push(routes.compte(a.id));
    }
  };

  return (
    <>
      <ItemGroup className="flex flex-col gap-3">
        {!hasPro && (
          <Choice
            icon={<Landmark />}
            title="Ouvrir un compte pro Abby"
            description="Un IBAN français en quelques minutes. Tes transactions arrivent toutes seules."
            onClick={openPro}
            loading={busy === "pro"}
          />
        )}
        <Choice
          icon={<Link2 />}
          title="Connecter ma banque"
          description="On récupère tes transactions chaque jour, en lecture seule."
          badge={<Badge variant="soft" tone="highlight" size="sm">Pro</Badge>}
          onClick={() => setBankOpen(true)}
        />
        {withManual && (
          <Choice
            icon={<PencilLine />}
            title="Saisir mes transactions à la main"
            description="Toujours gratuit. Idéal pour démarrer ou pour l’espèce."
            onClick={() => {
              onDone?.();
              router.push(routes.compte(MANUAL_ACCOUNT_ID));
            }}
          />
        )}
      </ItemGroup>
      <ConnectBankDialog
        open={bankOpen}
        onOpenChange={setBankOpen}
        onConnected={(id) => {
          onDone?.();
          router.push(routes.compte(id));
        }}
      />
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
  const db = useDb();
  const [bank, setBank] = useState("");
  const [loading, setLoading] = useState(false);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Connecter ma banque</DialogTitle>
        <DialogDescription>
          Connexion sécurisée par notre partenaire Bridge (simulée dans ce proto).
          {db.plan.tier === "free" && " Avec Free, tu vois tes transactions ; les catégoriser demande Pro."}
        </DialogDescription>
        <DialogBody>
          <Field label="Ta banque">
            <Select value={bank} onValueChange={setBank} placeholder="Choisir ta banque">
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
        <DialogDescription>Ton compte en saisie manuelle reste toujours là. Ajoute un compte qui se met à jour tout seul.</DialogDescription>
        <DialogBody>
          <AccountChoices withManual={false} onDone={() => onOpenChange(false)} />
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
