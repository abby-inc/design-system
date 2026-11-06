import { CircleCheck, CircleX, FileCheck2, ListChecks, Paperclip, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { formatAmount } from "../../_data/format";
import { contactName } from "../../_data/selectors";
import type { Db, InboxEvent } from "../../_data/types";

/** Titre, icône et ton d'un événement de la Boîte de réception. */
export function eventMeta(db: Db, e: InboxEvent): { title: string; icon: ReactNode; tone: "neutral" | "destructive" | "highlight" | "primary" } {
  const inv = db.invoices.find((i) => i.id === e.refId);
  const who = inv ? contactName(db, inv.clientId) : "";
  switch (e.kind) {
    case "invoice_accepted":
      return { title: `${who} a accepté la facture ${inv?.number ?? ""}`, icon: <FileCheck2 />, tone: "primary" };
    case "invoice_refused":
      return { title: `${who} a refusé la facture ${inv?.number ?? ""}`, icon: <CircleX />, tone: "destructive" };
    case "invoice_paid":
      return { title: `Facture ${inv?.number ?? ""} payée · ${inv ? formatAmount(inv.amountTTC) : ""}`, icon: <CircleCheck />, tone: "primary" };
    case "transactions_to_confirm":
      return { title: `Abby a catégorisé ${e.txIds?.length ?? 0} transactions cette semaine`, icon: <ListChecks />, tone: "highlight" };
    case "receipts_missing":
      return { title: `${e.txIds?.length ?? 0} justificatifs manquants`, icon: <Paperclip />, tone: "neutral" };
    case "profile_incomplete":
      return { title: "Ton profil est incomplet", icon: <UserRound />, tone: "neutral" };
  }
}
