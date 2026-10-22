"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps } from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { ChevronDown } from "lucide-react";
import type { FlagName } from "@/components/ui/asset-names";
import { Flag } from "@/components/ui/flag";
import { useFieldNotice } from "@/components/ui/field-notice";
import { Hint } from "@/components/ui/hint";
import { Input } from "@/components/ui/input";
import { fieldTriggerClass, menuPanel } from "@/components/ui/menu";
import { useListPresentation, type ListPresentation } from "@/components/ui/overlay";
import { SelectItem, SelectSheet, SelectSheetContext, SelectStack } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type PhoneCountry = {
  /** Code ISO du pays (« FR »). */
  code: string;
  /** Nom affiché dans la liste. */
  name: string;
  /** Indicatif, sans le « + » (« 33 »). */
  dial: string;
  flag: FlagName;
  /** Nombre maximal de chiffres du numéro national, 0 de tête compris (10 en France, 12 en Allemagne). */
  max: number;
  /** Le 0 de tête du numéro national tombe au format international (+33 6…, pas +33 06…). */
  trunk: boolean;
  /**
   * Groupes de chiffres à l'affichage, format national usuel du mobile : [4, 2, 2, 2] → « 0470 12 34 56 ».
   * Au-delà du motif, le reste forme un dernier groupe. Sans motif : par deux.
   */
  groups?: number[];
};

/** Pays proposés par défaut : la France d'abord, puis les pays où vivent le plus de clients Abby. */
export const PHONE_COUNTRIES: PhoneCountry[] = [
  { code: "FR", name: "France", dial: "33", flag: "France", max: 10, trunk: true, groups: [2, 2, 2, 2, 2] }, // 06 12 34 56 78
  { code: "BE", name: "Belgique", dial: "32", flag: "Belgium", max: 10, trunk: true, groups: [4, 2, 2, 2] }, // 0470 12 34 56
  { code: "CH", name: "Suisse", dial: "41", flag: "Switzerland", max: 10, trunk: true, groups: [3, 3, 2, 2] }, // 079 123 45 67
  { code: "LU", name: "Luxembourg", dial: "352", flag: "Luxembourg", max: 11, trunk: false, groups: [3, 3, 3] }, // 621 123 456
  { code: "MC", name: "Monaco", dial: "377", flag: "Monaco", max: 9, trunk: false, groups: [1, 2, 2, 2, 2] }, // 6 12 34 56 78
  { code: "MQ", name: "Martinique", dial: "596", flag: "Martinique", max: 10, trunk: true, groups: [4, 2, 2, 2] }, // 0696 12 34 56
  { code: "DE", name: "Allemagne", dial: "49", flag: "Germany", max: 12, trunk: true, groups: [4, 8] }, // 0151 23456789
  { code: "ES", name: "Espagne", dial: "34", flag: "Spain", max: 9, trunk: false, groups: [3, 3, 3] }, // 612 345 678
  { code: "IT", name: "Italie", dial: "39", flag: "Italy", max: 11, trunk: false, groups: [3, 3, 4] }, // 312 345 6789
  { code: "PT", name: "Portugal", dial: "351", flag: "Portugal", max: 9, trunk: false, groups: [3, 3, 3] }, // 912 345 678
  { code: "NL", name: "Pays-Bas", dial: "31", flag: "Netherlands", max: 10, trunk: true, groups: [2, 8] }, // 06 12345678
  { code: "GB", name: "Royaume-Uni", dial: "44", flag: "United Kingdom", max: 11, trunk: true, groups: [5, 6] }, // 07700 900123
  { code: "MA", name: "Maroc", dial: "212", flag: "Morocco", max: 10, trunk: true, groups: [2, 2, 2, 2, 2] }, // 06 12 34 56 78
  { code: "DZ", name: "Algérie", dial: "213", flag: "Algeria", max: 10, trunk: true, groups: [4, 2, 2, 2] }, // 0551 23 45 67
  { code: "TN", name: "Tunisie", dial: "216", flag: "Tunisia", max: 8, trunk: false, groups: [2, 3, 3] }, // 20 123 456
  { code: "SN", name: "Sénégal", dial: "221", flag: "Senegal", max: 9, trunk: false, groups: [2, 3, 2, 2] }, // 77 123 45 67
  { code: "CI", name: "Côte d'Ivoire", dial: "225", flag: "Ivory Coast", max: 10, trunk: false, groups: [2, 2, 2, 2, 2] }, // 07 07 12 34 56
  { code: "CA", name: "Canada", dial: "1", flag: "Canada", max: 10, trunk: false, groups: [3, 3, 4] }, // 514 555 0123
  { code: "US", name: "États-Unis", dial: "1", flag: "United States", max: 10, trunk: false, groups: [3, 3, 4] }, // 212 555 0123
];

