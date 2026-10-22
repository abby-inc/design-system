import type { ReactNode } from "react";
import { ActionBar } from "@/components/ui/action-bar";
import { PageHeader } from "@/components/ui/page-header";
import { appOrder, isShown, WebScreen, type TemplatePlatform } from "@/components/ui/templates/template-layout";
import { cn } from "@/lib/utils";

type SuccessTemplateProps = {
  /** web : page du navigateur, qui suit la largeur de son conteneur. app : écran de l'app native (393 px). */
  platform?: TemplatePlatform;
  /**
   * Le visuel de la réussite : une Mascotte (fier), une composition de Picto. App : plein cadre sur fond highlight
   * (rose), il prend la place laissée par le texte. Web : au-dessus du titre, sans fond. Décoratif.
   */
  visual?: ReactNode;
  /** Ce qui vient de réussir (« Tout est prêt », « Pro, c'est payé. »), centré. */
  title: ReactNode;
  /** Ce qui suit, en une phrase. Facultative. */
  subtitle?: ReactNode;
  /**
   * Les boutons, dans l'ordre du web : l'action principale en dernier (« Continuer »). Web : côte à côte, centrés
   * sous le texte. App : pleine largeur, en taille lg, collés en bas, principal en premier.
   */
  actions?: ReactNode;
  /** Un contenu en plus, sous le titre : un récapitulatif (liste d'Item), une mention. Facultatif. */
  children?: ReactNode;
  /**
   * Délai avant l'entrée du texte et des actions, en ms (défaut : 0). Pour laisser jouer l'animation du visuel
   * (700 ms pour « Tout est prêt »). Le texte monte de 8 px en fondu ; « réduire les animations » : fondu seul.
   */
  revealDelay?: number;
  className?: string;
};

/**
 * Template de réussite, en fin de parcours ou après un paiement : visuel, titre centré, une phrase, une action pour
 * continuer. Pas de retour : ce qui est fait est fait, l'écran mène à la suite.
 */
export function SuccessTemplate({
  platform = "web",
  visual,
  title,
  subtitle,
  actions,
  children,
  revealDelay = 0,
  className,
}: SuccessTemplateProps) {
  const header = <PageHeader align="center" title={title} subtitle={subtitle} />;
  // Le texte entre après le visuel : animate-rise-in (tokens.css) et son délai.
  const reveal = { className: "animate-rise-in", style: { animationDelay: `${revealDelay}ms` } };

  if (platform === "app") {
    // Figma Onboarding · App (fin) : visuel plein sur fond highlight, sous la barre d'état ; texte centré ; actions
    // collées en bas.
    return (
      <div className={cn("flex min-h-dvh w-full flex-col bg-background", className)}>
        {isShown(visual) && (
          <div className="relative flex min-h-60 flex-1 items-center justify-center overflow-hidden bg-highlight pt-[env(safe-area-inset-top)] text-highlight-foreground">
            {visual}
          </div>
        )}
        <div className={cn("flex flex-col", !isShown(visual) && "flex-1 justify-center", reveal.className)} style={reveal.style}>
          <div
            className={cn(
              "flex flex-col gap-6 px-4 pt-8",
              !isShown(actions) && "pb-[max(--spacing(4),env(safe-area-inset-bottom))]",
            )}
          >
            {header}
            {children}
          </div>
          {isShown(actions) && (
            <ActionBar platform="app" className="pt-6">
              {appOrder(actions)}
            </ActionBar>
          )}
        </div>
      </div>
    );
  }

  return (
    <WebScreen column="wide" centered className={className}>
      {/* Centré en hauteur dès le mobile : un écran de réussite n'a pas de contenu qui pousse vers le bas. */}
      <div className="flex flex-1 flex-col justify-center gap-6 @3xl:flex-none">
        {isShown(visual) && <div className="flex justify-center">{visual}</div>}
        <div className={cn("flex flex-col gap-6", reveal.className)} style={reveal.style}>
          {header}
          {children}
          {isShown(actions) && (
            <ActionBar platform="web" className="justify-center">
              {actions}
            </ActionBar>
          )}
        </div>
      </div>
    </WebScreen>
  );
}
