import { Children, cloneElement, Fragment, isValidElement, type ReactElement, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Button, type ButtonVariant } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/utils";

// Socle commun des templates Auth, Step et Offer (Figma, page Templates 4271:18988 et suivantes). Pas un composant
// à utiliser seul : les écrans prennent AuthTemplate, StepTemplate ou OfferTemplate.
//
// Bascule selon le conteneur (décision transverse 2) : la racine est un @container ; en dessous de 768 px (@3xl,
// même valeur que le point de rupture md), mise en page mobile ; à partir de 1152 px (@6xl, décision du 21/10 : un iPad Pro 13 pouces en portrait, 1032 px, reste en tablette), le panneau
// d'illustration apparaît à côté du contenu.

/** Destination de retour : toujours explicite, jamais l'historique du navigateur. */
export type TemplateBack = {
  /** Lien vers l'écran précédent du parcours. */
  backHref?: string;
  /** Action de retour (navigation du routeur, étape précédente d'un état local). Ignorée si backHref est donné. */
  onBack?: () => void;
  /** Nom du retour : affiché sur web, lu par les lecteurs d'écran sur app. */
  backLabel?: string;
};

export type TemplatePlatform = "web" | "app";

/** Un emplacement à afficher : ni absent, ni false (illustration={condition && <Image />}, actions={false}). */
export const isShown = (node: ReactNode) => node != null && node !== false;

export const hasBack = ({ backHref, onBack }: TemplateBack) => backHref !== undefined || onBack !== undefined;

/** Bouton de retour web (Button avec flèche) : lien si backHref, bouton si onBack. */
export function BackButton({
  backHref,
  onBack,
  backLabel,
  variant,
  className,
}: TemplateBack & { backLabel: string; variant: ButtonVariant; className?: string }) {
  if (backHref !== undefined) {
    return (
      <Button asChild variant={variant} iconLeft={<ArrowLeft />} className={className}>
        <a href={backHref}>{backLabel}</a>
      </Button>
    );
  }
  return (
    <Button variant={variant} iconLeft={<ArrowLeft />} onClick={onBack} className={className}>
      {backLabel}
    </Button>
  );
}

/**
 * Retour app : Icon Button rond de 32 px, zone de clic invisible portée à 44 × 44 (minimum tactile iOS, re-review
 * du 22/10, point 29), même dessin que Navigation Header.
 * Lien si backHref, bouton si onBack.
 */
export function BackIconButton({
  backHref,
  onBack,
  backLabel,
  variant = "secondary",
  className,
}: TemplateBack & { backLabel: string; variant?: "secondary" | "outline"; className?: string }) {
  if (backHref !== undefined) {
    return (
      <IconButton
        asChild
        variant={variant}
        size="sm"
        aria-label={backLabel}
        icon={<ArrowLeft />}
        className={cn("before:-inset-1.5", className)}
      >
        <a href={backHref}>
          <ArrowLeft />
        </a>
      </IconButton>
    );
  }
  return (
    <IconButton
      variant={variant}
      size="sm"
      aria-label={backLabel}
      icon={<ArrowLeft />}
      onClick={onBack}
      className={cn("before:-inset-1.5", className)}
    />
  );
}

/** Liste plate des boutons : un fragment (<>…</>) est ouvert, pour que ses boutons comptent un par un. */
function flatten(nodes: ReactNode): ReactNode[] {
  return Children.toArray(nodes).flatMap((node) =>
    isValidElement(node) && node.type === Fragment
      ? flatten((node as ReactElement<{ children?: ReactNode }>).props.children)
      : [node],
  );
}

/** Boutons passés dans l'ordre du web (principal en dernier), remis dans l'ordre de l'app dans le code : Tab suit la pile. */
export function appOrder(actions: ReactNode) {
  // Clés refaites sur la liste plate : celles d'un fragment ouvert pourraient doubler celles de ses voisins.
  return flatten(actions)
    .map((node, index) => (isValidElement(node) ? cloneElement(node, { key: `action-${index}` }) : node))
    .reverse();
}

/** Logo du haut des templates web : le mot seul, petit (Figma). */
export function TemplateLogo({ className }: { className?: string }) {
  return <Logo mascotte={false} size="small" className={className} />;
}

/** Largeur de la colonne de contenu : 400 (Auth, Step avec illustration), 560 (Step), 970 (Offer). */
export type TemplateColumn = "narrow" | "wide" | "offer";

// Même largeur sur mobile : entre 400 et 768 px, le contenu ne s'étale pas et reste aligné sur le titre.
const columnWidth: Record<TemplateColumn, string> = {
  narrow: "max-w-100",
  wide: "max-w-140",
  offer: "max-w-242.5",
};

/**
 * Écran web d'un template. Mobile : logo en haut à gauche, colonne pleine largeur (marges de 16 px).
 * Desktop sans illustration : logo en haut à gauche, colonne centrée (verticalement si centered).
 * Desktop large avec illustration : deux moitiés, la colonne à gauche, le panneau à droite.
 */
export function WebScreen({
  column,
  centered = false,
  spacious = false,
  illustration,
  className,
  children,
}: {
  column: TemplateColumn;
  /** Colonne centrée verticalement sur desktop (Auth) ; sinon, sous le logo (Step, Offer). */
  centered?: boolean;
  /** 32 px entre les blocs sur desktop au lieu de 24 (Step, Offer : Figma). */
  spacious?: boolean;
  /** Panneau de droite, sur fond illustration, à partir de 1152 px. */
  illustration?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const split = isShown(illustration);
  return (
    <div className={cn("@container flex min-h-dvh w-full flex-col bg-background", className)}>
      <div className={cn("relative flex flex-1 flex-col", split && "@6xl:grid @6xl:grid-cols-2")}>
        <header className={cn("px-4 pt-4", (centered || split) && "@3xl:absolute @3xl:top-0 @3xl:left-0")}>
          <TemplateLogo />
        </header>
        <main
          className={cn(
            "flex min-w-0 flex-1 flex-col px-4 pt-8 pb-6 @3xl:items-center @3xl:px-6",
            // Centrée verticalement sur demande (centered) ou à côté d'un panneau d'illustration (décision du 21/10
            // au matin annulée le soir même : la colonne en haut était moins bien).
            centered || split ? "@3xl:justify-center @3xl:py-16" : "@3xl:pt-6 @3xl:pb-16",
          )}
        >
          <div
            className={cn(
              "mx-auto flex w-full flex-1 flex-col gap-6 @3xl:flex-none",
              spacious && "@3xl:gap-8",
              columnWidth[split ? "narrow" : column],
            )}
          >
            {children}
          </div>
        </main>
        {split && (
          <div className="hidden min-w-0 p-6 @6xl:flex">
            {/* Fond illustration : beige, qui suit le thème. L'enfant ne dépasse pas du panneau (image réduite, jamais rognée) ;
                une illustration composée à taille
                fixe passe par un cadre qui la met à l'échelle et remplit le panneau (size-full). */}
            <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-3xl bg-illustration text-illustration-foreground *:max-h-full *:max-w-full">
              {illustration}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
