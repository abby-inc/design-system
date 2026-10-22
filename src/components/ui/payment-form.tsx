"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react";
import { ArrowLeft, CircleCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckboxOption } from "@/components/ui/checkbox-option";
import { focusRing } from "@/components/ui/focus";
import { Hint } from "@/components/ui/hint";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { PaymentIcon } from "@/components/ui/payment-icon";
import { Separator } from "@/components/ui/separator";
import { SocialIcon } from "@/components/ui/social-icon";
import { cn } from "@/lib/utils";

export type PaymentPlan = {
  /** Nom de la formule : « Création Pro ». */
  name: string;
  /** Prix à payer, déjà formaté : « 89,00 € ». */
  price: string;
  /** Ancien prix barré, quand un code promo est appliqué. */
  oldPrice?: string;
  /** Ce qui suit le paiement : « Abby Pro inclus 6 mois puis 22,80 €/mois, sans engagement ». */
  mention?: ReactNode;
  /** Ce qui est inclus, 3 lignes au plus. */
  features?: ReactNode[];
};

export type PaymentPromo = {
  /** Code appliqué : « FACTURE40 ». */
  code: string;
  /** Ce qu'il change : « −40 % appliqués ». */
  label: string;
};

export type CardDetails = { number: string; expiry: string; cvc: string; save: boolean };
export type CardErrors = Partial<Record<"number" | "expiry" | "cvc", ReactNode>>;

type PaymentFormProps = Omit<ComponentProps<"div">, "children" | "onSubmit"> & {
  plan: PaymentPlan;
  /** choice : Google Pay, PayPal ou carte (défaut). card : champs de la carte. Piloté si fourni. */
  step?: "choice" | "card";
  defaultStep?: "choice" | "card";
  onStepChange?: (step: "choice" | "card") => void;
  /** Retour à l'écran précédent (au choix du moyen depuis la carte, c'est automatique). Affiche la flèche. */
  onBack?: () => void;
  /** Code promo posé ; sans lui, le champ Code promo s'affiche. */
  promo?: PaymentPromo;
  onApplyPromo?: (code: string) => void;
  onRemovePromo?: () => void;
  /** Code promo refusé : message sous le champ, qui dit quoi faire. Masqué dès qu'on retape le code. */
  promoError?: ReactNode;
  onGooglePay?: () => void;
  onPayPal?: () => void;
  /**
   * Envoi des champs de la carte, après une vérification de forme (rempli, mois valide, date non passée).
   * À brancher sur le prestataire de paiement : voir la doc, les données de carte ne doivent pas transiter par Abby.
   */
  onCardSubmit?: (card: CardDetails) => void;
  /** Erreurs renvoyées par le prestataire (carte refusée…), par champ. */
  cardErrors?: CardErrors;
  /** Paiement en cours : boutons en chargement, tout le panneau inactif. */
  loading?: boolean;
  /** Ligne de réassurance en bas : « Paiement sécurisé · … ». */
  footnote?: ReactNode;
  /** Niveau du titre (nom de la formule) : 2 par défaut, selon la page qui accueille le panneau. */
  headingLevel?: 2 | 3;
  /**
   * web (défaut) : boutons en md (42 px). app : boutons en lg (52 px) comme les autres actions de l'app, et les
   * petites commandes (Appliquer, retirer, flèche retour) touchables sur 44 × 44 px au moins, sans changer leur dessin.
   */
  platform?: "web" | "app";
};

/**
 * Panneau de paiement du Paywall : formule et prix, ce qui est inclus, code promo, puis Google Pay, PayPal ou carte.
 * Deux étapes : le choix du moyen, puis les champs de la carte. Ne compare pas des formules (Plan Card).
 */
