"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ModalStack,
  ModalStackBody,
  ModalStackClose,
  ModalStackContent,
  ModalStackDescription,
  ModalStackFooter,
  ModalStackTrigger,
} from "@/components/ui/modal-stack";
import { NavigationHeader } from "@/components/ui/navigation-header";
import { RadioGroup } from "@/components/ui/radio";
import { RadioOption } from "@/components/ui/radio-option";

const GREFFES = ["Bobigny", "Bordeaux", "Créteil", "Évry", "Lille Métropole", "Lyon", "Marseille", "Nanterre", "Nantes", "Paris", "Pontoise", "Rennes", "Toulouse", "Versailles"];

/**
 * Écran de téléphone (390 × 760) où s'ouvrent les modales de la démo. translate-z-0 en fait le bloc de
 * référence des éléments fixed : la modale et son voile restent dans l'écran au lieu de couvrir la fenêtre.
 */
export function ModalStackPhoneDemo() {
  const [screen, setScreen] = useState<HTMLDivElement | null>(null);

  return (
    <div
      ref={setScreen}
      className="relative mx-auto flex h-190 w-full max-w-97.5 translate-z-0 flex-col overflow-hidden rounded-3xl border border-border bg-background"
    >
      <NavigationHeader as="h3" title="Clients" subtitle="Ouvrez une modale" />
      <div className="flex flex-col gap-3 p-4">
        <ModalStack>
          <ModalStackTrigger asChild>
            <Button variant="outline">Sans actions · liste avec recherche</Button>
          </ModalStackTrigger>
          <ModalStackContent container={screen} title="Choisir votre greffe" aria-describedby={undefined}>
            <ModalStackBody>
              <Input iconLeft={<Search />} placeholder="Rechercher une ville" aria-label="Rechercher un greffe" />
              <RadioGroup name="modal-greffe" legend="Greffe" hideLegend>
                {GREFFES.map((ville) => (
                  <RadioOption key={ville} value={ville} layout="block" className="min-h-11">
                    {ville}
                  </RadioOption>
                ))}
              </RadioGroup>
            </ModalStackBody>
          </ModalStackContent>
        </ModalStack>

        <ModalStack>
          <ModalStackTrigger asChild>
            <Button variant="outline">Avec actions · formulaire</Button>
          </ModalStackTrigger>
          <ModalStackContent container={screen} title="Nouveau client">
            <ModalStackBody>
              <ModalStackDescription>Ses coordonnées apparaîtront sur vos devis et factures.</ModalStackDescription>
              <div className="flex flex-col gap-2">
                <Label htmlFor="modal-nom">Nom ou raison sociale</Label>
                <Input id="modal-nom" autoComplete="organization" />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="modal-email">E-mail</Label>
                <Input id="modal-email" type="email" autoComplete="email" />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="modal-adresse">Adresse</Label>
                <Input id="modal-adresse" autoComplete="street-address" />
              </div>
              {/* Sous-parcours : une seconde Modal Stack s'empile par-dessus. */}
              <ModalStack>
                <ModalStackTrigger asChild>
                  <Button variant="secondary">Choisir le greffe</Button>
                </ModalStackTrigger>
                <ModalStackContent container={screen} title="Choisir votre greffe" aria-describedby={undefined}>
                  <ModalStackBody>
                    <RadioGroup name="modal-greffe-2" legend="Greffe" hideLegend>
                      {GREFFES.map((ville) => (
                        <RadioOption key={ville} value={ville} layout="block" className="min-h-11">
                          {ville}
                        </RadioOption>
                      ))}
                    </RadioGroup>
                  </ModalStackBody>
                  <ModalStackFooter>
                    <ModalStackClose asChild>
                      <Button>Valider</Button>
                    </ModalStackClose>
                  </ModalStackFooter>
                </ModalStackContent>
              </ModalStack>
            </ModalStackBody>
            <ModalStackFooter>
              <ModalStackClose asChild>
                <Button>Créer le client</Button>
              </ModalStackClose>
            </ModalStackFooter>
          </ModalStackContent>
        </ModalStack>
      </div>
    </div>
  );
}
