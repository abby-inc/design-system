import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { assetSlug, type PaymentMethodName } from "@/components/ui/asset-names";

type PaymentIconProps = Omit<ComponentProps<"img">, "src" | "width" | "height"> & {
  name: PaymentMethodName;
  /** Hauteur en px ; la largeur suit le ratio 35 × 24 du Figma. */
  height?: number;
};

/** Logo de moyen de paiement ou de réseau de cartes. Propriété de sa marque : ne pas recolorer. */
export function PaymentIcon({ name, height = 24, alt, className, ...props }: PaymentIconProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- SVG statique
    <img
      src={`/assets/payment/${assetSlug(name)}.svg`}
      width={(height * 35) / 24}
      height={height}
      alt={alt ?? name}
      className={cn("max-w-none shrink-0", className)}
      {...props}
    />
  );
}
