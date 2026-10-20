import type { ComponentProps } from "react";
import { LOGO_ART } from "@/components/ui/logo-art";
import { cn } from "@/lib/utils";

const SIZES = {
  large: { mascotte: [110, 62], texte: [110, 44] },
  small: { mascotte: [62, 35], texte: [62, 25] },
} as const;

type LogoProps = Omit<ComponentProps<"svg">, "width" | "height" | "viewBox"> & {
  /** Avec la mascotte au-dessus du mot (défaut) ou le mot seul. */
  mascotte?: boolean;
  size?: "large" | "small";
  /** Nom lu par les lecteurs d'écran (défaut : « Abby »). Vide ("") quand le logo est décoratif. */
  alt?: string;
};

/**
 * Logo Abby. Asset de marque : jamais déformé. Le mot prend la couleur foreground (marine en clair, clair en
 * sombre, décision de Romain du 20/10) ; la mascotte garde ses couleurs.
 */
export function Logo({ mascotte = true, size = "large", alt = "Abby", className, ...props }: LogoProps) {
  const type = mascotte ? "mascotte" : "texte";
  const [width, height] = SIZES[size][type];
  const art = LOGO_ART[`${type}-${size}`];
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={art.viewBox}
      width={width}
      height={height}
      fill="none"
      {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })}
      className={cn("max-w-none shrink-0 text-foreground", className)}
      {...props}
    >
      {art.paths.map((path, index) => (
        <path key={index} d={path.d} fill={path.fill} />
      ))}
    </svg>
  );
}
