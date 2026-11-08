"use client";

import { useState, type ReactNode } from "react";
import { ArrowDown, Copy, Download, Landmark, Plus } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Empty, EmptyActions, EmptyContent, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { IconButton } from "@/components/ui/icon-button";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { isProBillingRib, proRib } from "../../../_backend/banking";
import { actions, toast, useDb } from "../../../_data/store";
import { formatIban } from "../format";

/*
 * RIB du compte pro (jalon RIB Management, docs/sujets/nouvelle-nav/compte-pro-rib.md) : la page RIB, le bandeau
 * qui propose de mettre ce RIB sur les factures, et la modale « Utiliser ce RIB » partagée avec l'état vide des
 * Transactions. Le bandeau sombre du Figma devient une Alert highlight du DS (pas de bandeau sombre dans le DS).
 */

const SWAN_SUPPORT_REQUEST_URL = "https://support.swan.io/hc/fr/requests/new";

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    /* presse-papier indisponible : le toast suffit dans le proto */
  }
  toast("Copié avec succès", "info");
}

export function ProRibTab() {
  const db = useDb();
  const rib = proRib(db);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const until = db.banking?.ribBannerDismissedUntil;
  const [now] = useState(() => Date.now());
  const dismissed = !!until && Date.parse(until) > now;
  const showBanner = !isProBillingRib(db) && !dismissed;

  const rows = [
    { label: "Titulaire du compte", clip: "Titulaire", value: rib.holder, copyValue: rib.holder },
    { label: "IBAN", clip: "IBAN", value: formatIban(rib.iban), copyValue: rib.iban },
    { label: "BIC", clip: "BIC", value: rib.bic, copyValue: rib.bic },
    { label: "Adresse", clip: "Adresse", value: rib.address, copyValue: rib.address },
  ];

  return (
    <div className="flex max-w-236 flex-col gap-6">
      {showBanner && (
        <Alert
          tone="highlight"
          title="Ajoutez votre RIB dans vos informations de paiements"
          description="Ajoutez automatiquement les coordonnées de votre compte Abby sur vos factures et devis pour recevoir vos paiements par virement."
          action={
            <Button size="sm" onClick={() => setConfirmOpen(true)}>
              Ajouter mon RIB
            </Button>
          }
          onClose={() => actions.banking.dismissRibBanner()}
        />
      )}

      <Card>
        <CardContent className="gap-0 divide-y divide-border">
          {rows.map((r) => (
            <div key={r.label} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="text-body-sm text-muted-foreground">{r.label}</span>
                <span className="text-label-lg text-foreground">{r.value}</span>
                {r.label === "Adresse" && (
                  <span className="text-body-xs text-muted-foreground">
                    Cela correspond à l’adresse que vous avez renseigné lors de la création de votre compte. Pour la modifier veuillez{" "}
                    <a href={SWAN_SUPPORT_REQUEST_URL} target="_blank" rel="noreferrer" className="text-foreground underline">
                      contacter le support
                    </a>
                  </span>
                )}
              </div>
              <IconButton size="sm" variant="ghost" icon={<Copy />} aria-label={`Copier : ${r.label}`} onClick={() => copy(r.copyValue)} />
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex justify-end gap-4">
        <Button variant="secondary" iconLeft={<Copy />} onClick={() => copy(rows.map((r) => `${r.clip}: ${r.copyValue}`).join("\n"))}>
          Copier l’ensemble
        </Button>
        <Button iconLeft={<Download />} onClick={() => toast("Téléchargement simulé : rib.pdf", "info")}>
          Télécharger le RIB
        </Button>
      </div>

      <UseProRibDialog open={confirmOpen} onOpenChange={setConfirmOpen} />
    </div>
  );
}

/** Modale « Utiliser ce RIB » : première pose, ou remplacement du RIB actuel des paramètres de paiement. */
export function UseProRibDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const db = useDb();
  const rib = proRib(db);
  const current = db.banking?.billingRib;
  const [saving, setSaving] = useState(false);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Utiliser ce RIB</DialogTitle>
        <DialogDescription>Les coordonnées de votre compte pro Abby apparaîtront sur vos factures, devis, avoirs et bons de commande.</DialogDescription>
        <DialogBody className="gap-3">
          {current && (
            <>
              <RibBlock tag={<Badge size="sm">RIB actuel</Badge>} bank={current.bank} iban={current.iban} bic={current.bic} muted />
              <p className="flex items-center justify-center gap-1 text-body-sm text-muted-foreground">
                <ArrowDown aria-hidden className="icon-sm" /> devient
              </p>
            </>
          )}
          <RibBlock
            tag={
              <Badge size="sm" variant="soft" tone="highlight">
                Nouveau RIB
              </Badge>
            }
            bank="Compte pro Abby"
            iban={rib.iban}
            bic={rib.bic}
          />
        </DialogBody>
        <DialogFooter>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button
            loading={saving}
            onClick={async () => {
              setSaving(true);
              const ok = await actions.banking.useProRibForBilling();
              setSaving(false);
              if (ok) onOpenChange(false);
            }}
          >
            Confirmer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function RibBlock({ tag, bank, iban, bic, muted }: { tag: ReactNode; bank: string; iban: string; bic: string; muted?: boolean }) {
  return (
    <div className={`flex flex-col gap-1 rounded-lg border border-border p-4 ${muted ? "text-muted-foreground" : "text-foreground"}`}>
      <div>{tag}</div>
      <span className="text-label-md">{bank}</span>
      <span className="text-body-sm tabular-nums">{formatIban(iban)}</span>
      <span className="text-body-sm">{bic}</span>
    </div>
  );
}

/**
 * État vide des Transactions du compte pro (D-5623) : compte sans transaction et RIB pas encore sur les factures.
 * Pas de croix : il disparaît dès qu'une transaction arrive ou que le RIB est ajouté.
 */
export function FirstPaymentsEmpty() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Empty variant="outline" className="py-14">
        <EmptyMedia>
          <DecorativeIcon icon={<Landmark />} size="lg" tone="highlight" />
        </EmptyMedia>
        <EmptyContent>
          <EmptyTitle>Recevez vos premiers paiements</EmptyTitle>
          <EmptyDescription>
            Ajoutez le RIB de votre compte pro à vos factures : vos encaissements par virement apparaîtront ici automatiquement.
          </EmptyDescription>
        </EmptyContent>
        <EmptyActions>
          <Button size="lg" iconLeft={<Plus />} onClick={() => setOpen(true)}>
            Ajouter mon RIB
          </Button>
        </EmptyActions>
      </Empty>
      <UseProRibDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