export function PaymentForm({
  plan,
  step: stepProp,
  defaultStep = "choice",
  onStepChange,
  onBack,
  promo,
  onApplyPromo,
  onRemovePromo,
  promoError,
  onGooglePay,
  onPayPal,
  onCardSubmit,
  cardErrors,
  loading = false,
  footnote,
  headingLevel = 2,
  platform = "web",
  className,
  ...props
}: PaymentFormProps) {
  const app = platform === "app";
  const buttonSize = app ? "lg" : "md";
  const socialSize = app ? 20 : 18;
  const [innerStep, setInnerStep] = useState(defaultStep);
  const step = stepProp ?? innerStep;
  const Heading = headingLevel === 3 ? "h3" : "h2";

  // Le focus suit l'action : numéro de carte en entrant dans la carte, « Payer par carte » au retour,
  // « retirer » après l'application du code, champ du code après son retrait.
  const focusNext = useRef<"card" | "choice" | "remove" | "promo" | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const previousStep = useRef(step);
  const previousPromo = useRef(promo?.code);
  useEffect(() => {
    if (previousStep.current !== step) focusNext.current = step === "card" ? "card" : "choice";
    else if (previousPromo.current !== promo?.code) focusNext.current = promo ? "remove" : "promo";
    previousStep.current = step;
    previousPromo.current = promo?.code;
    const target = focusNext.current;
    if (!target) return;
    focusNext.current = null;
    root.current?.querySelector<HTMLElement>(`[data-focus="${target}"]`)?.focus();
  }, [step, promo]);

  function goTo(next: "choice" | "card") {
    if (stepProp === undefined) setInnerStep(next);
    onStepChange?.(next);
  }
  // Depuis la carte, la flèche revient au choix du moyen ; depuis le choix, à l'écran précédent.
  const back = step === "card" ? () => goTo("choice") : onBack;

  return (
    <div ref={root} className={cn("flex w-full max-w-115 min-w-0 flex-col", className)} {...props}>
      {/* Pendant le paiement, tout le panneau est inactif (un seul clic, pas de double paiement). */}
      <fieldset disabled={loading} className="flex min-w-0 flex-col gap-5">
        {back && (
          <IconButton
            variant="secondary"
            aria-label={step === "card" ? "Revenir au choix du moyen de paiement" : "Retour"}
            onClick={back}
            // App : 42 px dessinés, zone de toucher portée à 44 × 44 px.
            className={cn("self-start", app && "relative before:absolute before:-inset-px")}
            icon={<ArrowLeft />}
          />
        )}

        {/* Quand la place manque, les prix passent sous le nom au lieu de le couper au milieu d'un mot. */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Heading className="min-w-0 grow basis-40 text-heading-md break-words text-foreground">{plan.name}</Heading>
          <p className="flex shrink-0 flex-wrap items-center justify-end gap-x-3">
            {plan.oldPrice && (
              <s className="text-label-lg text-muted-foreground">
                <span className="sr-only">Au lieu de </span>
                {plan.oldPrice}
              </s>
            )}
            <span className="text-heading-md text-foreground">
              {plan.oldPrice && <span className="sr-only">, prix : </span>}
              {plan.price}
            </span>
          </p>
        </div>
        {plan.mention && <p className="text-body-xs text-muted-foreground">{plan.mention}</p>}

        {plan.features && plan.features.length > 0 && (
          <ul className="flex flex-col gap-2">
            {plan.features.map((feature, i) => (
              <li key={i} className="flex items-center gap-3 text-label-md text-foreground">
                <CircleCheck aria-hidden className="icon-lg shrink-0" />
                {feature}
              </li>
            ))}
          </ul>
        )}

        {promo ? (
          <div className="flex flex-wrap items-center gap-2 py-1">
            <Badge variant="soft" tone="highlight">
              {promo.code}
            </Badge>
            <p className="text-body-xs text-muted-foreground">
              {promo.label}
              {onRemovePromo && (
                <>
                  {" · "}
                  <button
                    type="button"
                    data-focus="remove"
                    onClick={onRemovePromo}
                    aria-label={`Retirer le code ${promo.code}`}
                    // 24 px de haut pour le doigt, sans changer la ligne de texte ; 44 × 44 px en app.
                    className={cn(
                      "-my-1 inline-flex min-h-6 items-center rounded-sm px-0.5 underline underline-offset-2 hover:text-foreground",
                      app && touchZone,
                      focusRing,
                    )}
                  >
                    retirer
                  </button>
                </>
              )}
            </p>
          </div>
        ) : (
          onApplyPromo && <PromoField onApply={onApplyPromo} error={promoError} app={app} />
        )}

        {step === "choice" ? (
          <div className="flex flex-col gap-5">
            <Button
              iconLeft={<SocialIcon name="Google Colors" size={socialSize} alt="" />}
              size={buttonSize}
              onClick={onGooglePay}
              loading={loading}
              className="w-full"
            >
              Payer avec Google Pay
            </Button>
            <Button
              variant="outline"
              size={buttonSize}
              iconLeft={<SocialIcon name="PayPal" size={socialSize} alt="" />}
              onClick={onPayPal}
              className="w-full"
            >
              Payer avec PayPal
            </Button>
            <Separator label="ou" />
            <Button variant="secondary" size={buttonSize} data-focus="choice" onClick={() => goTo("card")} className="w-full">
              Payer par carte
            </Button>
          </div>
        ) : (
          <CardFields price={plan.price} loading={loading} errors={cardErrors} onSubmit={onCardSubmit} buttonSize={buttonSize} />
        )}

        {footnote && <p className="text-body-xs text-muted-foreground">{footnote}</p>}
      </fieldset>

      {/* Annonce de l'application ou du retrait du code, pour les lecteurs d'écran. */}
      <p role="status" className="sr-only">
        {promo ? `Code ${promo.code} appliqué : ${promo.label}, ${plan.price}` : ""}
      </p>
    </div>
  );
}

/**
 * Zone de toucher invisible de 44 × 44 px au moins autour d'une commande texte de 24 px de haut : 10 px de plus en
 * haut et en bas, et au moins 44 px de large (le mot fait souvent plus). Le dessin ne change pas.
 */
const touchZone = "relative before:absolute before:-inset-y-2.5 before:left-1/2 before:w-[max(100%,--spacing(11))] before:-translate-x-1/2";

function PromoField({ onApply, error, app }: { onApply: (code: string) => void; error?: ReactNode; app: boolean }) {
  const [code, setCode] = useState("");
  // Le message de refus disparaît dès qu'on retape le code, et revient au refus suivant.
  const [editedAfter, setEditedAfter] = useState<ReactNode>(null);
  const errorId = useId();
  const showError = Boolean(error) && editedAfter !== error;
  const apply = () => {
    setEditedAfter(null);
    if (code.trim()) onApply(code.trim().toUpperCase());
  };
  return (
    <div className="flex flex-col gap-2">
      <Input
        aria-label="Code promo"
        placeholder="Code promo"
        autoComplete="off"
        autoCapitalize="characters"
        data-focus="promo"
        value={code}
        invalid={showError}
        aria-describedby={showError ? errorId : undefined}
        onChange={(event) => {
          setCode(event.target.value);
          setEditedAfter(error);
        }}
        // Entrée applique le code sans envoyer le paiement.
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            apply();
          }
        }}
        append={
          <button
            type="button"
            onClick={apply}
            // 24 px de haut pour le doigt, sans grandir le champ ; 44 × 44 px en app.
            className={cn(
              "-mx-1 -my-1 inline-flex min-h-6 items-center rounded-full px-1 transition-colors duration-fast hover:text-foreground",
              app && touchZone,
              focusRing,
            )}
          >
            Appliquer
          </button>
        }
      />
      {/* Région toujours présente : le refus est annoncé dès qu'il arrive. */}
      <div role="alert">
        {showError && (
          <Hint id={errorId} invalid aria-live="off">
            {error}
          </Hint>
        )}
      </div>
    </div>
  );
}

