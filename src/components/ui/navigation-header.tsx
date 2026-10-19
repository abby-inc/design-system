"use client";

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { cn, frTypo } from "@/lib/utils";

type NavigationHeaderProps = Omit<ComponentProps<"header">, "title"> & {
  /** app : écran mobile (393 px). web : en-tête de page desktop, qui passe à la ligne quand la place manque. */
  platform?: "app" | "web";
  /**
   * App : principal (page d'un onglet : grand titre et actions sur une ligne, sans retour) · stack (page
   * empilée : barre retour + actions, grand titre dessous qui se replie dans la barre au défilement).
   * Web : principal (icône, titre, actions) · secondary (lien Retour au-dessus du titre).
   */
  type?: "principal" | "stack" | "secondary";
  /** Le nom de la page (« Factures »), pas une phrase. */
  title: ReactNode;
  /** Un complément utile (« 12 en attente »), sous le grand titre. Absent en stack compact. */
  subtitle?: ReactNode;
  /** Web principal : icône avant le titre (lucide, 24 px). */
  icon?: ReactNode;
  /** Actions à droite : Icon Button sur app, Button sur web. Lues après le titre. */
  actions?: ReactNode;
  /** Retour : lien (href) ou action (onBack). En stack et web secondary ; jamais en app principal. */
  backHref?: string;
  onBack?: () => void;
  /** Nom du retour, lu par les lecteurs d'écran sur app, affiché sur web (défaut : « Retour »). */
  backLabel?: string;
  /** App stack : remplace le retour par un autre bouton à gauche (la croix d'une Modal Stack). */
  leading?: ReactNode;
  /** App stack : barre seule, titre centré, sans grand titre ni repli (en-tête d'une Modal Stack). */
  compact?: boolean;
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
  compact = false,
  as: Heading = "h1",
  className,
  ...props
}: NavigationHeaderProps) {
  // Typographie française (frTypo) sur les textes passés en props.
  title = frTypo(title);
  subtitle = frTypo(subtitle);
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
    const left = (
      <div className={cn("flex min-h-8 min-w-8 items-center", leading != null && touchChildren)}>{leading ?? back}</div>
    );
    const right = (
      <div className={cn("flex min-h-8 min-w-8 items-center justify-end gap-2", touchChildren)}>{actions}</div>
    );
    if (compact) {
      return (
        <header className={cn(barGrid, className)} {...props}>
          {left}
          <Heading className="text-center text-label-lg break-words text-foreground">{title}</Heading>
          {right}
        </header>
      );
    }
    return (
      <CollapsingStack
        left={left}
        right={right}
        title={title}
        subtitle={subtitleNode}
        Heading={Heading}
        className={className}
        {...props}
      />
    );
  }

  if (platform === "app") {
    // Page d'un onglet : grand titre et actions sur la même ligne, sans retour. Actions centrées sur la ligne
    // du titre (36 px), pas sur le bloc titre + sous-titre.
    return (
      <header
        className={cn(
          "flex w-full items-start gap-4 bg-background px-4 pt-[calc(--spacing(2)+env(safe-area-inset-top))] pb-2",
          className,
        )}
        {...props}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <Heading className="text-heading-lg text-foreground">{title}</Heading>
          {subtitleNode}
        </div>
        {actions && <div className={cn("flex h-9 shrink-0 items-center gap-2", touchChildren)}>{actions}</div>}
      </header>
    );
  }

  if (type === "secondary") {
    // Web secondary : comme le stack app. Retour et actions dans la barre du haut, grand titre dessous, qui se
    // replie au centre de la barre au défilement.
    return (
      <CollapsingStack
        platform="web"
        left={<div className="flex items-center">{back}</div>}
        right={actions ? <div className="flex items-center justify-end gap-3">{actions}</div> : <div />}
        title={title}
        subtitle={subtitleNode}
        Heading={Heading}
        className={className}
        {...props}
      />
    );
  }

  // Web principal : la rangée passe à la ligne quand la place manque, les actions sous le titre.
  return (
    <header className={cn("flex w-full flex-col items-start gap-2", className)} {...props}>
      <div className="flex w-full flex-wrap items-start gap-4">
        <div className="flex min-w-60 flex-1 flex-col gap-1">
          <div className="flex items-center gap-2">
            {icon && (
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
// le stack compact et la barre du stack, pour que le titre replié tombe exactement à la même place.
const barColumns =
  "grid w-full grid-cols-[minmax(max-content,1fr)_minmax(0,auto)_minmax(max-content,1fr)] items-center gap-4 bg-background";
const barGrid = cn(barColumns, "px-4 pt-[calc(--spacing(2)+env(safe-area-inset-top))] pb-2");

// Barre et grand titre du stack, par plateforme : app (marges du téléphone, zone sûre) ou web (dans la page).
const stackStyles = {
  app: { bar: barGrid, title: "px-4 pt-1 pb-2" },
  web: { bar: cn(barColumns, "py-2"), title: "pb-2" },
} as const;

/**
 * Stack (app stack et web secondary), comme iOS : une barre collante (retour, petit titre, actions) et le grand titre dessous, qui
 * défile avec la page. Quand le grand titre passe sous la barre, le petit titre apparaît au centre et un dégradé
 * fond le contenu sous la barre. Au retour en haut, l'inverse.
 * Ordre de lecture : retour, actions, titre. Le petit titre est caché aux lecteurs d'écran : le grand titre
 * reste le seul titre de la page.
 */
function CollapsingStack({
  platform = "app",
  left,
  right,
  title,
  subtitle,
  Heading,
  className,
  ...props
}: Omit<ComponentProps<"header">, "title"> & {
  platform?: "app" | "web";
  left: ReactNode;
  right: ReactNode;
  title: ReactNode;
  subtitle: ReactNode;
  Heading: "h1" | "h2" | "h3";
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
          stackStyles[platform].bar,
          // Replié : un dégradé du fond vers le transparent, sous la barre, fond le contenu qui passe dessous.
          "sticky top-0 z-sticky",
          "after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-6 after:bg-linear-to-b after:from-background after:to-transparent",
          "after:transition-opacity after:duration-fast after:ease-out motion-reduce:after:transition-none",
          collapsed ? "after:opacity-100" : "after:opacity-0",
          className,
        )}
      >
        {left}
        <span
          aria-hidden
          className={cn(
            "text-center text-label-lg break-words text-foreground transition-[opacity,translate] duration-fast ease-out motion-reduce:translate-y-0 motion-reduce:transition-none",
            collapsed ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-1 opacity-0",
          )}
        >
          {title}
        </span>
        {right}
      </div>
      <div ref={titleRef} className={cn("flex flex-col gap-1 bg-background", stackStyles[platform].title)}>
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
