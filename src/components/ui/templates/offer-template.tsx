import type { ReactNode } from "react";
import { ActionBar } from "@/components/ui/action-bar";
import { PageHeader } from "@/components/ui/page-header";
import {
  appOrder,
  BackButton,
  BackIconButton,
  hasBack,
  isShown,
  WebScreen,
  type TemplateBack,
  type TemplatePlatform,
} from "@/components/ui/templates/template-layout";
import { cn, frTypo } from "@/lib/utils";

type OfferTemplateProps = TemplateBack & {
  /** web : page du navigateur, qui suit la largeur de son conteneur. app : écran de l'app native (393 px). */
  platform?: TemplatePlatform;
  /** Première ligne du titre, en Averta (« Pendant 14 jours, »). */
  title: ReactNode;
  /** Seconde ligne, en typo de marque italique (« le meilleur d'Abby, offert. »). Facultative. */
  titleAccent?: ReactNode;
  /**
   * Les boutons de l'offre, dans l'ordre du web : l'action principale en dernier (« Activer »). Desktop : en haut à
   * droite, à côté du titre. Mobile et app : collés en bas, pleine largeur, principal en premier.
   */
  actions?: ReactNode;
  /**
   * Les blocs de l'offre (Card, Testimonial). Desktop : trois colonnes égales, un bloc par colonne (une colonne
   * peut empiler plusieurs Card dans un div). Mobile et app : les uns sous les autres.
   */
  children: ReactNode;
  className?: string;
};

/**
 * Template de l'offre en fin de parcours : titre de marque sur deux lignes, blocs de l'offre sur trois colonnes,
 * actions à côté du titre. Pas de prix sur cet écran : le paiement a son propre template (Paywall).
 */
export function OfferTemplate({
  platform = "web",
  title,
  titleAccent,
  actions,
  children,
  backHref,
  onBack,
  backLabel,
  className,
}: OfferTemplateProps) {
  const back = { backHref, onBack };
  const withBack = hasBack(back);
  const header = (
    <PageHeader
      title={
        // Plus grand que le titre de Page Header (heading-lg) à partir de 768 px : display-lg, et la ligne de marque
        // en brand-lg italique, comme le Figma. Page Header n'a pas de grande taille (audit DS, point 24).
        <>
          <span className="block @3xl:text-display-lg">{frTypo(title)}</span>
          {/* Espace entre les deux lignes : le titre se lit « jours, le meilleur », pas « jours,le ». */}
          {titleAccent != null && (
            <>
              {" "}
              <span className="block font-brand font-black italic @3xl:text-brand-lg">{frTypo(titleAccent)}</span>
            </>
          )}
        </>
      }
    />
  );

  if (platform === "app") {
    // Figma Offer / App : pas de logo ; titre, blocs, actions collées en bas. Retour seulement s'il est donné.
    return (
      <div className={cn("flex min-h-dvh w-full flex-col bg-background", className)}>
        {withBack && (
          <div className="flex min-h-8 shrink-0 items-center px-4 pt-[calc(--spacing(2)+env(safe-area-inset-top))] pb-2">
            <BackIconButton {...back} backLabel={backLabel ?? "Retour"} />
          </div>
        )}
        <div
          className={cn(
            "flex flex-1 flex-col gap-4 px-4 pb-4",
            withBack ? "pt-4" : "pt-[calc(--spacing(6)+env(safe-area-inset-top))]",
          )}
        >
          {header}
          {children}
        </div>
        {isShown(actions) && <ActionBar platform="app">{appOrder(actions)}</ActionBar>}
      </div>
    );
  }

  const webBack = withBack && <BackButton {...back} backLabel={backLabel ?? "Précédent"} variant="ghost" />;
  return (
    <WebScreen column="offer" spacious className={className}>
      {/* Desktop : titre à gauche, actions à droite, alignées sur la dernière ligne du titre. Si le titre et les
          actions ne tiennent pas sur une ligne, les actions passent dessous, à droite : le titre ne se coupe pas. */}
      <div className="flex flex-col gap-6 @3xl:flex-row @3xl:flex-wrap @3xl:items-end">
        <div className="min-w-0">{header}</div>
        {(withBack || isShown(actions)) && (
          <ActionBar platform="web" className="ml-auto hidden shrink-0 @3xl:flex">
            {webBack}
            {actions}
          </ActionBar>
        )}
      </div>
      <div className="flex flex-col gap-4 @3xl:grid @3xl:grid-cols-3">{children}</div>
      {(withBack || isShown(actions)) && (
        // Mobile : actions collées en bas, pleine largeur, comme sur app ; Précédent en dernier.
        <ActionBar platform="app" className="-mx-4 mt-auto -mb-6 *:whitespace-normal @3xl:hidden">
          {appOrder(actions)}
          {webBack}
        </ActionBar>
      )}
    </WebScreen>
  );
}
