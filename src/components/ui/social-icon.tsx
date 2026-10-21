import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { assetSlug, type SocialIconName } from "@/components/ui/asset-names";

/**
 * Logos « Original » entièrement noirs ou gris foncé (ou noir et blanc) : invisibles sur fond sombre.
 * En thème sombre, on les passe en blanc, la déclinaison que leurs chartes prévoient. Les logos foncés mais
 * colorés (PayPal, Slack, Tumblr) gardent leur couleur : l'inverser trahirait la marque.
 */
const BLACK_LOGOS = new Set([
  "apple",
  "dprofile",
  "dzen",
  "github",
  "google-play",
  "medium",
  "notion",
  "patreon",
  "threads",
  "tiktok",
  "x-ex-twitter",
]);

type SocialIconProps = Omit<ComponentProps<"img">, "src"> & {
  name: SocialIconName;
  /** Original : couleurs de la marque. Neutral : version monochrome, qui prend la couleur du texte. */
  colors?: "original" | "neutral";
  /** Côté en px (24 dans le Figma). */
  size?: number;
};

/** Logo de plateforme sociale ou de fournisseur d'identité. Propriété de sa marque : ne pas recolorer. */
export function SocialIcon({ name, colors = "original", size = 24, alt, className, style, ...props }: SocialIconProps) {
  const slug = assetSlug(name);
  const src = `/assets/social/${slug}-${colors}.svg`;

  if (colors === "neutral") {
    // Monochrome : le dessin sert de masque, peint en currentColor → suit le texte et le thème.
    return (
      <span
        role="img"
        aria-label={alt ?? name}
        className={cn("inline-block max-w-none shrink-0 bg-current", className)}
        style={{
          width: size,
          height: size,
          mask: `url(${src}) center / contain no-repeat`,
          WebkitMask: `url(${src}) center / contain no-repeat`,
          ...style,
        }}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- SVG statique
    <img
      src={src}
      width={size}
      height={size}
      alt={alt ?? name}
      className={cn("max-w-none shrink-0", BLACK_LOGOS.has(slug) && "dark:invert", className)}
      style={style}
      {...props}
    />
  );
}
