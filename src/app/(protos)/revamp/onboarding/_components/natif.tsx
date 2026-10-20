"use client";

import type { CSSProperties, ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { ActionBar } from "@/components/ui/action-bar";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { PageHeader } from "@/components/ui/page-header";
import { SocialButton } from "@/components/ui/social-button";
import { cn } from "@/lib/utils";
import { useAller } from "../_lib/aller";
import { useParcours } from "../_lib/parcours";
import { LogoAbby } from "./logo-abby";
import "./mouvement.css";

// Gabarits propres à l'app native (Figma « Onboarding · App ») : composants locaux, candidats au groupe Templates.
//   - Accueil : visuel sur fond canvas en haut (logo, contenu), titre centré, puis Google, Apple, e-mail, connexion.
//   - Fin : visuel plein sur fond highlight (Billy), titre centré, puis le pied (action ou état en cours).

type AccueilProps = {
  /** Contenu du visuel, sous le logo (pictogramme, notes). */
  visuel?: ReactNode;
  /** Retour en haut à gauche du visuel. */
  retour?: boolean;
  titre: string;
  texte: string;
  /** Sous le texte : points du carrousel. */
  apres?: ReactNode;
  /** Carrousel : change à chaque écran pour rejouer l'entrée du texte, glissé dans le sens du balayage. */
  entree?: { cle: number; sens: 1 | -1 };
  /**
   * Hauteur du visuel, zone sûre de la barre d'état (44 px) comprise : 364 px pour la découverte, 412 px pour l'accueil
   * (Figma 362 et 402, réduits pour les boutons de 52 px).
   */
  grand?: boolean;
};

export function NatifAccueil({ visuel, retour = false, titre, texte, apres, entree, grand = false }: AccueilProps) {
  const aller = useAller();
  const { modifier } = useParcours();

  function avecFournisseur(email: string) {
    modifier({ email, fournisseur: true });
    aller("natif/profil");
  }

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <div className={cn("relative flex shrink-0 flex-col bg-canvas px-6 pt-21", grand ? "h-103" : "h-91")}>
        {retour && (
          <IconButton
            variant="outline"
            size="sm"
            aria-label="Retour"
            icon={<ArrowLeft />}
            onClick={() => aller("natif/decouverte")}
            className="absolute top-15 left-4"
          />
        )}
        <LogoAbby size="large" className={cn(retour && "mt-8")} />
        {visuel}
      </div>
      <div className="ob-monte flex flex-col items-center gap-6 px-4 pt-8">
        {entree ? (
          <div key={entree.cle} className="ob-glisse w-full" style={{ "--ob-sens": entree.sens } as CSSProperties}>
            <PageHeader align="center" title={titre} subtitle={texte} />
          </div>
        ) : (
          <PageHeader align="center" title={titre} subtitle={texte} />
        )}
        {apres}
      </div>
      {/* Pas collée : avec les boutons de 52 px, elle recouvrirait les points du carrousel. */}
      <ActionBar platform="app" sticky={false} className="mt-auto">
        {/* Google et Apple fournissent une adresse déjà vérifiée : ni e-mail, ni mot de passe, ni code (M1). */}
        <SocialButton size="lg" provider="Google Colors" onClick={() => avecFournisseur("camille.martin@gmail.com")} />
        <SocialButton size="lg" provider="Apple" onClick={() => avecFournisseur("camille.martin@icloud.com")} />
        <Button
          size="lg"
          onClick={() => {
            modifier({ fournisseur: false });
            aller("natif/email");
          }}
        >
          Continuer avec l’adresse e-mail
        </Button>
        <Button variant="link" onClick={() => aller("natif/connexion")}>
          Déjà un compte ? Se connecter
        </Button>
      </ActionBar>
    </div>
  );
}

type FinProps = { visuel: ReactNode; titre: string; texte: string; pied: ReactNode };

export function NatifFin({ visuel, titre, texte, pied }: FinProps) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <div className="flex flex-1 items-center justify-center bg-highlight">{visuel}</div>
      <div className="ob-monte flex flex-col gap-6 px-4 pt-8 pb-4">
        <PageHeader align="center" title={titre} subtitle={texte} />
        {pied}
      </div>
    </div>
  );
}
