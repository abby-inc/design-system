"use client";

import type { ReactNode } from "react";
import { CalendarDays, CircleCheck, CircleDashed, CircleX, Repeat } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Wire, WireStatus } from "../../../_data/types";
import { initials } from "../format";

/** Sous-onglets de la page Virements (paramètre d'URL `vue`). */
export type TransfersView = "historique" | "a-venir" | "beneficiaires";

/** Statuts visibles dans l'Historique : toujours ceux de Swan (D-11847, T-5874). */
export const HISTORY_STATUSES: WireStatus[] = ["PENDING", "BOOKED", "REJECTED"];

export function StatusBadge({ status }: { status: WireStatus }) {
  if (status === "BOOKED")
    return (
      <Badge variant="soft" tone="success" size="sm" iconLeft={<CircleCheck aria-hidden />}>
        Envoyé
      </Badge>
    );
  if (status === "REJECTED")
    return (
      <Badge variant="soft" tone="destructive" size="sm" iconLeft={<CircleX aria-hidden />}>
        Rejeté
      </Badge>
    );
  // En cours : ambre (T-5874), icône de chargement (cercle ouvert).
  return (
    <Badge variant="soft" tone="warning" size="sm" iconLeft={<CircleDashed aria-hidden />}>
      En cours
    </Badge>
  );
}

/** Badge neutre de la colonne « Envoi » d'À venir : Programmé ou Récurrent. */
export function KindBadge({ wire }: { wire: Wire }) {
  return wire.type === "RECURRENT" ? (
    <Badge variant="outline" size="sm" iconLeft={<Repeat aria-hidden />}>
      Récurrent
    </Badge>
  ) : (
    <Badge variant="outline" size="sm" iconLeft={<CalendarDays aria-hidden />}>
      Programmé
    </Badge>
  );
}

/** Libellé « Type d'envoi » d'un virement (§ 6.1 ; exécutions issues d'un programmé ou d'un récurrent, § 2.1). */
export function sendTypeLabel(wire: Wire) {
  if (wire.type === "UPCOMING") return "Programmé";
  if (wire.type === "RECURRENT") return "Récurrent";
  if (wire.origin === "UPCOMING") return "Issu d'un virement programmé";
  if (wire.origin === "RECURRENT") return "Issu d'un virement récurrent";
  return wire.type === "INSTANT" ? "Instantané" : "Normal";
}

/** Avatar carré à initiales (fond bleu nuit, texte blanc). */
export function BeneficiaryAvatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-label-md text-primary-foreground",
        className,
      )}
    >
      {initials(name) || "?"}
    </span>
  );
}

/** Libellé ou « Aucun libellé » en gris. */
export function WireLabel({ label }: { label?: string }) {
  return label ? <>{label}</> : <span className="text-muted-foreground">Aucun libellé</span>;
}

/** Métadonnée d'un panneau : libellé gris au-dessus, valeur foncée en dessous. */
export function Meta({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-body-sm text-muted-foreground">{label}</dt>
      <dd className="break-words text-label-md text-foreground">{children}</dd>
    </div>
  );
}

/** Comparaison sans accents ni casse (recherche, regroupement par lettre). */
export const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

export const byName = <T extends { name: string; id: string }>(a: T, b: T) =>
  a.name.localeCompare(b.name, "fr", { sensitivity: "base" }) || a.id.localeCompare(b.id);
