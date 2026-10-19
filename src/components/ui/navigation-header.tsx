"use client";

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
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
    return (
      <header
        className={cn(
          barGrid,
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
      <AppPrincipal
        back={back}
        title={title}
        subtitle={subtitleNode}
        actions={actions}
        Heading={Heading}
        className={className}
        touchChildren={touchChildren}
        {...props}
      />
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

// Titre centré : deux colonnes latérales de même largeur (au moins la place de leurs boutons). Partagé par
// stack et par la barre de app principal, pour que le titre replié tombe exactement à la place du titre stack.
const barGrid =
  "grid w-full grid-cols-[minmax(max-content,1fr)_minmax(0,auto)_minmax(max-content,1fr)] items-center gap-4 bg-background px-4 pt-[calc(--spacing(2)+env(safe-area-inset-top))] pb-2";

/**
 * App principal, comme iOS : une barre collante (retour, petit titre, actions) et le grand titre dessous, qui
 * défile avec la page. Quand le grand titre passe sous la barre, la barre devient une barre stack : le petit
 * titre apparaît au centre et un filet la sépare du contenu. Au retour en haut, l'inverse.
 * Ordre de lecture : retour, actions, titre (comme iOS). Le petit titre est caché aux lecteurs d'écran : le
 * grand titre reste le seul titre de la page.
 */
function AppPrincipal({
  back,
  title,
  subtitle,
  actions,
  Heading,
  className,
  touchChildren,
  ...props
}: Omit<ComponentProps<"header">, "title"> & {
  back: ReactNode;
  title: ReactNode;
  subtitle: ReactNode;
  actions: ReactNode;
  Heading: "h1" | "h2" | "h3";
  touchChildren: string;
}) {
  const barRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const bar = barRef.current;
    const titleBlock = titleRef.current;
    if (!bar || !titleBlock) return;
    const root = scrollParent(titleBlock);
    // Replié quand le grand titre est entièrement passé sous la barre (et pas quand il est plus bas, hors écran).
    const observer = new IntersectionObserver(
      ([entry]) => {
        const top = entry.rootBounds?.top ?? 0;
        setCollapsed(!entry.isIntersecting && entry.boundingClientRect.top < top + bar.offsetHeight);
      },
      { root, rootMargin: `-${bar.offsetHeight}px 0px 0px 0px` },
    );
    observer.observe(titleBlock);
    return () => observer.disconnect();
  }, []);

  return (
    // contents : la barre colle au conteneur qui défile, pas à l'en-tête lui-même (sinon elle partirait avec lui).
    <header data-state={collapsed ? "collapsed" : "expanded"} className="contents" {...props}>
      <div
        ref={barRef}
        className={cn(
          barGrid,
          "sticky top-0 z-sticky transition-[box-shadow] duration-fast ease-out motion-reduce:transition-none",
          collapsed && "shadow-[inset_0_-1px_0_var(--color-border)]",
        )}
      >
        <div className="flex min-h-8 min-w-8 items-center">{back}</div>
        <span
          aria-hidden
          className={cn(
            "text-center text-label-lg break-words text-foreground transition-[opacity,translate] duration-fast ease-out motion-reduce:translate-y-0 motion-reduce:transition-none",
            collapsed ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-1 opacity-0",
          )}
        >
          {title}
        </span>
        <div className={cn("flex min-h-8 min-w-8 items-center justify-end gap-2", touchChildren)}>{actions}</div>
      </div>
      <div ref={titleRef} className={cn("flex flex-col gap-1 bg-background px-4 pt-1 pb-2", className)}>
        <Heading className="text-heading-lg text-foreground">{title}</Heading>
        {subtitle}
      </div>
    </header>
  );
}

/** Premier ancêtre qui défile verticalement ; null : la fenêtre. */
function scrollParent(node: HTMLElement): HTMLElement | null {
  for (let el = node.parentElement; el; el = el.parentElement) {
    const { overflowY } = getComputedStyle(el);
    if ((overflowY === "auto" || overflowY === "scroll") && el.scrollHeight > el.clientHeight) return el;
  }
  return null;
}
