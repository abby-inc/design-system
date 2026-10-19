"use client";

import { Fragment, useState, type ComponentProps } from "react";
import { cn } from "@/lib/utils";

type InputOtpProps = Omit<
  ComponentProps<"input">,
  "value" | "defaultValue" | "onChange" | "type" | "maxLength" | "size" | "children"
> & {
  /** Nombre de chiffres, de 4 à 6 (6 par défaut) ; à 5 et 6, deux groupes séparés d'un tiret. Au-delà, tiendrait mal sur un téléphone. */
  length?: number;
  value?: string;
  defaultValue?: string;
  /** Appelé à chaque saisie, avec les chiffres seuls. */
  onValueChange?: (value: string) => void;
  /** Appelé dès que la dernière case est remplie : valider le code sans bouton. */
  onComplete?: (value: string) => void;
  /** Code refusé : les cases passent en rouge. Laisser le code saisi visible, avec un message qui dit quoi faire. */
  invalid?: boolean;
};

/**
 * Code à usage unique reçu par SMS ou e-mail, en cases. Un seul vrai champ, invisible, couvre les cases : les
 * lecteurs d'écran n'entendent qu'un champ, le téléphone propose le code reçu (one-time-code), et coller un code
 * remplit toutes les cases. Le focus avance seul ; Retour arrière efface le dernier chiffre.
 */
export function InputOtp({
  length: lengthProp = 6,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onComplete,
  invalid = false,
  disabled,
  className,
  onFocus,
  onBlur,
  onSelect,
  onPaste,
  ...props
}: InputOtpProps) {
  const length = Math.min(6, Math.max(4, lengthProp));
  const [inner, setInner] = useState(() => digits(defaultValue, length));
  const [focused, setFocused] = useState(false);
  const value = valueProp !== undefined ? digits(valueProp, length) : inner;
  // Case active : la suivante à remplir, ou la dernière quand tout est rempli.
  const active = Math.min(value.length, length - 1);
  const half = length > 4 ? Math.ceil(length / 2) : 0;

  function update(next: string) {
    if (valueProp === undefined) setInner(next);
    onValueChange?.(next);
    if (next.length === length && next !== value) onComplete?.(next);
  }

  return (
    <div className={cn("relative inline-flex w-fit max-w-full items-center gap-2", disabled && "opacity-disabled", className)}>
      <input
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern={`\\d{${length}}`}
        // Pas de maxLength : un code collé avec des espaces (« 123 456 ») serait coupé avant d'être nettoyé.
        spellCheck={false}
        value={value}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        // Invisible mais présent : il reçoit la frappe, le collage et le clic sur les cases.
        className="peer absolute inset-0 z-10 cursor-text text-label-lg text-transparent caret-transparent opacity-0 outline-none disabled:cursor-not-allowed"
        onChange={(event) => update(digits(event.target.value, length))}
        // Un code collé remplace tout ce qui est déjà saisi : pas de code mélangé après un nouveau SMS.
        onPaste={(event) => {
          onPaste?.(event);
          const pasted = digits(event.clipboardData.getData("text"), length);
          if (event.defaultPrevented || !pasted) return;
          event.preventDefault();
          update(pasted);
        }}
        onFocus={(event) => {
          setFocused(true);
          toEnd(event.currentTarget);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        // Le curseur reste après le dernier chiffre : on avance case par case, comme dans un vrai code.
        // Tout sélectionner (Cmd+A) reste possible, pour retaper le code d'un coup.
        onSelect={(event) => {
          const input = event.currentTarget;
          const all = input.selectionStart === 0 && input.selectionEnd === input.value.length && input.value.length > 0;
          if (!all) toEnd(input);
          onSelect?.(event);
        }}
        {...props}
      />
      {/* Les cases font 42 px et rétrécissent ensemble quand la place manque (colonne étroite, petit écran). */}
      {Array.from({ length }, (_, i) => {
        const isActive = focused && i === active;
        return (
          <Fragment key={i}>
            {half > 0 && i === half && <span aria-hidden className="h-0.5 w-2 shrink-0 rounded-full bg-muted-foreground" />}
            <span
              aria-hidden
              className={cn(
                "flex aspect-square w-10.5 min-w-0 shrink items-center justify-center rounded-[min(var(--radius-2xl),38%)] bg-background text-label-lg text-foreground transition-[box-shadow] duration-fast",
                "inset-ring inset-ring-input peer-enabled:peer-hover:inset-ring-input-hover",
                invalid && "inset-ring-destructive peer-enabled:peer-hover:inset-ring-destructive-hover",
                // Même halo que les autres champs, sur la case où va le prochain chiffre.
                isActive && "ring-[3px] ring-ring inset-ring-focus-border peer-hover:inset-ring-focus-border",
                isActive && invalid && "ring-ring-destructive inset-ring-destructive peer-hover:inset-ring-destructive",
              )}
            >
              {value[i] ??
                (isActive && (
                  <span className="h-4.5 w-px animate-pulse bg-foreground motion-reduce:animate-none" />
                ))}
            </span>
          </Fragment>
        );
      })}
    </div>
  );
}

function digits(text: string, length: number) {
  return text.replace(/\D/g, "").slice(0, length);
}

function toEnd(input: HTMLInputElement) {
  const end = input.value.length;
  if (input.selectionStart !== end || input.selectionEnd !== end) input.setSelectionRange(end, end);
}
