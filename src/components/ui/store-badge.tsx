import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { assetSlug, STORE_SIZES, type StoreName } from "@/components/ui/asset-names";

type StoreBadgeProps = Omit<ComponentProps<"img">, "src" | "width" | "height"> & {
  store: StoreName;
  /** Black : badge officiel plein. Outline : version contour. */
  variant?: "black" | "outline";
};

/** Badge de téléchargement d'un store, dans sa déclinaison officielle. Ne pas recomposer. */
export function StoreBadge({ store, variant = "black", alt, className, ...props }: StoreBadgeProps) {
  const [width, height] = STORE_SIZES[store];
  return (
    // eslint-disable-next-line @next/next/no-img-element -- SVG statique
    <img
      src={`/assets/store/${assetSlug(store)}-${variant}.svg`}
      width={width}
      height={height}
      alt={alt ?? `Disponible sur ${store}`}
      className={cn("max-w-none shrink-0", className)}
      {...props}
    />
  );
}
