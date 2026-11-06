"use client";

import { useEffect, useState } from "react";
import { Check, CircleCheck, Info, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/utils";
import { CARD_PLANS } from "../../../_backend/banking";
import type { Card, CardContract, CardPlan, SpendingLimit } from "../../../_data/types";
import { euros } from "../format";

/*
 * Briques communes de l'onglet Cartes : visuel de carte (rectangle en tokens, pas d'image), badges de statut,
 * avantages de formule, phrase du restant et petites règles partagées par la vue et les panneaux.
 */

const PARIS = "Europe/Paris";

// --- Règles -------------------------------------------------------------------------------------

/** La physique compte pour les titres au pluriel et le réglage des retraits (une physique annulée par Swan non). */
export const hasLivePhysical = (c: CardContract) => c.cards.some((x) => x.kind === "physical" && x.status !== "canceled");
export const physicalOf = (c: CardContract) => c.cards.find((x) => x.kind === "physical");
export const virtualOf = (c: CardContract) => c.cards.find((x) => x.kind === "virtual");

/** Une ligne de carte s'ouvre, sauf la physique « En cours de création » (D-9862). */
export const isClickable = (card: Card) => card.status !== "processing";

/** Heure courante, rafraîchie régulièrement (déblocage après 24 h sans recharger, phrase du restant). */
export function useNow(intervalMs = 15_000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}

// --- Formats ------------------------------------------------------------------------------------

export const masked = (last4: string) => `•••• ${last4}`;

/** « 1er septembre », « 12 août » (sans année). */
const dayMonth = (day: number, monthIndex: number) =>
  `${day === 1 ? "1er" : day} ${new Date(Date.UTC(2026, monthIndex, 1)).toLocaleDateString("fr-FR", { month: "long", timeZone: "UTC" })}`;

/** « 29 août 2026 », heure de Paris. */
export function longDateParis(iso: string) {
  const d = new Date(iso);
  const day = Number(d.toLocaleDateString("fr-FR", { day: "numeric", timeZone: PARIS }));
  const rest = d.toLocaleDateString("fr-FR", { month: "long", year: "numeric", timeZone: PARIS });
  return `${day === 1 ? "1er" : day} ${rest}`;
}

/** « le 12 août à 14h30 », dans le fuseau de l'utilisateur (décision du 03/11). */
export function unlockDate(iso: string) {
  const d = new Date(iso);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `le ${dayMonth(d.getDate(), d.getMonth())} à ${hh}h${mm}`;
}

/** Composants de l'heure de Paris, à plat (heure « murale » rangée comme de l'UTC pour calculer sans fuseau). */
function parisWall(now: number) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: PARIS,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(new Date(now));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
}

/** Prochaine réinitialisation d'une limite calendrier, en heure de Paris. */
function nextCalendarReset(limit: SpendingLimit, now: number) {
  const wall = new Date(parisWall(now));
  const y = wall.getUTCFullYear();
  const m = wall.getUTCMonth();
  const d = wall.getUTCDate();
  const at = (yy: number, mm: number, dd: number) => new Date(Date.UTC(yy, mm, dd, limit.hour, 0));
  if (limit.calendarFrequency === "daily") {
    const today = at(y, m, d);
    return today > wall ? today : at(y, m, d + 1);
  }
  if (limit.calendarFrequency === "weekly") {
    const current = ((wall.getUTCDay() + 6) % 7) + 1; // 1 = lundi … 7 = dimanche
    let diff = (limit.weekday - current + 7) % 7;
    if (diff === 0 && at(y, m, d) <= wall) diff = 7;
    return at(y, m, d + diff);
  }
  // Mensuel : le dernier jour du mois si le jour n'existe pas.
  const inMonth = (yy: number, mm: number) => {
    const last = new Date(Date.UTC(yy, mm + 1, 0)).getUTCDate();
    return at(yy, mm, Math.min(limit.monthDay, last));
  };
  const thisMonth = inMonth(y, m);
  return thisMonth > wall ? thisMonth : inMonth(y, m + 1);
}

/** « 8 500 € restants sur le dernier mois » (D-9863), calculée à la date du jour. */
export function remainingSentence(contract: CardContract, now: number) {
  const left = Math.max(0, contract.limit.amount - contract.spent);
  const head = `${euros(left)} ${left <= 1 ? "restant" : "restants"}`;
  const l = contract.limit;
  if (l.kind === "calendar") {
    const next = nextCalendarReset(l, now);
    const hour = `${String(next.getUTCHours()).padStart(2, "0")}:00`;
    return `${head} jusqu'au ${dayMonth(next.getUTCDate(), next.getUTCMonth())} à ${hour}`;
  }
  const n = l.rollingCount;
  if (l.rollingPeriod === "day") return `${head} ${n <= 1 ? "sur le dernier jour" : `sur les ${n} derniers jours`}`;
  if (l.rollingPeriod === "week") return `${head} ${n <= 1 ? "sur la dernière semaine" : `sur les ${n} dernières semaines`}`;
  return `${head} sur le dernier mois`;
}