export type PhoneValue = {
  /** Code ISO du pays choisi. */
  country: string;
  /** Chiffres du numéro national, sans espaces (« 0612345678 »). */
  number: string;
  /** Numéro complet au format international (« +33612345678 »), vide si aucun chiffre. */
  e164: string;
};

type InputPhoneProps = Omit<
  ComponentProps<"input">,
  "value" | "defaultValue" | "onChange" | "type" | "size" | "prefix" | "children"
> & {
  /** Chiffres du numéro national ; les espaces sont posés à l'affichage. */
  value?: string;
  defaultValue?: string;
  /** Pays choisi (code ISO). France par défaut. */
  country?: string;
  defaultCountry?: string;
  onCountryChange?: (country: string) => void;
  /** Appelé à chaque saisie et à chaque changement de pays. */
  onValueChange?: (value: PhoneValue) => void;
  /** Liste des pays proposés (PHONE_COUNTRIES par défaut). */
  countries?: PhoneCountry[];
  /** Numéro refusé : indicatif et numéro passent en rouge. */
  invalid?: boolean;
  /** Classe de la ligne (largeur) ; className va au champ du numéro. */
  wrapperClassName?: string;
  /**
   * Liste des indicatifs : auto (défaut) = sous le champ à partir de 640 px ; en dessous, feuille du bas jusqu'à
   * 4 pays, Modal Stack plein écran au-delà (la liste par défaut). dialog / sheet / stack : forme imposée.
   */
  presentation?: ListPresentation;
  /** Feuille du bas et Modal Stack : où les monter (défaut : body). La doc s'en sert dans un cadre de téléphone. */
  container?: HTMLElement | null;
};

/**
 * Numéro de téléphone : indicatif pays (liste avec drapeaux) et numéro, formaté pendant la saisie au format du pays
 * (06 12 34 56 78, 0470 12 34 56). Le libellé du Field vise le numéro ; l'indicatif a son propre nom, « Indicatif pays ».
 * Avec name, un champ caché envoie le numéro complet au format international (+33612345678).
 * Un numéro collé trop long est coupé au maximum du pays, et le message sous le champ le dit.
 */
