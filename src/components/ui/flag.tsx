import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { assetSlug, type FlagName } from "@/components/ui/asset-names";

type FlagProps = Omit<ComponentProps<"img">, "src"> & {
  name: FlagName;
  /** Côté en px (24 dans le Figma). */
  size?: number;
};

/** Drapeau rond, pour les sélecteurs de pays et les indicatifs téléphoniques. */
export function Flag({ name, size = 24, alt, className, ...props }: FlagProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- SVG statique
    <img
      src={`/assets/flag/${assetSlug(name)}.svg`}
      width={size}
      height={size}
      alt={alt ?? name}
      className={cn("max-w-none shrink-0", className)}
      {...props}
    />
  );
}