// --- Visuels ------------------------------------------------------------------------------------

/**
 * Visuel de carte, en tokens : Standard clair, Premium foncé. Manque du DS : pas d'illustration de carte bancaire.
 * thumb : miniature de ligne ; md : récap et contrat ; lg : panneau de détail.
 */
export function CardVisual({
  plan,
  last4,
  size = "md",
  locked = false,
  bare = false,
  className,
}: {
  plan: CardPlan;
  last4?: string;
  size?: "thumb" | "md" | "lg";
  /** Bloquée ou annulée : grisée, cadenas au centre. */
  locked?: boolean;
  /** Sans numéro (visuel de la formule). */
  bare?: boolean;
  className?: string;
}) {
  const dark = plan === "PREMIUM";
  const dims = { thumb: "h-8 w-12 rounded-sm", md: "h-24 w-38 rounded-xl", lg: "h-50 w-full max-w-80 rounded-2xl" }[size];
  return (
    <div
      aria-hidden
      className={cn(
        "relative shrink-0 overflow-hidden",
        dims,
        dark ? "bg-primary text-primary-foreground" : "bg-muted text-foreground inset-ring inset-ring-border",
        locked && "opacity-disabled grayscale",
        className,
      )}
    >
      {size !== "thumb" && (
        <div className={cn("flex h-full flex-col justify-between", size === "lg" ? "p-5" : "p-3")}>
          <Logo mascotte={false} size="small" alt="" className={cn(size === "md" && "h-4 w-auto", dark && "text-primary-foreground")} />
          <div className="flex items-end justify-between gap-2">
            {!bare && last4 ? <span className={size === "lg" ? "text-label-lg" : "text-label-sm"}>{masked(last4)}</span> : <span />}
            <span className={cn(size === "lg" ? "text-label-md" : "text-label-sm", dark ? "text-primary-foreground" : "text-muted-foreground")}>
              Mastercard
            </span>
          </div>
        </div>
      )}
      {locked && (
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex size-10 items-center justify-center rounded-full bg-background text-foreground [&_svg]:icon-md">
            <Lock />
          </span>
        </span>
      )}
    </div>
  );
}

/** Illustration de l'empty state : deux cartes Abby, la noire devant, l'argentée derrière. */
export function TwoCardsIllustration() {
  return (
    <div aria-hidden className="relative h-32 w-56">
      <CardVisual plan="STANDARD" bare className="absolute top-0 right-0 rotate-6" />
      <CardVisual plan="PREMIUM" bare className="absolute bottom-0 left-0 -rotate-3 shadow-lg" />
    </div>
  );
}

// --- Badges et avantages -----------------------------------------------------------------------

export function CardStatusBadge({ card }: { card: Card }) {
  switch (card.status) {
    case "active":
      return (
        <Badge variant="soft" tone="success" size="sm" iconLeft={<Check aria-hidden />}>
          Active
        </Badge>
      );
    case "processing":
      return (
        <Badge variant="soft" tone="info" size="sm" iconLeft={<Info aria-hidden />}>
          En cours de création
        </Badge>
      );
    case "to_activate":
      return (
        <Badge variant="soft" tone="info" size="sm" iconLeft={<Info aria-hidden />}>
          À activer
        </Badge>
      );
    case "blocked":
      return (
        <Badge variant="soft" tone="warning" size="sm">
          Bloquée
        </Badge>
      );
    case "canceled":
      return (
        <Badge variant="soft" tone="destructive" size="sm">
          Annulée
        </Badge>
      );
  }
}

/** Avantages de la formule : coche cerclée (tunnel, contrat) ou coche simple (récapitulatif). */
export function PerkList({ plan, icon = "circle" }: { plan: CardPlan; icon?: "circle" | "check" }) {
  return (
    <ul className="flex flex-col gap-3">
      {CARD_PLANS[plan].perks.map((perk) => (
        <li key={perk} className="flex items-start gap-2 text-body-sm text-foreground">
          <span className="flex h-5 shrink-0 items-center text-success [&_svg]:icon-md">
            {icon === "circle" ? <CircleCheck aria-hidden /> : <Check aria-hidden />}
          </span>
          {perk}
        </li>
      ))}
    </ul>
  );
}

/** Rappel de la formule : visuel, nom, accroche, prix à droite (type de carte, récapitulatif). */
export function PlanSummary({ plan }: { plan: CardPlan }) {
  const p = CARD_PLANS[plan];
  return (
    <div className="flex items-center gap-4 rounded-2xl bg-muted p-4">
      <CardVisual plan={plan} size="thumb" />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-label-lg text-foreground">{p.label}</span>
        <span className="text-body-sm text-muted-foreground">{p.tagline}</span>
      </div>
      <span className="shrink-0 text-label-md text-foreground">{p.price}</span>
    </div>
  );
}
