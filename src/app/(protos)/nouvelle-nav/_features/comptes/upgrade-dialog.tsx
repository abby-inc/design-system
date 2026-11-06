"use client";

import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { PLAN_LABEL } from "../../_data/plans";
import { actions } from "../../_data/store";
import type { PlanTier } from "../../_data/types";

/** Invitation à changer de plan (dans le produit : page pricing ; ici, changement simulé). */
export function UpgradeDialog({
  plan,
  title,
  description,
  open,
  onOpenChange,
  onUpgraded,
}: {
  plan: PlanTier;
  title: string;
  description: string;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onUpgraded?: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DecorativeIcon icon={<Lock />} tone="highlight" size="lg" />
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
        <DialogBody />
        <DialogFooter>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Plus tard
          </Button>
          <Button
            onClick={async () => {
              const ok = await actions.setPlan(plan);
              if (ok) {
                onOpenChange(false);
                onUpgraded?.();
              }
            }}
          >
            Passer au plan {PLAN_LABEL[plan]}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