export function InputPhone({
  value: valueProp,
  defaultValue = "",
  country: countryProp,
  defaultCountry = "FR",
  onCountryChange,
  onValueChange,
  countries = PHONE_COUNTRIES,
  invalid = false,
  disabled,
  required,
  name,
  wrapperClassName,
  "aria-describedby": describedBy,
  onPaste: onPasteProp,
  presentation,
  container,
  ...props
}: InputPhoneProps) {
  const [innerCountry, setInnerCountry] = useState(defaultCountry);
  const code = countryProp ?? innerCountry;
  const country = countries.find((item) => item.code === code) ?? countries[0];
  // Liste des indicatifs : sous le champ sur ordinateur ; sous 640 px, feuille du bas jusqu'à 4 pays, Modal Stack
  // au-delà (règle des surcouches, comme Select).
  const form = useListPresentation(presentation, countries.length);
  const [listOpen, setListOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  // On garde tous les chiffres saisis : changer de pays puis revenir ne perd rien. L'affichage coupe au maximum du pays.
  const [inner, setInner] = useState(() => onlyDigits(defaultValue));
  const all = valueProp !== undefined ? onlyDigits(valueProp) : inner;
  const number = all.slice(0, country.max);
  // Numéro international en cours de frappe (« +3 », « 004 », indicatif hors liste) : affiché tel quel tant que
  // l'indicatif n'est pas reconnu. Pendant ce temps, le numéro envoyé est vide (pas de faux e164).
  const [draft, setDraft] = useState<string | null>(null);

  // Chiffres en trop coupés (collage, remplissage, frappe sur un numéro complet) : le message sous le champ le dit
  // jusqu'à la saisie suivante. Dans un Field, il prend la place de l'aide ; seul, il s'affiche sous la ligne.
  const [tooLong, setTooLong] = useState(false);
  const tooLongText = `Numéro trop long : ${country.max} chiffres au maximum`;
  const setFieldNotice = useFieldNotice();
  useEffect(() => {
    setFieldNotice?.(tooLong ? tooLongText : null);
  }, [setFieldNotice, tooLong, tooLongText]);
  useEffect(() => () => setFieldNotice?.(null), [setFieldNotice]);

  const field = useRef<HTMLInputElement | null>(null);
  // Position du curseur à rétablir après le formatage, comptée en chiffres.
  const caret = useRef<number | null>(null);
  useLayoutEffect(() => {
    const node = field.current;
    if (caret.current === null || !node) return;
    const position = positionAfterDigits(node.value, caret.current);
    node.setSelectionRange(position, position);
    caret.current = null;
  });

  // Remise à zéro du formulaire : le numéro revient à sa valeur de départ.
  useEffect(() => {
    const form = field.current?.form;
    if (!form || valueProp !== undefined) return;
    const onReset = () => setInner(onlyDigits(defaultValue));
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  }, [defaultValue, valueProp]);

  function emit(nextNumber: string, nextCountry: PhoneCountry) {
    onValueChange?.({ country: nextCountry.code, number: nextNumber, e164: toE164(nextNumber, nextCountry) });
  }

  function chooseCountry(next: PhoneCountry) {
    if (countryProp === undefined) setInnerCountry(next.code);
    onCountryChange?.(next.code);
  }

  function setNumber(nextAll: string, nextCountry: PhoneCountry, overflow = false) {
    setTooLong(overflow);
    if (valueProp === undefined) setInner(nextAll);
    emit(nextAll.slice(0, nextCountry.max), nextCountry);
  }

  // Drapeau, pays et indicatif sur une ligne.
  const optionLabel = (item: PhoneCountry) => (
    <span className="flex items-center gap-2">
      <Flag name={item.flag} size={16} alt="" />
      {item.name}
      <span className="text-muted-foreground">+{item.dial}</span>
    </span>
  );
  const options = countries.map((item) => (
    <SelectItem key={item.code} value={item.code}>
      {optionLabel(item)}
    </SelectItem>
  ));

  function onCountryPicked(next: string) {
    const nextCountry = countries.find((item) => item.code === next) ?? country;
    chooseCountry(nextCountry);
    setTooLong(false);
    emit(all.slice(0, nextCountry.max), nextCountry);
  }

  return (
    <div className={cn("flex w-full min-w-0 flex-col gap-2", wrapperClassName)}>
      <div className="flex w-full min-w-0 items-start gap-2">
      <SelectSheetContext value={form === "sheet"}>
      {/* Modal Stack : le Select de Radix reste fermé, il garde le déclencheur et l'indicatif affiché. */}
      <SelectPrimitive.Root
        value={country.code}
        disabled={disabled}
        open={form !== "stack" && listOpen}
        onOpenChange={setListOpen}
        onValueChange={onCountryPicked}
      >
        <SelectPrimitive.Trigger
          ref={trigger}
          {...(form === "stack" ? { "aria-expanded": listOpen, "aria-haspopup": "dialog" as const } : {})}
          aria-label={`Indicatif pays : ${country.name} +${country.dial}`}
          // L'erreur est annoncée sur le numéro : le focus va là après un envoi refusé, pas sur l'indicatif.
          className={cn(fieldTriggerClass({ invalid }), "w-auto min-w-27 shrink-0 gap-1.5")}
        >
          <span className="flex min-w-0 items-center gap-2">
            {/* Drapeau de 16 px dans un cadre de 18, comme le Figma. */}
            <span className="flex size-4.5 shrink-0 items-center justify-center">
              <Flag name={country.flag} size={16} alt="" />
            </span>
            <SelectPrimitive.Value>+{country.dial}</SelectPrimitive.Value>
          </span>
          <SelectPrimitive.Icon asChild>
            <ChevronDown aria-hidden className="icon-sm" />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
        {form === "sheet" ? (
          <SelectSheet heading="Indicatif pays" container={container} close={() => setListOpen(false)}>
            {options}
          </SelectSheet>
        ) : (
        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            position="popper"
            sideOffset={4}
            align="start"
            className={cn(menuPanel, "max-h-(--radix-select-content-available-height) min-w-64")}
          >
            <SelectPrimitive.Viewport>{options}</SelectPrimitive.Viewport>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
        )}
      </SelectPrimitive.Root>
      </SelectSheetContext>
      {form === "stack" && (
        <SelectStack
          open={listOpen}
          onOpenChange={setListOpen}
          title="Indicatif pays"
          items={countries.map((item) => ({ value: item.code, label: optionLabel(item), textValue: item.name }))}
          value={country.code}
          onValueChange={onCountryPicked}
          container={container}
          triggerRef={trigger}
        />
      )}

      <Input
        ref={field}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        value={draft ?? formatNumber(number, country)}
        invalid={invalid}
        disabled={disabled}
        required={required}
        aria-describedby={describedBy}
        wrapperClassName="flex-1"
        onChange={(event) => {
          const target = event.target;
          const raw = target.value;
          // Numéro international tapé au clavier (+…, 00…) : le pays suit l'indicatif dès qu'il est reconnu et
          // qu'un premier chiffre du numéro suit ; avant, le texte reste tel quel (brouillon).
          if (/^\s*(\+|00)/.test(raw)) {
            const parsed = parseInternational(raw, country, countries);
            if (parsed && parsed.number) {
              setDraft(null);
              if (parsed.country.code !== country.code) chooseCountry(parsed.country);
              caret.current = parsed.number.length;
              setNumber(parsed.number, parsed.country, parsed.tooLong);
            } else {
              setDraft(raw);
              setNumber("", country);
            }
            return;
          }
          setDraft(null);
          const inputType = (event.nativeEvent as InputEvent).inputType ?? "";
          const cursor = target.selectionStart ?? raw.length;
          let before = onlyDigits(raw.slice(0, cursor)).length;
          let next = onlyDigits(raw);
          // Retour arrière sur un espace : on efface le chiffre d'avant, pas seulement l'espace.
          if (inputType === "deleteContentBackward" && next === number && before > 0) {
            next = next.slice(0, before - 1) + next.slice(before);
            before -= 1;
          }
          // Suppr sur un espace : on efface le chiffre d'après.
          if (inputType === "deleteContentForward" && next === number && before < number.length) {
            next = next.slice(0, before) + next.slice(before + 1);
          }
          // Remplissage automatique (iOS, gestionnaire de mots de passe) d'un numéro sans son 0 de tête.
          if (number === "" && (inputType === "insertReplacementText" || inputType === "")) {
            next = withTrunk(next, country) ?? next;
          }
          const overflow = next.length > country.max;
          next = next.slice(0, country.max);
          if (next === number) {
            // Rien ne change (frappe refusée, collage sur un numéro complet) : React remet la valeur et enverrait le
            // curseur au bout ; on le remet à sa place juste après.
            setTooLong(overflow);
            caret.current = null;
            const position = positionAfterDigits(formatNumber(number, country), before);
            requestAnimationFrame(() => field.current?.setSelectionRange(position, position));
            return;
          }
          caret.current = Math.min(before, country.max);
          setNumber(next, country, overflow);
        }}
        // Refusé avant d'entrer (le curseur ne bouge pas, aucun chiffre ne disparaît en silence) : une lettre, un
        // « + » ailleurs qu'en tête, un chiffre de trop (sélection comprise).
        onBeforeInput={(event) => {
          const target = event.currentTarget;
          const text = (event.nativeEvent as InputEvent).data ?? "";
          if (!text) return;
          const start = target.selectionStart ?? 0;
          const end = target.selectionEnd ?? start;
          if (text.startsWith("+")) {
            if (start !== 0) event.preventDefault();
            return;
          }
          if (draft !== null) return;
          if (!/\d/.test(text)) {
            event.preventDefault();
            return;
          }
          const selected = onlyDigits(target.value.slice(start, end)).length;
          if (number.length - selected + onlyDigits(text).length > country.max) {
            event.preventDefault();
            setTooLong(true);
          }
        }}
        // Un numéro collé au format international (+33…, 0033…, +33 (0)6…) est remis au format national,
        // et le pays suit l'indicatif s'il est dans la liste. Le onPaste du parent passe d'abord.
        onPaste={(event) => {
          onPasteProp?.(event);
          if (event.defaultPrevented) return;
          const text = event.clipboardData.getData("text");
          // Numéro national collé sans son 0 de tête (« 6 12 34 56 78 », re-review du 22/10) : le 0 est remis.
          const bare = withTrunk(text, country);
          // Champ vide, ou tout le numéro sélectionné : le collage remplace le numéro.
          const target = event.currentTarget;
          const replacesAll = onlyDigits(target.value.slice(target.selectionStart ?? 0, target.selectionEnd ?? 0)).length === number.length;
          if (bare && replacesAll) {
            event.preventDefault();
            setDraft(null);
            caret.current = bare.length;
            setNumber(bare, country);
            return;
          }
          const parsed = parseInternational(text, country, countries);
          if (!parsed) return;
          event.preventDefault();
          setDraft(null);
          if (parsed.country.code !== country.code) chooseCountry(parsed.country);
          caret.current = parsed.number.length;
          setNumber(parsed.number, parsed.country, parsed.tooLong);
        }}
        {...props}
      />
      </div>
      {/* Hors d'un Field, le message s'affiche ici. L'annonce passe par la région status, toujours présente. */}
      {tooLong && !setFieldNotice && <Hint aria-live="off">{tooLongText}</Hint>}
      <p role="status" className="sr-only">
        {tooLong ? tooLongText : ""}
      </p>
      {name && <input type="hidden" name={name} value={toE164(number, country)} />}
    </div>
  );
}

function onlyDigits(text: string) {
  return text.replace(/\D/g, "");
}

/**
 * « +33 6 12 34 56 78 », « 0033 6… », « +33 (0)6… » → pays de l'indicatif et numéro national (« 0612345678 »).
 * Rien si le texte n'est pas au format international.
 */
function parseInternational(text: string, current: PhoneCountry, countries: PhoneCountry[]) {
  const trimmed = text.trim();
  if (!/^(\+|00)/.test(trimmed)) return null;
  const rest = trimmed.replace(/^(\+|00)/, "").replace(/\(0\)/g, "");
  const raw = onlyDigits(rest);
  // L'indicatif du pays choisi d'abord (+1 : Canada ou États-Unis), puis le plus long qui correspond.
  const match = raw.startsWith(current.dial)
    ? current
    : [...countries].sort((a, b) => b.dial.length - a.dial.length).find((item) => raw.startsWith(item.dial));
  if (!match) return null;
  const national = raw.slice(match.dial.length);
  const number = match.trunk && national && !national.startsWith("0") ? `0${national}` : national;
  return { country: match, number: number.slice(0, match.max), tooLong: number.length > match.max };
}

/** Chiffres rangés selon le motif du pays : « 0470123456 » → « 0470 12 34 56 » en Belgique ; par deux sans motif. */
function formatNumber(digits: string, country: PhoneCountry) {
  if (!country.groups) return digits.replace(/(\d{2})(?=\d)/g, "$1 ");
  const parts: string[] = [];
  let start = 0;
  for (const size of country.groups) {
    if (start >= digits.length) break;
    parts.push(digits.slice(start, start + size));
    start += size;
  }
  if (start < digits.length) parts.push(digits.slice(start));
  return parts.join(" ");
}

/** Position dans le texte formaté juste après le n-ième chiffre. */
function positionAfterDigits(text: string, count: number) {
  if (count === 0) return 0;
  let seen = 0;
  for (let i = 0; i < text.length; i++) {
    if (/\d/.test(text[i]) && ++seen === count) return i + 1;
  }
  return text.length;
}

/**
 * Numéro national sans son 0 de tête, dans un pays où il tombe à l'international (« 612345678 » en France) :
 * renvoie le numéro avec son 0 (« 0612345678 »). Rien si le texte est international, déjà complet ou trop court.
 */
function withTrunk(text: string, country: PhoneCountry) {
  if (!country.trunk || /^\s*(\+|00)/.test(text)) return null;
  const digits = onlyDigits(text);
  return digits.length === country.max - 1 && !digits.startsWith("0") ? `0${digits}` : null;
}

/** Numéro international : l'indicatif, puis le numéro national, sans son 0 de tête dans les pays où il tombe. */
function toE164(digits: string, country: PhoneCountry) {
  if (!digits) return "";
  const national = country.trunk ? digits.replace(/^0/, "") : digits;
  return `+${country.dial}${national}`;
}
