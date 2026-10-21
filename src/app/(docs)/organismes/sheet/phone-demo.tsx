"use client";

import { Trash2 } from "lucide-react";
import { PhoneFrame } from "@/components/docs/phone-frame";
import { Button } from "@/components/ui/button";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { RadioGroup } from "@/components/ui/radio";
import { RadioOption } from "@/components/ui/radio-option";
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

/** Les deux feuilles mobiles (side bottom), ouvertes dans un écran de téléphone. */
export function SheetPhoneDemo() {
  return (
    <PhoneFrame title="Clients" subtitle="Ouvrez une feuille">
      {(screen) => (
        <>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline">Mobile · confirmation</Button>
            </SheetTrigger>
            <SheetContent container={screen}>
              <DecorativeIcon tone="destructive" icon={<Trash2 />} />
              <SheetTitle>Supprimer ce client ?</SheetTitle>
              <SheetDescription>
                Ses factures restent dans votre historique. Vous pourrez le recréer à tout moment.
              </SheetDescription>
              <SheetFooter>
                <SheetClose asChild>
                  <Button tone="destructive">Supprimer</Button>
                </SheetClose>
                <SheetClose asChild>
                  <Button variant="secondary">Annuler</Button>
                </SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline">Mobile · liste de choix</Button>
            </SheetTrigger>
            <SheetContent container={screen}>
              <SheetTitle>Délai de paiement</SheetTitle>
              <SheetDescription>Affiché sur vos prochaines factures.</SheetDescription>
              <SheetBody>
                <RadioGroup name="sheet-delai" legend="Délai de paiement" hideLegend defaultValue="30">
                  <RadioOption value="0" layout="block">
                    À réception
                  </RadioOption>
                  <RadioOption value="15" layout="block">
                    15 jours
                  </RadioOption>
                  <RadioOption value="30" layout="block">
                    30 jours
                  </RadioOption>
                  <RadioOption value="45" layout="block">
                    45 jours fin de mois
                  </RadioOption>
                </RadioGroup>
              </SheetBody>
              <SheetFooter>
                <SheetClose asChild>
                  <Button>Enregistrer</Button>
                </SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </>
      )}
    </PhoneFrame>
  );
}
