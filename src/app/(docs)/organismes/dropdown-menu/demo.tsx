"use client";

import { ArrowDownUp, Copy, Ellipsis, Pencil, Send, Trash2 } from "lucide-react";
import { PhoneFrame } from "@/components/docs/phone-frame";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";

/** Mobile : les mêmes menus, forme feuille d'actions imposée (presentation), ouverts dans un écran de téléphone. */
export function DropdownMenuPhoneDemo() {
  return (
    <PhoneFrame title="Facture F-2026-042" subtitle="Dupont Conseil">
      {(screen) => (
        <div className="flex gap-3">
          <DropdownMenu presentation="sheet">
            <DropdownMenuTrigger asChild>
              <IconButton variant="secondary" aria-label="Actions de la facture" icon={<Ellipsis />} />
            </DropdownMenuTrigger>
            <DropdownMenuContent container={screen} sheetTitle="Facture F-2026-042">
              <DropdownMenuItem icon={<Pencil />}>Modifier</DropdownMenuItem>
              <DropdownMenuItem icon={<Copy />}>Dupliquer</DropdownMenuItem>
              <DropdownMenuItem icon={<Send />} description="Par e-mail, avec le lien de paiement">
                Envoyer au client
              </DropdownMenuItem>
              <DropdownMenuItem tone="destructive" icon={<Trash2 />}>
                Supprimer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu presentation="sheet">
            <DropdownMenuTrigger asChild>
              <Button variant="outline" iconLeft={<ArrowDownUp />}>
                Trier
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent container={screen} sheetTitle="Trier par">
              <DropdownMenuRadioGroup defaultValue="date">
                <DropdownMenuRadioItem value="date">Date d&apos;émission</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="echeance">Date d&apos;échéance</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="montant">Montant</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="client">Client</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
    </PhoneFrame>
  );
}
