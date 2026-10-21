import type { ReactNode } from "react";
import { Logo } from "@/components/ui/logo";
import { PageHeader } from "@/components/ui/page-header";
import {
  BackButton,
  BackIconButton,
  hasBack,
  isShown,
  WebScreen,
  type TemplateBack,
  type TemplatePlatform,
} from "@/components/ui/templates/template-layout";
import { cn } from "@/lib/utils";

// Bouton posé sur le fond illustration : fond et texte fixes (clair dans les deux thèmes), comme le panneau.
const onIllustration =
  "[--color-background:var(--color-media-foreground)] [--color-foreground:var(--color-illustration-foreground)] [--color-card-hover:var(--color-media-foreground)]";

type AuthTemplateProps = TemplateBack & {
  /** web : page du navigateur, qui suit la largeur de son conteneur. app : écran de l'app native (393 px). */
  platform?: TemplatePlatform;
  /** Le titre de l'écran (« Démarrez maintenant »), centré. */
  title: ReactNode;
  /** Une phrase de réassurance sous le titre. Facultative. */
  subtitle?: ReactNode;
  /**
   * Panneau d'illustration : à droite à partir de 1024 px sur web, en haut de l'écran sur app. Une image ou une
   * Mascotte, posée sur le fond illustration (clair dans les deux thèmes). Absent : colonne seule, centrée.
   */
  illustration?: ReactNode;
  /**
   * App : hauteur du panneau d'illustration (décision du 21/10). content (défaut) : à la hauteur de l'image, pour un
   * écran avec formulaire (le bouton reste visible clavier ouvert). half : la moitié de l'écran, pour un accueil
   * sans champ (boutons de connexion seulement), comme le Figma.
   */
  illustrationSize?: "content" | "half";
  /** Le corps : un Auth Form (connexion tierce, champs, envoi, bascule, mention légale). */
  children: ReactNode;
  className?: string;
};

/**
 * Template des écrans d'inscription, de connexion et de mot de passe : logo, titre centré, Auth Form dans une
 * colonne de 400 px, illustration facultative. Le retour, quand il existe, mène à une destination explicite.
 */
export function AuthTemplate({
  platform = "web",
  title,
  subtitle,
  illustration,
  illustrationSize = "content",
  children,
  backHref,
  onBack,
  backLabel = "Retour",
  className,
}: AuthTemplateProps) {
  const back = { backHref, onBack, backLabel };
  const header = <PageHeader align="center" title={title} subtitle={subtitle} />;

  if (platform === "app") {
    return (
      <div className={cn("flex min-h-dvh w-full flex-col bg-background", className)}>
        {isShown(illustration) ? (
          // Figma Auth / App : panneau plein cadre en haut, retour, grand logo, puis l'illustration.
          <div
            className={cn(
              "flex shrink-0 flex-col gap-4 bg-illustration px-4 pt-[calc(--spacing(2)+env(safe-area-inset-top))] pb-6 text-illustration-foreground",
              illustrationSize === "half" && "min-h-[50dvh]",
            )}
          >
            {/* Outline : le gris de Secondary disparaît sur le fond illustration. Toujours clair, comme son panneau
                (décision du 21/10) : les couleurs du thème clair sont reposées sur le bouton, même en sombre. */}
            <div className="flex min-h-8 items-center">
              {hasBack(back) && <BackIconButton {...back} variant="outline" className={onIllustration} />}
            </div>
            <Logo mascotte={false} className="text-illustration-foreground" />
            <div className={cn("flex justify-center", illustrationSize === "half" && "flex-1 items-center")}>
              {illustration}
            </div>
          </div>
        ) : (
          hasBack(back) && (
            <div className="flex min-h-8 shrink-0 items-center px-4 pt-[calc(--spacing(2)+env(safe-area-inset-top))] pb-2">
              <BackIconButton {...back} />
            </div>
          )
        )}
        <div
          className={cn(
            "flex flex-1 flex-col gap-6 px-4 pt-6 pb-[max(--spacing(4),env(safe-area-inset-bottom))]",
            // Rien au-dessus (ni panneau ni retour) : le titre descend sous la barre d'état.
            !isShown(illustration) && !hasBack(back) && "pt-[calc(--spacing(6)+env(safe-area-inset-top))]",
          )}
        >
          {header}
          {children}
        </div>
      </div>
    );
  }

  return (
    <WebScreen column="narrow" illustration={illustration} className={className}>
      {hasBack(back) && (
        // Au-dessus du titre, aligné sur le bord de la colonne : la flèche tombe sur le bord gauche du formulaire.
        <BackButton {...back} variant="ghost" className="-ml-2 max-w-full self-start px-2 text-left whitespace-normal" />
      )}
      {header}
      {children}
    </WebScreen>
  );
}
