"use client";

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { X } from "lucide-react";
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

  // Resynchronise « rempli » quand la valeur change sans saisie : remise à zéro du formulaire, autoremplissage.
  useEffect(() => {
    const node = inner.current;
    if (!node || controlled) return;
    const sync = () => setFilled(node.value !== "");
    sync();
    const form = node.form;
    const onReset = () => setTimeout(sync);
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
        className={cn(
          "min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed",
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
      />
      {showClear && (
        <button
          type="button"
          aria-label="Effacer"
          title="Effacer"
          onClick={clear}
          className={cn("-m-1 shrink-0 cursor-pointer rounded-full p-1 transition-colors duration-fast hover:[&_svg]:text-foreground", focusRing)}
        >
          <X aria-hidden />
        </button>
      )}
      {append && <span className="shrink-0 text-muted-foreground">{append}</span>}
      {iconRight}
    </div>
  );
}
