import type { ComponentProps, ReactNode } from "react";
import { cn, frTypo } from "@/lib/utils";

type TestimonialProps = Omit<ComponentProps<"figure">, "children"> & {
  /** La citation, sans guillemets : le composant les ajoute. Courte, vraie, au présent. */
  quote: ReactNode;
  /** Auteur et métier (« Camille Martin, graphiste »). */
  author: ReactNode;
  /** Photo de fond (URL). Décorative : la citation porte le sens. Sans photo, fond marine. */
  image?: string;
  /**
   * Point de la photo qui reste visible quand le cadre la recadre (CSS object-position) : « center » par défaut,
   * « 50% 20% » pour garder un visage placé en haut. À régler photo par photo.
   */
  imagePosition?: string;
};

/**
 * Un témoignage sur photo, pour rassurer (écran d'offre, illustration d'Auth). Se redimensionne : la photo et le
 * dégradé suivent. Proportions du Figma (368 × 427) par défaut, à régler par className : aspect-* ou
 * aspect-auto min-h-*, jamais une hauteur fixe (h-*), qui couperait une citation longue.
 * Couleurs media-* : identiques en clair et en sombre, la photo ne change pas avec le thème.
 */
export function Testimonial({ quote, author, image, imagePosition, className, ...props }: TestimonialProps) {
  // Typographie française (frTypo) sur les textes passés en props.
  quote = frTypo(quote);
  author = frTypo(author);
  return (
    <figure
      data-slot="testimonial"
      className={cn(
        "relative isolate flex aspect-[368/427] w-full min-w-0 flex-col justify-end gap-3 overflow-hidden rounded-2xl bg-media-fallback p-6 text-media-foreground",
        className,
      )}
      {...props}
    >
      {image && (
        // eslint-disable-next-line @next/next/no-img-element -- photo fournie par l'écran, taille inconnue
        <img
          src={image}
          alt=""
          loading="lazy"
          decoding="async"
          style={imagePosition ? { objectPosition: imagePosition } : undefined}
          className="absolute inset-0 -z-10 size-full object-cover"
        />
      )}
      {/* Dégradé du Figma : noir à 5 % en haut, plein en bas, qui assombrit le bas du cadre, là où se pose le texte. */}
      <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-b from-media-scrim/5 to-media-scrim" />
      <blockquote className="font-brand text-brand-md italic break-words">
        «&nbsp;{quote}&nbsp;»
      </blockquote>
      <figcaption className="text-label-sm break-words">{author}</figcaption>
    </figure>
  );
}
