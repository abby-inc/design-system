import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const SIZES = {
  large: { mascotte: [110, 62], texte: [110, 44] },
  small: { mascotte: [62, 35], texte: [62, 25] },
} as const;

type LogoProps = Omit<ComponentProps<"img">, "src" | "width" | "height"> & {
  /** Avec la mascotte au-dessus du mot (défaut) ou le mot seul. */
  mascotte?: boolean;
  size?: "large" | "small";
};

/** Logo Abby. Asset de marque : ni recoloré, ni déformé. */
export function Logo({ mascotte = true, size = "large", alt = "Abby", className, ...props }: LogoProps) {
  const type = mascotte ? "mascotte" : "texte";
  const [width, height] = SIZES[size][type];
  return (
    // eslint-disable-next-line @next/next/no-img-element -- SVG statique, pas d'optimisation utile
    <img
      src={`/assets/logo/${type}-${size}.svg`}
      width={width}
      height={height}
      alt={alt}
      className={cn("max-w-none shrink-0", className)}
      {...props}
    />
  );
}
