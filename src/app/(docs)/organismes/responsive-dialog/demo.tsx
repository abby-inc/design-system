"use client";

import { LogOut } from "lucide-react";
import { PhoneFrame } from "@/components/docs/phone-frame";
import { Button } from "@/components/ui/button";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import {
  ResponsiveDialog,
  ResponsiveDialogClose,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogTitle,
  ResponsiveDialogTrigger,
} from "@/components/ui/responsive-dialog";

/** La même confirmation, écrite une fois. container : où monter la feuille dans la forme mobile. */
function Confirmation({ label, container }: { label: string; container?: HTMLElement | null }) {
  return (
    <>
      <ResponsiveDialogTrigger asChild>
        <Button variant="outline">{label}</Button>
      </ResponsiveDialogTrigger>
      <ResponsiveDialogContent container={container}>
        <DecorativeIcon icon={<LogOut />} />
        <ResponsiveDialogTitle>Quitter sans terminer ?</ResponsiveDialogTitle>
        <ResponsiveDialogDescription>
          Vos réponses sont gardées. Vous compléterez votre profil plus tard, depuis l&apos;accueil.
        </ResponsiveDialogDescription>
        <ResponsiveDialogFooter>
          <ResponsiveDialogClose asChild>
            <Button variant="secondary">Continuer</Button>
          </ResponsiveDialogClose>
          <ResponsiveDialogClose asChild>
            <Button>Quitter</Button>
          </ResponsiveDialogClose>
        </ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </>
  );
}

/** Desktop : la forme suit la fenêtre (Dialog à partir de 768 px). */
export function ResponsiveDialogDesktopDemo() {
  return (
    <ResponsiveDialog>
      <Confirmation label="Selon la fenêtre" />
    </ResponsiveDialog>
  );
}

/** Mobile : la forme Sheet imposée (mode), ouverte dans un écran de téléphone. */
export function ResponsiveDialogPhoneDemo() {
  return (
    <PhoneFrame title="Votre profil" subtitle="Étape 3 sur 5">
      {(screen) => (
        <ResponsiveDialog mode="sheet">
          <Confirmation label="Mobile · Sheet par le bas" container={screen} />
        </ResponsiveDialog>
      )}
    </PhoneFrame>
  );
}
