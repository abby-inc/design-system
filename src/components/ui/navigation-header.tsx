import type { ComponentProps, ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/lib/utils";

type NavigationHeaderProps = Omit<ComponentProps<"header">, "title"> & {
  /** app : écran mobile (393 px). web : en-tête de page desktop, qui passe à la ligne quand la place manque. */
  platform?: "app" | "web";
  /**
   * App : principal (grand titre, actions) · stack (retour, titre centré, action à droite).
   * Web : principal (icône, titre, actions) · secondary (lien Retour au-dessus du titre).
   */
  type?: "principal" | "stack" | "secondary";
  /** Le nom de la page (« Factures »), pas une phrase. */
  title: ReactNode;
  /** Un complément utile (« 12 en attente »). Absent en stack. */
  subtitle?: ReactNode;
  /** Web principal : icône avant le titre (lucide, 24 px). */
  icon?: ReactNode;
  /** Actions à droite : Icon Button sur app, Button sur web. Lues après le titre. */
  actions?: ReactNode;
  /** Retour : lien (href) ou action (onBack). Toujours là en stack et web secondary, facultatif en app principal. */
  backHref?: string;
  onBack?: () => void;
  /** Nom du retour, lu par les lecteurs d'écran sur app, affiché sur web (défaut : « Retour »). */
  backLabel?: string;
  /** App stack : remplace le retour par un autre bouton à gauche (la croix d'une Modal Stack). */
  leading?: ReactNode;
  /** Niveau du titre : h1 par défaut, un seul par page. */
  as?: "h1" | "h2" | "h3";
};

/** En-tête d'une page de l'application : situe la page et porte la navigation (retour, actions). */
export function NavigationHeader({
  platform = "app",
  type = "principal",
  title,
  subtitle,
  icon,
  actions,
  backHref,
  onBack,
  backLabel = "Retour",
  leading,
  as: Heading = "h1",
  className,
  ...props
}: NavigationHeaderProps) {
  const hasBack = backHref !== undefined || onBack !== undefined;
  // App : boutons ronds de 32 px dessinés, zone de clic invisible portée à 40 × 44 (doigt), sans chevaucher
  // le bouton voisin (écart de 8 px).
  const touch = "relative before:absolute before:-inset-x-1 before:-inset-y-1.5";
  const touchChildren =
    "[&>*]:relative [&>*]:before:absolute [&>*]:before:-inset-x-1 [&>*]:before:-inset-y-1.5";

  // Retour : Icon Button rond sur app, bouton « Retour » discret sur web. Sur web, -ml-2 compense le padding :
  // la flèche s'aligne sur le bord gauche du titre (alignement optique), le fond au survol déborde à gauche.
  const back = !hasBack ? null : platform === "app" ? (
    backHref !== undefined ? (
      <IconButton asChild variant="secondary" size="sm" aria-label={backLabel} icon={<ArrowLeft />} className={touch}>
        <a href={backHref}>
          <ArrowLeft />
        </a>
      </IconButton>
    ) : (
      <IconButton
        variant="secondary"
        size="sm"
        aria-label={backLabel}
        icon={<ArrowLeft />}
        onClick={onBack}
        className={touch}
      />
    )
  ) : backHref !== undefined ? (
    <Button asChild variant="ghost" className="-ml-2 px-2" iconLeft={<ArrowLeft />}>
      <a href={backHref}>{backLabel}</a>
    </Button>
  ) : (
    <Button variant="ghost" className="-ml-2 px-2" iconLeft={<ArrowLeft />} onClick={onBack}>
      {backLabel}
    </Button>
  );

  const subtitleNode = subtitle && <p className="text-body-sm text-muted-foreground">{subtitle}</p>;

  if (platform === "app" && type === "stack") {
    // Titre centré : deux colonnes latérales de même largeur (au moins la place de leurs boutons).
    return (
      <header
        className={cn(
          "grid w-full grid-cols-[minmax(max-content,1fr)_minmax(0,auto)_minmax(max-content,1fr)] items-center gap-4 bg-background px-4 pt-[calc(--spacing(2)+env(safe-area-inset-top))] pb-2",
          className,
        )}
        {...props}
      >
        <div className={cn("flex min-h-8 min-w-8 items-center", leading != null && touchChildren)}>
          {leading ?? back}
        </div>
        <Heading className="text-center text-label-lg break-words text-foreground">{title}</Heading>
        <div className={cn("flex min-h-8 min-w-8 items-center justify-end gap-2", touchChildren)}>{actions}</div>
      </header>
    );
  }

  if (platform === "app") {
    return (
      <header
        className={cn(
          "flex w-full flex-col gap-3 bg-background px-4 pt-[calc(--spacing(2)+env(safe-area-inset-top))] pb-2",
          className,
        )}
        {...props}
      >
        {/*
          Avec un retour : retour et actions partagent la rangée du haut (la future barre stack quand le titre
          défile), le grand titre dessous. Sans retour : actions centrées sur la ligne du titre (36 px).
          Grille : l'ordre de lecture reste retour, titre, actions, quel que soit le placement.
        */}
        <div
          className={cn(
            "grid grid-cols-[minmax(0,1fr)_auto] gap-x-4",
            back ? "gap-y-3 [grid-template-areas:'back_actions'_'title_title']" : "[grid-template-areas:'title_actions']",
          )}
        >
          {back && <div className="flex items-center [grid-area:back]">{back}</div>}
          <div className="flex min-w-0 flex-col gap-1 [grid-area:title]">
            <Heading className="text-heading-lg text-foreground">{title}</Heading>
            {subtitleNode}
          </div>
          {actions && (
            <div
              className={cn(
                "flex shrink-0 items-center gap-2 [grid-area:actions]",
                back ? "self-center" : "h-9 self-start",
                touchChildren,
              )}
            >
              {actions}
            </div>
          )}
        </div>
      </header>
    );
  }

  // Web : la rangée passe à la ligne quand la place manque, les actions sous le titre.
  return (
    <header className={cn("flex w-full flex-col items-start gap-2", className)} {...props}>
      {type === "secondary" && back}
      <div className="flex w-full flex-wrap items-start gap-4">
        <div className="flex min-w-60 flex-1 flex-col gap-1">
          <div className="flex items-center gap-2">
            {type === "principal" && icon && (
              <span className="flex shrink-0 text-foreground [&_svg]:icon-xl" aria-hidden>
                {icon}
              </span>
            )}
            <Heading className="min-w-0 flex-1 text-heading-lg text-foreground">{title}</Heading>
          </div>
          {subtitleNode}
        </div>
        {/* Boutons de 42 px centrés sur la ligne du titre (36 px) : 3 px de chaque côté, comme en app. */}
        {actions && <div className="-my-0.75 flex shrink-0 flex-wrap items-center gap-3">{actions}</div>}
      </div>
    </header>
  );
}
