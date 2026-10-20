import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/utils";

// Logo de l'onboarding, lisible dans les deux thèmes. Le Logo du DS est un asset marine fixe (illisible en sombre) :
// en thème sombre, le mot est rendu en masque CSS, couleur foreground (sans la mascotte, multicolore). Composant
// local, à reporter dans le DS (audit DS, point 8 : déclinaison du logo pour le thème sombre).
const TAILLES = { small: "h-6.25 w-15.5", large: "h-11 w-27.5" } as const;

type LogoAbbyProps = {
  size?: "small" | "large";
  /** Avec la mascotte au-dessus du mot (paywall), en thème clair seulement. */
  mascotte?: boolean;
  className?: string;
};

export function LogoAbby({ size = "small", mascotte = false, className }: LogoAbbyProps) {
  return (
    <>
      <Logo mascotte={mascotte} size={size} className={cn("dark:hidden", className)} />
      <span
        role="img"
        aria-label="Abby"
        className={cn(
          "hidden shrink-0 bg-foreground dark:block",
          TAILLES[size],
          size === "small"
            ? "[mask:url(/assets/logo/texte-small.svg)_center/contain_no-repeat]"
            : "[mask:url(/assets/logo/texte-large.svg)_center/contain_no-repeat]",
          className,
        )}
      />
    </>
  );
}
