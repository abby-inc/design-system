"use client";

import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export function AlertClosable() {
  const [open, setOpen] = useState(true);
  if (!open)
    return (
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        Réafficher le message
      </Button>
    );
  return (
    <Alert
      tone="info"
      title="Bon à savoir"
      description="Votre SIRET arrive sous 15 jours. Vous pouvez déjà facturer."
      onClose={() => setOpen(false)}
      className="w-full max-w-md"
    />
  );
}
