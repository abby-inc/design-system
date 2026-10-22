"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Eye, EyeOff, X } from "lucide-react";
import { inputVariants } from "@/components/ui/field-styles";
import { focusRing } from "@/components/ui/focus";
import { cn } from "@/lib/utils";

export { inputVariants };

type InputProps = Omit<ComponentProps<"input">, "size" | "prefix"> & {
  /** Valeur refusée : bordure et anneau rouges, et le champ est annoncé en erreur. Afficher un Hint qui dit quoi corriger. */
  invalid?: boolean;
  /** Icône lucide-react à gauche (recherche, e-mail…), en gris. */
  iconLeft?: ReactNode;
  /** Icône lucide-react à droite, décorative. Pour effacer le champ, utiliser clearable. */
  iconRight?: ReactNode;
  /** Bouton « Effacer » à droite, visible quand le champ n'est pas vide. */
  clearable?: boolean;
  /** Appelé après l'effacement ; obligatoire pour vider un champ contrôlé (value). */
  onClear?: () => void;
  /**
   * Mot de passe : le champ est masqué (type password) et un œil à droite affiche ou masque la saisie.
   * Remplace type. Garder autoComplete (« current-password » ou « new-password »).
   */
  revealable?: boolean;
  /** Texte fixe collé avant la saisie : « https:// », « +33 ». */
  prepend?: ReactNode;
  /** Texte fixe collé après la saisie : « € », « jours ». */
  append?: ReactNode;
  /** Classe du cadre (largeur…) ; className va au champ lui-même. */
  wrapperClassName?: string;
};

/** Champ de saisie d'une ligne : texte court, e-mail, nombre, montant. Dans un formulaire, toujours avec un libellé. */
export function Input({
  invalid = false,
  iconLeft,
  iconRight,
  prepend,
  append,
  clearable = false,
  onClear,
  revealable = false,
  wrapperClassName,
  className,
  ref,
  onChange,
  onFocus,
  ...props
}: InputProps) {
  const inner = useRef<HTMLInputElement | null>(null);
  const controlled = props.value !== undefined;
  const [filled, setFilled] = useState(() => String(props.defaultValue ?? "") !== "");
  const hasValue = controlled ? String(props.value ?? "") !== "" : filled;
  const showClear = clearable && hasValue && !props.disabled && !props.readOnly;
  const [revealed, setRevealed] = useState(false);
  // L'œil désigne le champ qu'il pilote (aria-controls) : un id est posé s'il n'y en a pas.
  const fallbackId = useId();
  const inputId = props.id ?? (revealable ? fallbackId : undefined);

  // Resynchronise « rempli » quand la valeur change sans saisie : remise à zéro du formulaire, autoremplissage.
  useEffect(() => {
    const node = inner.current;
    if (!node || controlled) return;
    const sync = () => setFilled(node.value !== "");
    sync();
    const form = node.form;
    // Un formulaire remis à zéro masque aussi le mot de passe.
    const onReset = () => setTimeout(() => {
      sync();
      setRevealed(false);
    });
    form?.addEventListener("reset", onReset);
    node.addEventListener("change", sync);
    return () => {
      form?.removeEventListener("reset", onReset);
      node.removeEventListener("change", sync);
    };
  }, [controlled]);

  function clear() {
    const node = inner.current;
    if (!node) return;
    if (!controlled) {
      // Setter natif + événement input : React voit le changement et appelle onChange.
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(node, "");
      node.dispatchEvent(new Event("input", { bubbles: true }));
    }
    onClear?.();
    node.focus();
  }

  return (
    <div
      className={cn(inputVariants({ invalid }), wrapperClassName)}
      // Un clic sur l'icône, le texte fixe ou la marge place le curseur dans le champ.
      onMouseDown={(event) => {
        const target = event.target as HTMLElement;
        if (target.closest("input, button")) return;
        event.preventDefault();
        inner.current?.focus();
      }}
    >
      {iconLeft}
      {prepend && <span className="shrink-0 text-muted-foreground">{prepend}</span>}
      <input
        ref={(node) => {
          inner.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        aria-invalid={invalid || undefined}
        id={inputId}
        className={cn(
          "min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed",
          // Edge ajoute son propre œil et sa croix : un seul de chaque, ceux du DS.
          "[&::-ms-clear]:hidden [&::-ms-reveal]:hidden",
          className,
        )}
        onChange={(event) => {
          setFilled(event.target.value !== "");
          onChange?.(event);
        }}
        onFocus={(event) => {
          // L'autoremplissage du navigateur ne déclenche pas toujours onChange.
          setFilled(event.target.value !== "");
          onFocus?.(event);
        }}
        {...props}
        {...(revealable && { type: revealed ? "text" : "password" })}
      />
      {showClear && (
        <button
          type="button"
          aria-label="Effacer"
          title="Effacer"
          onClick={clear}
          className={cn(
            "-m-1 shrink-0 cursor-pointer rounded-full p-1 transition-colors duration-fast hover:[&_svg]:text-foreground",
            // Zone de toucher de 44 × 44 px (26 px dessinés), sans changer le dessin. À gauche, elle s'arrête au bord
            // de la saisie : un appui sur la fin du texte place le curseur, il n'efface pas. Elle grandit donc vers la
            // droite, dans la marge du champ ; si un texte, une icône ou l'œil suit, elle s'arrête avant (34 px de large).
            "relative before:absolute before:top-1/2 before:-left-1 before:h-11 before:-translate-y-1/2",
            append || iconRight || revealable ? "before:-right-1" : "before:-right-3.5",
            focusRing,
          )}
        >
          <X aria-hidden />
        </button>
      )}
      {append && <span className="shrink-0 text-muted-foreground">{append}</span>}
      {iconRight}
      {/* L'œil tout à droite, après le texte fixe et l'icône (décision de Romain du 20/10). */}
      {revealable && (
        <button
          type="button"
          // Le nom dit ce que fait le bouton ; le focus reste dessus après le clic, pour basculer à nouveau.
          aria-label={revealed ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          title={revealed ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          aria-controls={inputId}
          disabled={props.disabled}
          onClick={(event) => {
            setRevealed(!revealed);
            // Safari ne donne pas le focus à un bouton cliqué : on le pose, pour basculer à nouveau au clavier.
            event.currentTarget.focus();
          }}
          className={cn(
            "-m-1 shrink-0 cursor-pointer rounded-full p-1 transition-colors duration-fast hover:[&_svg]:text-foreground disabled:cursor-not-allowed",
            focusRing,
          )}
        >
          {revealed ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
        </button>
      )}
    </div>
  );
}
