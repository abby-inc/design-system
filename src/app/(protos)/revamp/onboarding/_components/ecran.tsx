"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ActionBar } from "@/components/ui/action-bar";
import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/lib/utils";
import { CadreIllustration } from "../_illustrations/cadre";
import { useAller } from "../_lib/aller";
import { retourApp, type CheminApp } from "../_lib/natif";
import { useParcours } from "../_lib/parcours";
import { useMobile, usePlateforme } from "../_lib/proto";
import { LogoAbby } from "./logo-abby";
import "./mouvement.css";

// Gabarit des écrans de l'onboarding, d'après la maquette Figma « Redesign » (page Onboarding · Web) :
//   - Auth / Web (écrans 3.1 à 3.4) : écran partagé en deux moitiés. À gauche, colonne de 400 px centrée ; à droite,
//     illustration sur fond canvas (padding 24, rayon 3xl). Logo en haut à gauche (16 px).
//   - Auth sans illustration (connexion, 2.1 à 2.4) : colonne de 400 px centrée dans la page, logo en haut à gauche.
//   - Étape (recherche) : une colonne de 560 px centrée sous le logo, sans illustration.
//   - Offre : une zone de 970 px, composée par l'écran lui-même.
// Mobile : logo en haut à gauche, contenu pleine largeur (16 px de marge), pas d'illustration (specs 3.1).
// Composant local, candidat au groupe Templates du DS (Auth, Step, Offer).

type EcranProps = {
  children: ReactNode;
  /** Boutons du bas, dans l'ordre du Figma (alignés à droite, l'action principale en dernier). */
  actions?: ReactNode;
  /** Illustration du panneau de droite (gabarit Auth). Absente : gabarit Étape. */
  illustration?: ReactNode;
  /** Gabarit Auth sans illustration (connexion, Figma 218:40806) : colonne de 400 px centrée dans la page. */
  auth?: boolean;
  /** Gabarit Offre : zone large, l'écran compose lui-même sa mise en page. */
  offre?: boolean;
  /** App native : pas de bouton retour en haut (écran d'offre). Sinon l'écran précédent vient de retourApp. */
  sansRetour?: boolean;
  /** App native : pied propre à l'app, dans l'ordre de l'app (principal en premier), sans retournement. */
  actionsApp?: ReactNode;
  /** App native : action à droite de l'en-tête (« Passer »). */
  enTete?: ReactNode;
};

export function Ecran({ children, actions, actionsApp, enTete, illustration, auth = false, offre = false, sansRetour = false }: EcranProps) {
  const aller = useAller();
  const pathname = usePathname();
  const { parcours } = useParcours();
  const mobile = useMobile();
  const app = usePlateforme() === "app";

  // App native : actions collées en bas, empilées, l'action principale en premier (pile retournée : les écrans
  // passent leurs boutons dans l'ordre web). Web et web mobile : boutons alignés à droite, comme le Figma.
  const barre = app && actionsApp ? (
    <ActionBar platform="app">{actionsApp}</ActionBar>
  ) : actions ? (
    app ? (
      <ActionBar platform="app" className="flex-col-reverse">
        {actions}
      </ActionBar>
    ) : (
      <ActionBar platform="web">{actions}</ActionBar>
    )
  ) : null;

  // App native (Figma « Onboarding · App ») : retour en haut, une question, actions collées en bas ; pas de logo.
  // Le retour mène à l'écran précédent du parcours (retourApp), quel que soit l'historique du navigateur.
  if (app) {
    const precedent = sansRetour ? null : retourApp(pathname, parcours);
    return (
      <div className="flex min-h-full flex-1 flex-col">
        {/* pt-11 : zone sûre sous la barre d'état du téléphone (44 px). */}
        <header className="flex h-23 shrink-0 items-center justify-between px-4 pt-11">
          {precedent ? (
            <IconButton
              variant="secondary"
              size="sm"
              aria-label="Retour"
              icon={<ArrowLeft />}
              onClick={() => aller(precedent as CheminApp)}
            />
          ) : (
            <span />
          )}
          {enTete}
        </header>
        <div className="ob-monte flex flex-1 flex-col gap-6 px-4 pt-4 pb-4">{children}</div>
        {barre}
      </div>
    );
  }

  if (mobile) {
    return (
      <div className="flex min-h-full flex-1 flex-col">
        <header className="px-4 pt-4">
          <LogoAbby />
        </header>
        {/* Même colonne qu'en web (400 px, 560 px pour une étape, 970 px pour l'offre, marges comprises), centrée :
            entre 400 et 768 px de large, le contenu ne s'étale pas et le titre reste aligné sur le formulaire. */}
        <div
          className={cn(
            "ob-monte mx-auto flex w-full flex-1 flex-col gap-6 px-4 pt-8 pb-6",
            offre ? "max-w-250.5" : illustration || auth ? "max-w-108" : "max-w-148",
          )}
        >
          {children}
          {barre}
        </div>
      </div>
    );
  }

  if (illustration) {
    return (
      <div className="relative grid min-h-full flex-1 lg:grid-cols-2">
        <LogoAbby className="absolute top-4 left-4" />
        {/* Moitié gauche : le formulaire ; moitié droite : l'illustration (Figma : 640 + 640 sur 1280). */}
        <div className="flex min-w-0 flex-col items-center justify-center p-6">
          <div className="ob-monte flex w-full max-w-100 flex-col gap-6">
            {children}
            {barre}
          </div>
        </div>
        <div className="hidden min-w-0 p-6 lg:flex">
          {/* Fond canvas clair dans les deux thèmes : les illustrations sont des images (textes sombres). Primitive
              beige-100, faute de rôle « canvas fixe » dans le DS (audit DS, point 13). */}
          <div className="flex-1 overflow-hidden rounded-3xl bg-[var(--beige-100)]">
            <CadreIllustration>{illustration}</CadreIllustration>
          </div>
        </div>
      </div>
    );
  }

  if (auth) {
    return (
      <div className="relative flex min-h-full flex-1 flex-col items-center justify-center p-6">
        <LogoAbby className="absolute top-4 left-4" />
        <div className="ob-monte flex w-full max-w-100 flex-col gap-6">
          {children}
          {barre}
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-full flex-1 flex-col">
      <header className="px-4 pt-4">
        <LogoAbby />
      </header>
      <div className="flex flex-1 flex-col items-center px-6 pt-6 pb-16">
        <div className={cn("ob-monte flex w-full flex-col gap-8", offre ? "max-w-242.5" : "max-w-140")}>
          {children}
          {barre}
        </div>
      </div>
    </div>
  );
}
