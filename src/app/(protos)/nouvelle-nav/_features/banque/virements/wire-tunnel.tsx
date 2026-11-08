"use client";

import { useState, type ReactNode } from "react";
import { ArrowLeftRight, ChevronRight, Files, Globe, Lock, Minus, Plus, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChoiceChip, ChoiceChipGroup } from "@/components/ui/choice-chip";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Select, SelectItem } from "@/components/ui/select";
import { normalizeIban, proBalance } from "../../../_backend/banking";
import { ApiError } from "../../../_backend/client";
import { actions, toast, useDb } from "../../../_data/store";
import type { Beneficiary, WireFrequency, WireType } from "../../../_data/types";
import { ProtoSwitch } from "../../../_ui/switch";
import { ProtoTunnel } from "../../../_ui/tunnel";
import { requestConsent } from "../consent";
import { eurosCents, formatIban, parisInputToIso, parisNow } from "../format";
import { BeneficiaryFields, fieldErrors, validateBeneficiary, type BeneficiaryErrors } from "./beneficiary-fields";
import { BeneficiaryAvatar, byName, fold } from "./shared";

/*
 * Tunnel plein écran « Nouveau virement » (§ 4) : type → (Bientôt disponible) → bénéficiaire (liste ou formulaire)
 * → détails → consentement Swan. « Retour » remonte d'une étape ; depuis la première, il ferme le tunnel.
 * Pas de VoP ici (décision du 06/11) : un nom + IBAN saisi part sans vérification Abby.
 */

type Kind = "international" | "grouped";
type Step = { id: "type" } | { id: "soon"; kind: Kind } | { id: "list" } | { id: "form" } | { id: "details" };
type Recipient = { beneficiaryId?: string; name: string; iban: string; save: boolean };

const INSTANT_CEILING = 100_000;
const DAY_MIN = 24 * 60;
const OWN_ACCOUNT = "Vous ne pouvez pas vous faire un virement vers ce compte pro";

const SOON: Record<Kind, { title: string; text: string }> = {
  international: {
    title: "Virement international bientôt disponible",
    text: "Envoyer de l'argent à l'international n'est pas encore disponible. Restez branché.",
  },
  grouped: {
    title: "Virement groupé bientôt disponible",
    text: "Envoyer des virements groupés n'est pas encore disponible. Restez branché.",
  },
};

const SEND_TYPES: { value: WireType; label: string }[] = [
  { value: "INSTANT", label: "Instantané" },
  { value: "STANDARD", label: "Normal" },
  { value: "UPCOMING", label: "Programmé" },
  { value: "RECURRENT", label: "Récurrent" },
];

/** « 1 250,50 » → 1250.5 ; vide ou illisible → NaN. */
const parseAmount = (s: string) => {
  const clean = s.replace(/[\s  €]/g, "").replace(",", ".");
  return clean && /^\d+(\.\d{0,2})?$/.test(clean) ? Number(clean) : NaN;
};
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

type DetailErrors = Partial<Record<"amount" | "label" | "date" | "time" | "startDate" | "startTime" | "endDate" | "endTime", string>>;