/** Champ reformaté pendant la frappe, qui garde le curseur au même chiffre (sinon il saute en fin de champ). */
function FormattedInput({
  format,
  onChange,
  ...props
}: Omit<ComponentProps<typeof Input>, "value" | "defaultValue"> & { format: (text: string) => string }) {
  const [value, setValue] = useState("");
  const input = useRef<HTMLInputElement | null>(null);
  const caret = useRef<number | null>(null);
  useLayoutEffect(() => {
    const node = input.current;
    if (caret.current === null || !node) return;
    let position = caret.current === 0 ? 0 : node.value.length;
    let seen = 0;
    for (let i = 0; i < node.value.length && caret.current > 0; i++) {
      if (/\d/.test(node.value[i]) && ++seen === caret.current) {
        position = i + 1;
        break;
      }
    }
    node.setSelectionRange(position, position);
    caret.current = null;
  });
  return (
    <Input
      ref={input}
      value={value}
      onChange={(event: ChangeEvent<HTMLInputElement>) => {
        const target = event.target;
        caret.current = target.value.slice(0, target.selectionStart ?? target.value.length).replace(/\D/g, "").length;
        setValue(format(target.value));
        onChange?.(event);
      }}
      {...props}
    />
  );
}

/** « 4242424242424242 » → « 4242 4242 4242 4242 ». */
function formatCardNumber(text: string) {
  return text.replace(/\D/g, "").slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 ");
}

/** Cryptogramme : 3 ou 4 chiffres. */
function formatCvc(text: string) {
  return text.replace(/\D/g, "").slice(0, 4);
}

