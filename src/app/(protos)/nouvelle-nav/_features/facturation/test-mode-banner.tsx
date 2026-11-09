"use client";

import { useState } from "react";
import { FlaskConical } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { SwitchToReal } from "./billing-onboarding";

/**
 * Bandeau « mode test » de la vue Facturation (Linear D-2442), présent dès la première facture test.
 * Le bouton ouvre le passage en facturation réelle : information, profil, confirmation, numérotation.
 */
export function TestModeBanner() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Alert
        tone="success"
        icon={<FlaskConical />}
        title="Vous êtes en mode test"
        description="Vos factures sont fictives : elles ne sont pas envoyées à vos clients."
        action={
          <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
            Passer en facturation réelle
          </Button>
        }
      />
      {open && <SwitchToReal onClose={() => setOpen(false)} />}
    </>
  );
}
