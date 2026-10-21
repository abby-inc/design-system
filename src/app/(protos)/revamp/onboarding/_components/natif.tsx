"use client";

import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { ActionBar } from "@/components/ui/action-bar";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { PageHeader } from "@/components/ui/page-header";
import { SocialButton } from "@/components/ui/social-button";
import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/utils";
import { useAller } from "../_lib/aller";
import { useParcours } from "../_lib/parcours";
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
  /** Sous le texte : contenu en plus. */
  apres?: ReactNode;
  /**
   * Hauteur du visuel sous la barre d'état : 320 px pour la découverte, 368 px pour l'accueil (Figma 362 et 402 avec
   * la barre d'état, réduits pour les boutons de 52 px).
   */
  grand?: boolean;
};

export function NatifAccueil({ visuel, retour = false, titre, texte, apres, grand = false }: AccueilProps) {
  const aller = useAller();
  const { modifier } = useParcours();

  function avecFournisseur(email: string) {
    modifier({ email, fournisseur: true });
    aller("natif/profil");
  }

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <div className={cn("relative flex shrink-0 flex-col bg-canvas px-6 pt-10", grand ? "h-92" : "h-80")}>
        {retour && (
          <IconButton
            variant="outline"
            size="sm"
            aria-label="Retour"
            icon={<ArrowLeft />}
            onClick={() => aller("natif/decouverte")}
            className="absolute top-4 left-4"
          />
        )}
        <Logo mascotte={false} size="large" className={cn(retour && "mt-8")} />
        {visuel}
      </div>
      <div className="ob-monte flex flex-col items-center gap-6 px-4 pt-8">
        <PageHeader align="center" title={titre} subtitle={texte} />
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

type FinProps = {
  visuel: ReactNode;
  titre: string;
  texte: string;
  pied: ReactNode;
  /** Le titre et le pied montent après l'animation du visuel (en ms). */
  delaiTexte?: number;
};

export function NatifFin({ visuel, titre, texte, pied, delaiTexte = 0 }: FinProps) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-highlight">{visuel}</div>
      <div className="ob-monte flex flex-col gap-6 px-4 pt-8 pb-4" style={{ animationDelay: `${delaiTexte}ms` }}>
        <PageHeader align="center" title={titre} subtitle={texte} />
        {pied}
      </div>
    </div>
  );
}
