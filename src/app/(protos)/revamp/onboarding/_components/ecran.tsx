"use client";

import { Children, Fragment, isValidElement, type ReactElement, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AuthTemplate } from "@/components/ui/templates/auth-template";
import { OfferTemplate } from "@/components/ui/templates/offer-template";
import { StepTemplate } from "@/components/ui/templates/step-template";
import { SuccessTemplate } from "@/components/ui/templates/success-template";
import { useAller } from "../_lib/aller";
import type { Slug } from "../_lib/ecrans";
import { retourApp, type CheminApp } from "../_lib/natif";
import { useParcours } from "../_lib/parcours";
import { usePlateforme } from "../_lib/proto";
import { CadreIllustration } from "../_illustrations/cadre";
import "./mouvement.css";

// Gabarit des écrans de l'onboarding : un adaptateur vers les templates du DS (choix du 20/10, point 10 de l'audit
// DS). Il ajoute ce qui est propre au proto :
//   - la plateforme : web (fenêtre et cadre web mobile) ou app (cadre de l'app native), lue par usePlateforme ;
//   - le retour : sur le web, la destination donnée par l'écran (retour) ; dans l'app, l'écran précédent du
//     parcours (retourApp), sauf sansRetour ;
//   - l'entrée du contenu (ob-monte) ;
//   - actionsApp : un pied propre à l'app, écrit dans l'ordre de l'app (principal en premier).
// Gabarits : auth (inscription, connexion), step (étapes après le compte), offre (offre, formules), succes (paiement
// confirmé, Tout est prêt, fin du proto).

type Gabarit = "auth" | "step" | "offre" | "succes";

type EcranProps = {
  children?: ReactNode;
  gabarit?: Gabarit;
  /** Titre de l'écran (PageHeader du template). */
  titre?: ReactNode;
  sousTitre?: ReactNode;
  /** Offre : seconde ligne du titre, en typo de marque italique. */
  titreAccent?: ReactNode;
  /** Panneau d'illustration du web (à partir de 1152 px). */
  illustration?: ReactNode;
  /** Boutons de l'écran, dans l'ordre du web (action principale en dernier). Sans « Précédent » : voir retour. */
  actions?: ReactNode;
  /** App native : pied propre à l'app, dans l'ordre de l'app (principal en premier). */
  actionsApp?: ReactNode;
  /** App native : action à droite de l'en-tête (« Passer »). */
  enTete?: ReactNode;
  /** Web : écran précédent du parcours (« Précédent » des étapes, retour des écrans Auth). */
  retour?: Slug | CheminApp;
  /** App native : pas de retour en haut (offre). */
  sansRetour?: boolean;
  /** Succès : le visuel (Billy, pictos) ; dans l'app, plein cadre sur fond rose. */
  visuel?: ReactNode;
  /** Succès : délai avant l'entrée du texte et des actions (ms), pour laisser jouer le visuel. */
  delaiTexte?: number;
};

/** Boutons à plat, fragments ouverts. */
function aPlat(nodes: ReactNode): ReactNode[] {
  return Children.toArray(nodes).flatMap((node) =>
    isValidElement(node) && node.type === Fragment
      ? aPlat((node as ReactElement<{ children?: ReactNode }>).props.children)
      : [node],
  );
}

export function Ecran({
  children,
  gabarit = "step",
  titre,
  sousTitre,
  titreAccent,
  illustration,
  actions,
  actionsApp,
  enTete,
  retour,
  sansRetour = false,
  visuel,
  delaiTexte,
}: EcranProps) {
  const aller = useAller();
  const pathname = usePathname();
  const { parcours } = useParcours();
  const app = usePlateforme() === "app";
  const platform = app ? "app" : "web";
  // Web : la page du shell est plus basse que la fenêtre (bande de 80 px du dock) ; la racine du template remplit
  // cette zone au lieu du viewport, sinon le centrage vertical tombe trop bas (min-h-full, doc d'AuthTemplate).
  const racine = app ? "ob-monte" : "ob-monte min-h-full flex-1";

  const destination = app ? (sansRetour ? null : retourApp(pathname, parcours)) : retour;
  const onBack = destination ? () => aller(destination as CheminApp) : undefined;
  // Les templates remettent les boutons dans l'ordre de l'app : un pied déjà écrit dans cet ordre est retourné d'abord.
  const boutons = app && actionsApp ? aPlat(actionsApp).reverse() : actions;
  // Les illustrations sont des collages WebP de 592 × 672 au texte marine : le cadre les met à l'échelle du panneau
  // du template, sur un beige clair fixe (le rôle illustration suit le thème depuis le 21/10, ces images non). Primitive
  // gardée en local, en attendant que les collages deviennent des composants (coordination, 21/10).
  const panneau = illustration ? (
    <div className="size-full bg-[var(--beige-100)]">
      <CadreIllustration>{illustration}</CadreIllustration>
    </div>
  ) : undefined;

  if (gabarit === "succes") {
    return (
      <SuccessTemplate
        platform={platform}
        visual={visuel}
        title={titre}
        subtitle={sousTitre}
        actions={boutons}
        revealDelay={delaiTexte}
        className={racine}
      >
        {children}
      </SuccessTemplate>
    );
  }

  if (gabarit === "offre") {
    return (
      <OfferTemplate
        platform={platform}
        title={titre}
        titleAccent={titreAccent}
        actions={boutons}
        onBack={onBack}
        className={racine}
      >
        {children}
      </OfferTemplate>
    );
  }

  // Auth sur le web seulement : dans l'app, les écrans d'identification sont des étapes (Figma « Onboarding · App »).
  if (gabarit === "auth" && !app) {
    return (
      <AuthTemplate title={titre} subtitle={sousTitre} illustration={panneau} onBack={onBack} className={racine}>
        {children}
      </AuthTemplate>
    );
  }

  return (
    <StepTemplate
      platform={platform}
      title={titre}
      subtitle={sousTitre}
      illustration={panneau}
      actions={boutons}
      headerActions={enTete}
      onBack={onBack}
      className={racine}
    >
      {children}
    </StepTemplate>
  );
}
