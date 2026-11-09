import { CalendarCheck, Rocket, CircleCheck, CircleX, FileCheck2, FileInput, Inbox, ListChecks, Paperclip, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { formatAmount } from "../../_data/format";
import { contactName, gettingStarted } from "../../_data/selectors";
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
      return { title: "Votre profil est incomplet", icon: <UserRound />, tone: "neutral" };
    case "received_invoice": {
      const r = db.received.find((x) => x.id === e.refId);
      return {
        title: `Facture reçue de ${r ? contactName(db, r.supplierId) : "votre fournisseur"} · ${r ? formatAmount(r.amountTTC) : ""}`,
        icon: <FileInput />,
        tone: "primary",
      };
    }
    case "einvoicing_setup":
      return { title: "Activez la réception de vos factures électroniques", icon: <Inbox />, tone: "highlight" };
    case "declaration_ready": {
      const d = db.declarations.find((x) => x.id === e.refId);
      return {
        title: `Votre déclaration ${d?.kind === "tva" ? "de TVA" : d?.kind === "ir" ? "de revenus" : d?.kind === "nova" ? "NOVA" : "URSSAF"} ${d?.period.toLowerCase() ?? ""} est prête`,
        icon: <CalendarCheck />,
        tone: "highlight",
      };
    }
    case "getting_started": {
      const steps = gettingStarted(db);
      return { title: `Premiers pas · ${steps.filter((x) => x.done).length} sur ${steps.length}`, icon: <Rocket />, tone: "highlight" };
    }
    case "quote_signed":
      return { title: `${who} a signé le devis ${inv?.number ?? ""}`, icon: <FileCheck2 />, tone: "primary" };
  }
}
