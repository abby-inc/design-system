import type { ReactNode } from "react";
import { ActionBar } from "@/components/ui/action-bar";
import { NavigationHeader } from "@/components/ui/navigation-header";
import { PageHeader } from "@/components/ui/page-header";
import {
  appOrder,
  BackButton,
  hasBack,
  isShown,
  WebScreen,
  type TemplateBack,
  type TemplatePlatform,
} from "@/components/ui/templates/template-layout";
import { cn } from "@/lib/utils";

type StepTemplateProps = TemplateBack & {
  /** web : page du navigateur, qui suit la largeur de son conteneur. app : écran de l'app native (393 px). */
  platform?: TemplatePlatform;
  /** La question de l'étape (« Où en êtes-vous ? »), sans point final. */
  title: ReactNode;
  /** Une phrase qui dit ce qu'on attend ici. Facultative. */
  subtitle?: ReactNode;
  /**
   * Les boutons de l'étape, dans l'ordre du web : l'action principale en dernier (« Continuer »). Sur app, ils sont
   * remis dans l'ordre de l'app (principal en premier) et collés en bas. Le retour n'y va pas : backHref ou onBack.
   */
  actions?: ReactNode;
  /** App : action à droite de l'en-tête (« Passer »), un Icon Button ou un Button ghost. */
  headerActions?: ReactNode;
  /**
   * Web : panneau d'illustration à droite à partir de 1024 px ; la colonne passe alors à 400 px. Pas d'illustration
   * sur app.
   */
  illustration?: ReactNode;
  /** Le contenu de l'étape : un formulaire (Form, Field), une liste de choix (Item). */
  children: ReactNode;
  className?: string;
};

/**
 * Template d'une étape de parcours après la création du compte (profil, situation, recherche) : titre aligné à
 * gauche, contenu, boutons Précédent et Continuer. Le retour mène à l'étape précédente, écrite par l'écran.
 */
export function StepTemplate({
  platform = "web",
  title,
  subtitle,
  actions,
  headerActions,
  illustration,
  children,
  backHref,
  onBack,
  backLabel,
  className,
}: StepTemplateProps) {
  if (platform === "app") {
    // Figma Step / App : retour en haut à gauche, grand titre qui se replie dans la barre au défilement,
    // contenu, actions collées en bas.
    return (
      <div className={cn("flex min-h-dvh w-full flex-col bg-background", className)}>
        <NavigationHeader
          platform="app"
          type="stack"
          title={title}
          subtitle={subtitle}
          backHref={backHref}
          onBack={onBack}
          backLabel={backLabel ?? "Retour"}
          actions={headerActions}
        />
        <div className="flex flex-1 flex-col gap-6 px-4 pt-4 pb-4">{children}</div>
        {isShown(actions) && <ActionBar platform="app">{appOrder(actions)}</ActionBar>}
      </div>
    );
  }

  const back = { backHref, onBack, backLabel: backLabel ?? "Précédent" };
  const withBack = hasBack(back);
  return (
    <WebScreen column="wide" spacious illustration={illustration} className={className}>
      <PageHeader title={title} subtitle={subtitle} />
      {children}
      {(withBack || isShown(actions)) && (
        // Figma Step / Web : Précédent (Secondary) puis les actions, alignés à droite, sur web comme sur mobile.
        <ActionBar platform="web">
          {withBack && <BackButton {...back} variant="secondary" />}
          {actions}
        </ActionBar>
      )}
    </WebScreen>
  );
}