export function WireTunnel({
  initialBeneficiary,
  onClose,
  onDone,
}: {
  /** « Faire un virement » depuis un bénéficiaire : entrée directe à l'étape Détails (D-11857). */
  initialBeneficiary?: Beneficiary;
  onClose: () => void;
  /** Virement consenti et créé : type, pour revenir sur Historique ou À venir. */
  onDone: (type: WireType) => void;
}) {
  const db = useDb();
  const banking = db.banking;
  const beneficiaries = banking?.beneficiaries ?? [];
  const interest = banking?.interest ?? { international: false, grouped: false };
  const balance = proBalance(db);

  const [stack, setStack] = useState<Step[]>(initialBeneficiary ? [{ id: "details" }] : [{ id: "type" }]);
  const step = stack[stack.length - 1];
  const go = (s: Step) => setStack((st) => [...st, s]);
  const back = () => (stack.length > 1 ? setStack((st) => st.slice(0, -1)) : onClose());

  const [recipient, setRecipient] = useState<Recipient | null>(
    initialBeneficiary ? { beneficiaryId: initialBeneficiary.id, name: initialBeneficiary.name, iban: initialBeneficiary.iban, save: false } : null,
  );
  const [sending, setSending] = useState(false);

  // Étape 2 : recherche et formulaire
  const [query, setQuery] = useState("");
  const [name, setName] = useState("");
  const [iban, setIban] = useState("");
  const [save, setSave] = useState(true);
  const [benErrors, setBenErrors] = useState<BeneficiaryErrors>({});

  // Étape 3 : détails
  const now = parisNow();
  const [amountText, setAmountText] = useState("");
  const [label, setLabel] = useState("");
  const [type, setType] = useState<WireType>("INSTANT");
  const [date, setDate] = useState(now.date);
  const [time, setTime] = useState(now.time);
  const [frequency, setFrequency] = useState<WireFrequency>("MONTHLY");
  const [startDate, setStartDate] = useState(now.date);
  const [startTime, setStartTime] = useState(now.time);
  const [hasEnd, setHasEnd] = useState(false);
  const [endDate, setEndDate] = useState(now.date);
  const [endTime, setEndTime] = useState(now.time);
  const [errors, setErrors] = useState<DetailErrors>({});

  const amount = parseAmount(amountText);
  const aboveCeiling = amount > INSTANT_CEILING;
  const immediate = type === "INSTANT" || type === "STANDARD";
  const insufficient = immediate && amount > balance;

  // --- Étape 1 : type ---------------------------------------------------------------------------

  const startSepa = () => go(beneficiaries.length ? { id: "list" } : { id: "form" });
  const chooseSoon = (kind: Kind) => {
    // Premier clic : l'intérêt est enregistré (D-11853), puis écran « Bientôt disponible » ; ensuite option grisée.
    void actions.banking.registerInterest(kind);
    go({ id: "soon", kind });
  };

  const typeStep = (
    <div className="flex flex-col gap-3">
      <TypeCard icon={<ArrowLeftRight />} title="Virement SEPA" description="Transférez de l’argent en euros" onClick={startSepa} />
      <TypeCard
        icon={<Globe />}
        title="Virement international"
        description="Envoyez de l’argent à l’international"
        soon={interest.international}
        onClick={() => chooseSoon("international")}
      />
      <TypeCard
        icon={<Files />}
        title="Virement groupé"
        description="Plusieurs virement en une seule fois"
        soon={interest.grouped}
        onClick={() => chooseSoon("grouped")}
      />
    </div>
  );

  // --- Écran Bientôt disponible -----------------------------------------------------------------

  const soonStep = (kind: Kind) => (
    <div className="flex flex-col items-center gap-6 rounded-2xl bg-muted p-8 text-center">
      <DecorativeIcon icon={kind === "international" ? <Globe /> : <Files />} tone="primary" size="xl" roundness="round" />
      <Button
        onClick={() =>
          // Relance le parcours SEPA : on repart de l'étape 1 pour que « Retour » y ramène.
          setStack([{ id: "type" }, beneficiaries.length ? { id: "list" } : { id: "form" }])
        }
      >
        Effectuer un Virement SEPA
      </Button>
    </div>
  );

  // --- Étape 2a : liste -------------------------------------------------------------------------

  const pick = (b: Beneficiary) => {
    setRecipient({ beneficiaryId: b.id, name: b.name, iban: b.iban, save: false });
    go({ id: "details" });
  };
  const filtered = beneficiaries.filter((b) => fold(b.name).includes(fold(query.trim()))).sort(byName);
  const groups = filtered.reduce<{ letter: string; items: Beneficiary[] }[]>((acc, b) => {
    const letter = fold(b.name.trim()).charAt(0).toUpperCase() || "#";
    const last = acc[acc.length - 1];
    if (last?.letter === letter) last.items.push(b);
    else acc.push({ letter, items: [b] });
    return acc;
  }, []);

  const listStep = (
    <div className="flex flex-col gap-6">
      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Rechercher un nom..."
        aria-label="Rechercher un nom"
        iconLeft={<Search aria-hidden />}
        clearable
        onClear={() => setQuery("")}
      />
      <Item variant="outline" align="center" asChild>
        <button type="button" onClick={() => go({ id: "form" })}>
          <ItemMedia>
            <DecorativeIcon icon={<Plus />} size="sm" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Ajouter un nouveau bénéficiaire</ItemTitle>
          </ItemContent>
          <ItemActions>
            <ChevronRight aria-hidden className="text-muted-foreground" />
          </ItemActions>
        </button>
      </Item>
      {groups.map((g) => (
        <section key={g.letter} className="flex flex-col gap-1" aria-label={g.letter}>
          <h3 className="px-4 text-label-sm text-muted-foreground">{g.letter}</h3>
          {g.items.map((b) => (
            <Item key={b.id} align="center" asChild>
              <button type="button" onClick={() => pick(b)}>
                <ItemMedia>
                  <BeneficiaryAvatar name={b.name} />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{b.name}</ItemTitle>
                  <ItemDescription className="tabular-nums">{formatIban(b.iban)}</ItemDescription>
                </ItemContent>
                <ItemActions>
                  <ChevronRight aria-hidden className="text-muted-foreground" />
                </ItemActions>
              </button>
            </Item>
          ))}
        </section>
      ))}
    </div>
  );

  // --- Étape 2b : formulaire --------------------------------------------------------------------

  const submitForm = () => {
    const errs = validateBeneficiary(name, iban);
    const normalized = normalizeIban(iban);
    if (!errs.iban && normalized === normalizeIban(db.accounts.find((a) => a.type === "pro")?.iban ?? "")) errs.iban = OWN_ACCOUNT;
    setBenErrors(errs);
    if (errs.name || errs.iban) return;
    setRecipient({ name: name.trim(), iban: normalized, save });
    go({ id: "details" });
  };

  const formStep = (
    <form
      className="flex flex-col gap-6"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submitForm();
      }}
    >
      <BeneficiaryFields
        name={name}
        iban={iban}
        errors={benErrors}
        onName={(v) => {
          setName(v);
          setBenErrors((x) => ({ ...x, name: undefined }));
        }}
        onIban={(v) => {
          setIban(v);
          setBenErrors((x) => ({ ...x, iban: undefined }));
        }}
      />
      <ProtoSwitch
        checked={save}
        onCheckedChange={setSave}
        label="Enregistrer ce bénéficiaire"
        description="Pour le retrouver lors de vos prochains virements"
      />
      <div className="flex justify-end">
        <Button type="submit">Continuer</Button>
      </div>
    </form>
  );

  // --- Étape 3 : détails ------------------------------------------------------------------------

  const clearError = (k: keyof DetailErrors) => setErrors((x) => ({ ...x, [k]: undefined }));
  const onAmount = (v: string) => {
    setAmountText(v);
    clearError("amount");
    // Au-delà de 100 000 €, Instantané est grisé et le type bascule sur Normal (D-11847).
    if (parseAmount(v) > INSTANT_CEILING && type === "INSTANT") setType("STANDARD");
  };

  /** Contrôles du § 3, faits avant le consentement (le backend refait les mêmes). */
  const validateDetails = (): DetailErrors => {
    const e: DetailErrors = {};
    const nowMs = Date.now();
    const tolerance = 15 * 60_000;
    if (!(amount > 0)) e.amount = "Saisissez un montant";
    else if (insufficient) e.amount = "Solde insuffisant";
    if (label.trim().length > 140) e.label = "140 caractères au plus";
    if (type === "UPCOMING") {
      if (!DATE_RE.test(date)) e.date = "Choisissez une date";
      if (!TIME_RE.test(time)) e.time = "Saisissez une heure au format 24 h (HH:MM)";
      if (!e.date && !e.time) {
        const at = Date.parse(parisInputToIso(date, time));
        if (at < nowMs - tolerance) e.date = "La date d'envoi est passée";
        else if (at > nowMs + 364 * DAY_MIN * 60_000) e.date = "La date d'envoi ne peut pas dépasser un an";
      }
    }
    if (type === "RECURRENT") {
      if (!DATE_RE.test(startDate)) e.startDate = "Choisissez une date";
      if (!TIME_RE.test(startTime)) e.startTime = "Saisissez une heure au format 24 h (HH:MM)";
      const start = !e.startDate && !e.startTime ? Date.parse(parisInputToIso(startDate, startTime)) : NaN;
      if (start < nowMs - tolerance) e.startDate = "La date de début est passée";
      else if (start > nowMs + 365 * DAY_MIN * 60_000) e.startDate = "La date de début ne peut pas dépasser un an";
      if (hasEnd) {
        if (!DATE_RE.test(endDate)) e.endDate = "Choisissez une date";
        if (!TIME_RE.test(endTime)) e.endTime = "Saisissez une heure au format 24 h (HH:MM)";
        if (!e.endDate && !e.endTime) {
          const end = Date.parse(parisInputToIso(endDate, endTime));
          if (end < nowMs) e.endDate = "La date de fin est passée";
          else if (end < start) e.endDate = "La date de fin doit suivre la date de début";
          else if (end > nowMs + 3650 * DAY_MIN * 60_000) e.endDate = "La date de fin ne peut pas dépasser 10 ans";
        }
      }
    }
    return e;
  };

  const confirm = async () => {
    if (sending || !recipient) return;
    const local = validateDetails();
    setErrors(local);
    if (Object.values(local).some(Boolean)) return;

    setSending(true);
    const ok = await requestConsent(`Valider le virement de ${eurosCents(amount)} à ${recipient.name}`);
    if (!ok) {
      setSending(false);
      // Refus ou expiration : le tunnel reste sur Détails, prérempli.
      toast("Le virement n'a pas pu être confirmé, veuillez recommencer", "destructive");
      return;
    }
    const body: Record<string, unknown> = {
      ...(recipient.beneficiaryId
        ? { beneficiaryId: recipient.beneficiaryId }
        : { name: recipient.name, iban: recipient.iban, save: recipient.save }),
      amount,
      label: label.trim() || undefined,
      type,
      ...(type === "UPCOMING" ? { date: parisInputToIso(date, time) } : {}),
      ...(type === "RECURRENT"
        ? {
            frequency,
            startDate: parisInputToIso(startDate, startTime),
            endDate: hasEnd ? parisInputToIso(endDate, endTime) : undefined,
          }
        : {}),
    };
    try {
      await actions.banking.createWire(body);
      toast("Le virement a été confirmé");
      onDone(type);
    } catch (err) {
      setSending(false);
      if (!(err instanceof ApiError)) return toast("Une erreur est survenue, veuillez réessayer", "destructive");
      const back2form = (e: BeneficiaryErrors) => {
        setBenErrors(e);
        setName(recipient.name);
        setIban(recipient.iban);
        setStack((st) => [...st.slice(0, -1), ...(st[st.length - 2]?.id === "form" ? [] : [{ id: "form" } as Step])]);
      };
      switch (err.code) {
        case "validation":
          return back2form(fieldErrors(err.data));
        case "wire.beneficiary_is_own_account":
          return back2form({ iban: err.message });
        case "wire.amount_invalid":
        case "wire.amount_above_balance":
        case "wire.instant_amount_above_limit":
          return setErrors({ amount: err.message });
        case "wire.label_too_long":
          return setErrors({ label: err.message });
        case "wire.date_in_past":
        case "wire.date_too_far":
          return setErrors(type === "UPCOMING" ? { date: err.message } : { startDate: err.message });
        case "wire.end_date_before_start_date":
        case "wire.end_date_too_far":
        case "wire.end_date_in_past":
          return setErrors({ endDate: err.message });
        default:
          toast(err.message, "destructive");
      }
    }
  };

  const timeValid = type === "UPCOMING" ? TIME_RE.test(time) : type === "RECURRENT" ? TIME_RE.test(startTime) && (!hasEnd || TIME_RE.test(endTime)) : true;
  const canConfirm = amount > 0 && !insufficient && timeValid;

  const detailsStep = recipient && (
    <form
      className="flex flex-col gap-8"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void confirm();
      }}
    >
      {/* Récapitulatif bénéficiaire, non éditable */}
      <div className="flex items-center gap-4 rounded-2xl bg-muted p-4">
        <BeneficiaryAvatar name={recipient.name} />
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-label-md text-foreground">{recipient.name}</span>
          <span className="text-body-sm tabular-nums text-muted-foreground">{formatIban(recipient.iban)}</span>
        </div>
      </div>

      {/* Bloc montant */}
      <div className="flex flex-col gap-4">
        <p className={insufficient ? "text-body-sm text-destructive" : "text-body-sm text-muted-foreground"}>
          {insufficient ? `Solde insuffisant : ${eurosCents(balance)} disponibles` : `Solde disponible : ${eurosCents(balance)}`}
        </p>
        <div className="flex flex-col gap-2">
          <label
            className={
              "flex items-center gap-4 rounded-2xl bg-background p-4 inset-ring focus-within:ring-[3px] focus-within:ring-ring " +
              (errors.amount || insufficient ? "inset-ring-destructive" : "inset-ring-border")
            }
          >
            <Badge variant="soft" size="md">
              € EUR
            </Badge>
            <span className="sr-only">Montant</span>
            <input
              value={amountText}
              onChange={(e) => onAmount(e.target.value)}
              inputMode="decimal"
              autoComplete="off"
              placeholder="0,00"
              aria-invalid={!!errors.amount || insufficient || undefined}
              className={
                "min-w-0 flex-1 bg-transparent text-right text-display-lg tabular-nums outline-none placeholder:text-muted-foreground " +
                (insufficient ? "text-destructive" : "text-foreground")
              }
            />
          </label>
          {errors.amount && !insufficient && <p className="text-body-sm text-destructive">{errors.amount}</p>}
        </div>
        <Field label="Libellé (facultatif)" error={errors.label}>
          <Input
            value={label}
            maxLength={140}
            placeholder="ex : loyer bureau"
            onChange={(e) => {
              setLabel(e.target.value);
              clearError("label");
            }}
          />
        </Field>
      </div>

      {/* Bloc type d'envoi */}
      <div className="flex flex-col gap-4">
        <ChoiceChipGroup legend="Type d’envoi">
          {SEND_TYPES.map((t) => (
            <ChoiceChip
              key={t.value}
              name="send-type"
              value={t.value}
              checked={type === t.value}
              disabled={t.value === "INSTANT" && aboveCeiling}
              onChange={() => {
                setType(t.value);
                setErrors({});
              }}
            >
              {t.label}
            </ChoiceChip>
          ))}
        </ChoiceChipGroup>

        {type === "INSTANT" && <p className="text-body-sm text-muted-foreground">Le bénéficiaire reçoit l’argent en quelques secondes</p>}
        {type === "STANDARD" && <p className="text-body-sm text-muted-foreground">Peut prendre de 2 à 3 jours ouvrés.</p>}

        {type === "UPCOMING" && (
          <div className="grid grid-cols-2 gap-4">
            <Field label="Date de l’envoi" error={errors.date}>
              <Input type="date" value={date} min={now.date} max={parisNow(364 * DAY_MIN).date} onChange={(e) => (setDate(e.target.value), clearError("date"))} />
            </Field>
            <Field label="Heure de l’envoi" hint="Heure de Paris" error={errors.time}>
              <Input type="time" value={time} onChange={(e) => (setTime(e.target.value), clearError("time"))} />
            </Field>
          </div>
        )}

        {type === "RECURRENT" && (
          <div className="flex flex-col gap-4">
            <Field label="Fréquence">
              <Select value={frequency} onValueChange={(v) => setFrequency(v as WireFrequency)}>
                <SelectItem value="MONTHLY">Chaque mois</SelectItem>
                <SelectItem value="WEEKLY">Chaque semaine</SelectItem>
                <SelectItem value="DAILY">Chaque jour</SelectItem>
              </Select>
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Date de début" error={errors.startDate}>
                <Input
                  type="date"
                  value={startDate}
                  min={now.date}
                  max={parisNow(365 * DAY_MIN).date}
                  onChange={(e) => (setStartDate(e.target.value), clearError("startDate"))}
                />
              </Field>
              <Field label="Heure de début" hint="Heure de Paris" error={errors.startTime}>
                <Input type="time" value={startTime} onChange={(e) => (setStartTime(e.target.value), clearError("startTime"))} />
              </Field>
            </div>
            {hasEnd && (
              <div className="grid grid-cols-2 gap-4">
                <Field label="Date de fin" error={errors.endDate}>
                  <Input
                    type="date"
                    value={endDate}
                    min={startDate || now.date}
                    max={parisNow(3650 * DAY_MIN).date}
                    onChange={(e) => (setEndDate(e.target.value), clearError("endDate"))}
                  />
                </Field>
                <Field label="Heure de fin" hint="Heure de Paris" error={errors.endTime}>
                  <Input type="time" value={endTime} onChange={(e) => (setEndTime(e.target.value), clearError("endTime"))} />
                </Field>
              </div>
            )}
            <div>
              <Button
                variant="link"
                size="sm"
                className="text-primary"
                iconLeft={hasEnd ? <Minus /> : <Plus />}
                onClick={() => {
                  setHasEnd((h) => !h);
                  setErrors((x) => ({ ...x, endDate: undefined, endTime: undefined }));
                  if (!hasEnd) {
                    setEndDate(startDate);
                    setEndTime(startTime);
                  }
                }}
              >
                {hasEnd ? "Retirer la date de fin" : "Ajouter une date de fin"}
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <Button type="submit" loading={sending} disabled={!canConfirm}>
          Confirmer le virement
        </Button>
      </div>
    </form>
  );

  // --- Rendu ------------------------------------------------------------------------------------

  const title =
    step.id === "type" ? (
      "Quel type de virement ?"
    ) : step.id === "soon" ? (
      <span className="flex flex-col items-start gap-3">
        <Badge variant="soft" tone="highlight" size="sm" iconLeft={<Lock aria-hidden />}>
          Bientôt disponible
        </Badge>
        <span>{SOON[step.kind].title}</span>
      </span>
    ) : step.id === "details" ? (
      "Détails du virement"
    ) : (
      "À qui envoyez-vous de l’argent ?"
    );

  return (
    <ProtoTunnel
      open
      title={title}
      description={step.id === "soon" ? SOON[step.kind].text : undefined}
      onBack={back}
      onClose={onClose}
      locked={sending}
    >
      {step.id === "type" && typeStep}
      {step.id === "soon" && soonStep(step.kind)}
      {step.id === "list" && listStep}
      {step.id === "form" && formStep}
      {step.id === "details" && detailsStep}
    </ProtoTunnel>
  );
}

/** Carte de l'étape 1 : icône carrée, titre, sous-titre, chevron. Grisée avec « Bientôt disponible » une fois l'intérêt exprimé. */
function TypeCard({
  icon,
  title,
  description,
  soon = false,
  onClick,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  soon?: boolean;
  onClick: () => void;
}) {
  return (
    <Item variant="outline" align="center" asChild>
      <button type="button" disabled={soon} onClick={onClick}>
        <ItemMedia>
          <DecorativeIcon icon={icon} size="md" />
        </ItemMedia>
        <ItemContent>
          <span className="flex flex-wrap items-center gap-2">
            <ItemTitle>{title}</ItemTitle>
            {soon && (
              <Badge variant="soft" size="sm" iconLeft={<Lock aria-hidden />}>
                Bientôt disponible
              </Badge>
            )}
          </span>
          <ItemDescription>{description}</ItemDescription>
        </ItemContent>
        <ItemActions>
          <ChevronRight aria-hidden className="text-muted-foreground" />
        </ItemActions>
      </button>
    </Item>
  );
}