/** « 1228 » → « 12 / 28 ». */
function formatExpiry(text: string) {
  const digits = text.replace(/\D/g, "").slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)} / ${digits.slice(2)}` : digits;
}

/** Vérification de forme seulement : la carte elle-même est vérifiée par le prestataire. */
function checkCard(card: CardDetails): CardErrors {
  const errors: CardErrors = {};
  if (card.number.length < 13) errors.number = "Saisissez le numéro complet de votre carte";
  const [month, year] = card.expiry.split(" / ").map(Number);
  const now = new Date();
  const currentYear = now.getFullYear() % 100;
  if (card.expiry.length < 7) errors.expiry = "Saisissez la date au format MM / AA";
  else if (month < 1 || month > 12) errors.expiry = "Le mois va de 01 à 12";
  else if (year < currentYear || (year === currentYear && month < now.getMonth() + 1)) errors.expiry = "Cette carte a expiré : utilisez-en une autre";
  if (card.cvc.length < 3) errors.cvc = "Saisissez les 3 ou 4 chiffres du cryptogramme";
  return errors;
}

function CardFields({
  price,
  loading,
  errors: external,
  onSubmit,
  buttonSize,
}: {
  price: string;
  loading: boolean;
  errors?: CardErrors;
  onSubmit?: (card: CardDetails) => void;
  buttonSize: "md" | "lg";
}) {
  const [checked, setChecked] = useState<CardErrors>({});
  // Une erreur du prestataire (carte refusée) disparaît dès qu'on corrige le champ, jusqu'à la réponse suivante.
  const [editedAfter, setEditedAfter] = useState<{ errors?: CardErrors; keys: (keyof CardErrors)[] }>({ keys: [] });
  const stillExternal = Object.fromEntries(
    Object.entries(external ?? {}).filter(([key]) => editedAfter.errors !== external || !editedAfter.keys.includes(key as keyof CardErrors)),
  ) as CardErrors;
  const errors = { ...stillExternal, ...checked };
  const ids = { number: useId(), expiry: useId(), cvc: useId() };
  const form = useRef<HTMLFormElement>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const card = {
      number: String(data.get("cc-number") ?? "").replace(/\s/g, ""),
      expiry: String(data.get("cc-exp") ?? ""),
      cvc: String(data.get("cc-csc") ?? ""),
      save: data.get("save") === "on",
    };
    const next = checkCard(card);
    setChecked(next);
    if (Object.keys(next).length > 0) {
      // Focus sur le premier champ à corriger.
      setTimeout(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    onSubmit?.(card);
  }

  // L'erreur d'un champ part dès qu'on le corrige.
  const clear = (key: keyof CardErrors) => {
    setEditedAfter((previous) => ({
      errors: external,
      keys: previous.errors === external ? [...previous.keys, key] : [key],
    }));
    setChecked((previous) => {
      const next = { ...previous };
      delete next[key];
      return next;
    });
  };

  const field = (key: keyof CardErrors) => ({
    invalid: Boolean(errors[key]),
    "aria-describedby": errors[key] ? ids[key] : undefined,
  });
  const message = (key: keyof CardErrors) =>
    errors[key] && (
      <Hint id={ids[key]} invalid>
        {errors[key]}
      </Hint>
    );

  return (
    <form ref={form} noValidate className="flex flex-col gap-5" onSubmit={submit} aria-label="Carte bancaire">
      <div className="flex flex-col gap-2">
        <FormattedInput
          name="cc-number"
          format={formatCardNumber}
          data-focus="card"
          aria-label="Numéro de carte"
          placeholder="1234 1234 1234 1234"
          inputMode="numeric"
          autoComplete="cc-number"
          onChange={() => clear("number")}
          {...field("number")}
        />
        {message("number")}
      </div>
      <div className="flex items-center gap-1" aria-label="Cartes acceptées : Visa, Mastercard, American Express" role="img">
        <PaymentIcon name="Visa" alt="" />
        <PaymentIcon name="Mastercard" alt="" />
        <PaymentIcon name="Amex" alt="" />
      </div>
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <FormattedInput
            name="cc-exp"
            format={formatExpiry}
            aria-label="Date d'expiration (mois / année)"
            placeholder="MM / AA"
            inputMode="numeric"
            autoComplete="cc-exp"
            onChange={() => clear("expiry")}
            {...field("expiry")}
          />
          {message("expiry")}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <FormattedInput
            name="cc-csc"
            format={formatCvc}
            aria-label="Cryptogramme visuel (3 ou 4 chiffres)"
            placeholder="CVC"
            inputMode="numeric"
            autoComplete="cc-csc"
            onChange={() => clear("cvc")}
            {...field("cvc")}
          />
          {message("cvc")}
        </div>
      </div>
      <CheckboxOption name="save" layout="block">
        Enregistrer ce moyen de paiement
      </CheckboxOption>
      <Button type="submit" size={buttonSize} loading={loading} className="w-full">
        Payer {price}
      </Button>
    </form>
  );
}
