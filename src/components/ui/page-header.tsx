import type { ComponentProps, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn, frTypo } from "@/lib/utils";

const pageHeaderVariants = cva("flex w-full flex-col gap-2", {
  variants: {
    // Left pour les étapes, Center pour l'accueil et la fin d'un parcours (Figma).
    align: {
      left: "items-start text-left",
      center: "items-center text-center",
    },
  },
  defaultVariants: { align: "left" },
});

type PageHeaderProps = Omit<ComponentProps<"div">, "title"> &
  VariantProps<typeof pageHeaderVariants> & {
    /** La question ou la promesse de l'écran, sans point final. */
    title: ReactNode;
    /** Une phrase qui dit pourquoi ou ce qui suit. Facultative. */
    subtitle?: ReactNode;
    /** Niveau du titre : h1 par défaut, un seul par écran. */
    as?: "h1" | "h2" | "h3";
  };

/**
 * Titre et sous-titre d'un écran de parcours (onboarding, auth, étape, succès).
 * Largeur portée par le parent : le texte passe à la ligne.
 */
export function PageHeader({ align, title, subtitle, as: Heading = "h1", className, ...props }: PageHeaderProps) {
  // Typographie française (frTypo) sur les textes passés en props.
  title = frTypo(title);
  subtitle = frTypo(subtitle);
  return (
    <div className={cn(pageHeaderVariants({ align }), className)} {...props}>
      <Heading className="text-heading-lg text-foreground">{title}</Heading>
      {subtitle ? <p className="text-body-md text-muted-foreground">{subtitle}</p> : null}
    </div>
  );
}
