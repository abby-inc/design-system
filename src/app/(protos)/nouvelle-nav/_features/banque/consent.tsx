"use client";

import { useState, useSyncExternalStore } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { Logo } from "@/components/ui/logo";
import { Spinner } from "@/components/ui/spinner";
import { useDb } from "../../_data/store";

/*
 * Validation forte (SCA) de Swan, simulée. Dans le produit, Abby redirige vers la page Swan « Consultez votre
 * téléphone », l'utilisateur valide le lien reçu par SMS, puis une page d'attente interroge le statut (D-13239).
 * Ici : un écran plein qui imite la page Swan, deux boutons de simulation, puis l'attente.
 * Usage : `if (await requestConsent("Valider le virement")) …`
 */

type Pending = { action: string; resolve: (ok: boolean) => void } | null;
let pending: Pending = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function requestConsent(action: string): Promise<boolean> {
  return new Promise((resolve) => {
    pending = { action, resolve };
    emit();
  });
}

function settle(ok: boolean) {
  pending?.resolve(ok);
  pending = null;
  emit();
}

export function SwanConsentHost() {
  const current = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => pending,
    () => null,
  );
  const db = useDb();
  const [waiting, setWaiting] = useState(false);
  const phone = db.banking?.holderPhone ?? "+336*****020";

  const approve = () => {
    setWaiting(true);
    // Page d'attente : Abby interroge le statut du consentement, sans durée fixe.
    setTimeout(() => {
      setWaiting(false);
      settle(true);
    }, 900);
  };

  return (
    <DialogPrimitive.Root open={!!current} onOpenChange={(o) => !o && !waiting && settle(false)}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Content className="fixed inset-0 z-modal flex flex-col items-center justify-center bg-background px-6 outline-none">
          {waiting ? (
            <div className="flex flex-col items-center gap-4">
              <Spinner label="Vérification en cours" />
              <DialogPrimitive.Title className="text-body-md text-muted-foreground">Vérification de votre confirmation…</DialogPrimitive.Title>
              <DialogPrimitive.Description className="sr-only">Page d’attente après la validation Swan</DialogPrimitive.Description>
            </div>
          ) : (
            <div className="flex w-full max-w-110 flex-col items-center gap-6 text-center">
              <Logo size="small" />
              <DecorativeIcon icon={<Smartphone />} size="lg" />
              <div className="flex flex-col gap-2">
                <DialogPrimitive.Title className="text-heading-lg text-foreground">Consultez votre téléphone</DialogPrimitive.Title>
                <DialogPrimitive.Description className="text-body-md text-muted-foreground">
                  Nous venons d’envoyer un lien par SMS au {phone}. Cliquez sur le lien pour confirmer votre demande.
                </DialogPrimitive.Description>
                {current && <p className="text-body-sm text-muted-foreground">Demande : {current.action}</p>}
              </div>
              <div className="flex w-full flex-col gap-2">
                <Button onClick={approve}>J’ai confirmé sur mon téléphone</Button>
                <Button variant="secondary" onClick={() => settle(false)}>
                  Annuler
                </Button>
              </div>
              <p className="text-body-xs text-muted-foreground">
                Page de notre partenaire Swan, simulée dans le prototype · En partenariat avec Swan
              </p>
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
