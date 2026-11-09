"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowUp, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { formatAmount, formatDate } from "../../_data/format";
import { contactName, daysOverdue, isBillable, remainingDue, revenueFor, urssafEstimate } from "../../_data/selectors";
import { actions, toast, useDb } from "../../_data/store";
import type { Db } from "../../_data/types";
import { routes } from "../../_layout/routes";
import { Block } from "../parametres/settings-section";
import { analytics } from "../analyses/metrics";

/** Ouvre l'assistant depuis n'importe où. */
export const openAssistant = () => window.dispatchEvent(new Event("abby:ai"));

type Action = { label: string; run: () => Promise<void> | void; primary?: boolean };
type Message = { from: "user" | "abby"; text: string; actions?: Action[]; done?: boolean };

const SUGGESTIONS = ["Qui me doit de l’argent ?", "Ma prochaine déclaration", "Combien ai-je gagné ce mois-ci ?", "Facture 2 journées à Café Fictif"];

/**
 * Abby Intelligence (simulée) : répond à partir des données du compte et propose d'agir. Toute action passe par un
 * bouton à confirmer : l'assistant ne crée, n'envoie ni ne paie rien seul.
 */
export function Assistant() {
  const db = useDb();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener("abby:ai", onOpen);
    return () => window.removeEventListener("abby:ai", onOpen);
  }, []);
  useEffect(() => end.current?.scrollIntoView({ behavior: "smooth" }), [messages]);

  const ask = (text: string) => {
    if (!text.trim()) return;
    setMessages((m) => [...m, { from: "user", text }, answer(db, text, router.push)]);
    setInput("");
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="right" className="max-w-120">
        <div className="flex items-center gap-2">
          <Sparkles aria-hidden className="icon-md text-primary" />
          <SheetTitle>Abby Intelligence</SheetTitle>
          <Badge variant="soft" tone="highlight" size="sm">
            Bêta
          </Badge>
        </div>
        <SheetDescription>Posez une question sur votre activité, ou demandez-lui de faire quelque chose. Elle vous demande toujours confirmation avant d’agir.</SheetDescription>
        <SheetBody className="gap-3 pt-2">
          {messages.length === 0 && (
            <div className="flex flex-col gap-2">
              {SUGGESTIONS.map((s) => (
                <Button key={s} variant="outline" size="sm" className="justify-start" onClick={() => ask(s)}>
                  {s}
                </Button>
              ))}
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={cn("flex flex-col gap-2", m.from === "user" ? "items-end" : "items-start")}>
              <p
                className={cn(
                  "max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-body-sm",
                  m.from === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
                )}
              >
                {m.text}
              </p>
              {m.actions && !m.done && (
                <div className="flex flex-wrap gap-2">
                  {m.actions.map((a) => (
                    <Button
                      key={a.label}
                      size="sm"
                      variant={a.primary ? "primary" : "secondary"}
                      onClick={async () => {
                        await a.run();
                        setMessages((ms) => ms.map((x, j) => (j === i ? { ...x, done: true } : x)));
                      }}
                    >
                      {a.label}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          ))}
          <div ref={end} />
        </SheetBody>
        <SheetFooter>
          <form
            className="flex w-full items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Demandez à Abby…"
              aria-label="Votre question"
              className="h-11 flex-1 rounded-full bg-muted px-4 text-body-sm text-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
            />
            <IconButton type="submit" icon={<ArrowUp />} aria-label="Envoyer" disabled={!input.trim()} />
          </form>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/** Les intentions comprises par la démo. Les réponses citent les vrais chiffres du compte. */
function answer(db: Db, raw: string, go: (href: string) => void): Message {
  const q = norm(raw);
  const open = db.invoices.filter((i) => isBillable(i) && ["sent", "accepted", "payment_pending"].includes(i.status));
  if (/doit|impaye|retard|encaiss/.test(q)) {
    const late = open.filter((i) => daysOverdue(i) > 0);
    const total = open.reduce((s, i) => s + remainingDue(i), 0);
    const lines = open
      .slice(0, 5)
      .map((i) => `• ${contactName(db, i.clientId)} : ${formatAmount(remainingDue(i))}${daysOverdue(i) > 0 ? ` (${daysOverdue(i)} j de retard)` : ""}`)
      .join("\n");
    return {
      from: "abby",
      text: `${formatAmount(total)} vous sont dus sur ${open.length} facture${open.length > 1 ? "s" : ""}, dont ${late.length} en retard.\n${lines}`,
      actions: late.length
        ? [
            {
              label: `Relancer les ${late.length} en retard`,
              primary: true,
              run: async () => {
                for (const i of late) await actions.remindInvoice(i.id, [db.contacts.find((c) => c.id === i.clientId)?.email ?? ""]);
              },
            },
            { label: "Voir les factures en retard", run: () => go(`${routes.facturation}?filtre=overdue`) },
          ]
        : undefined,
    };
  }
  if (/declar|urssaf|echeance|tva/.test(q)) {
    const next = db.declarations.filter((d) => d.status === "ready" || d.status === "upcoming").sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
    if (!next) return { from: "abby", text: "Aucune déclaration à venir. Connectez votre compte URSSAF pour qu’Abby suive vos échéances." };
    const est = next.kind === "urssaf" ? urssafEstimate(db, revenueFor(db, next.start, next.end).total).amount : undefined;
    return {
      from: "abby",
      text: `Votre prochaine déclaration : ${next.kind === "urssaf" ? "URSSAF" : next.kind === "tva" ? "TVA" : "revenus"} ${next.period.toLowerCase()}, avant le ${formatDate(next.dueDate)}.${est !== undefined ? ` Cotisations estimées : ${formatAmount(est)}.` : ""}${next.status === "ready" ? " Elle est prête à valider." : ""}`,
      actions:
        next.status === "ready"
          ? [
              {
                label: "La vérifier",
                primary: true,
                run: () => {
                  const ev = db.inbox.find((e) => e.kind === "declaration_ready" && e.refId === next.id);
                  go(ev ? `${routes.boite}?e=${ev.id}` : routes.boite);
                },
              },
            ]
          : undefined,
    };
  }
  if (/gagn|mois|resultat|chiffre/.test(q)) {
    const m = analytics(db, "3m").months.at(-1);
    return {
      from: "abby",
      text: `Ce mois-ci : ${formatAmount(m?.income ?? 0)} encaissés, ${formatAmount(m?.expenses ?? 0)} dépensés, soit un résultat de ${formatAmount((m?.income ?? 0) - (m?.expenses ?? 0))}.`,
      actions: [{ label: "Voir les analyses", run: () => go(routes.analyses) }],
    };
  }
  if (/factur|devis/.test(q)) {
    const client = db.contacts.find((c) => c.kind === "client" && q.includes(norm(c.name)));
    const days = Number(q.match(/(\d+)\s*(journee|jour)/)?.[1] ?? 0);
    const article = db.articles.find((a) => /journee|jour/.test(q) && norm(a.name).includes("journee"));
    if (!client) return { from: "abby", text: "Pour quel client ? Par exemple : « Facture 2 journées à Café Fictif »." };
    return {
      from: "abby",
      text: `Je prépare un brouillon de facture pour ${client.name}${days && article ? ` : ${days} × ${article.name} à ${formatAmount(article.unitPrice)} HT` : ""}. Vous le vérifiez avant l’envoi.`,
      actions: [
        {
          label: "Créer le brouillon",
          primary: true,
          run: async () => {
            const res = await actions.createInvoice({
              clientId: client.id,
              lines: days && article ? [{ label: article.name, quantity: days, unitPrice: article.unitPrice, unit: article.unit, articleId: article.id }] : [],
              vatRate: db.company?.vatRegime === "reel" ? 20 : null,
              paymentTermDays: client.defaultTermDays ?? db.settings.defaultTermDays,
            });
            if (res) go(routes.facture(res.id));
          },
        },
      ],
    };
  }
  return { from: "abby", text: "Je peux vous dire qui vous doit de l’argent, où en sont vos déclarations et vos chiffres du mois, ou préparer une facture." };
}

/** Réglages d'Abby Intelligence : activation, ce qu'elle a le droit de faire, historique. */
export function IntelligenceSettings() {
  const [mode, setMode] = useState<"read" | "act">("act");
  return (
    <>
      <Block
        title="Abby Intelligence"
        description="Un assistant qui connaît votre activité : il répond à vos questions et prépare factures, relances et déclarations."
        badge={
          <Badge variant="soft" tone="highlight" size="sm">
            Bêta
          </Badge>
        }
      >
        <Button className="self-start" iconLeft={<Sparkles />} onClick={openAssistant}>
          Ouvrir l’assistant
        </Button>
      </Block>
      <Block title="Ce qu’elle peut faire">
        <Choice on={mode === "read"} onClick={() => (setMode("read"), toast("Réglage enregistré"))} title="Répondre seulement" text="Elle lit vos données pour répondre, sans rien créer." />
        <Choice
          on={mode === "act"}
          onClick={() => (setMode("act"), toast("Réglage enregistré"))}
          title="Répondre et préparer"
          text="Elle prépare brouillons, relances et déclarations. Rien ne part sans votre confirmation."
        />
      </Block>
      <Block title="Historique" description="Vos échanges restent dans votre compte, jamais utilisés pour entraîner un modèle.">
        <Button variant="secondary" className="self-start" onClick={() => toast("Historique effacé")}>
          Effacer l’historique
        </Button>
      </Block>
    </>
  );
}

function Choice({ on, onClick, title, text }: { on: boolean; onClick: () => void; title: string; text: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "flex flex-col gap-0.5 rounded-2xl px-4 py-3 text-left outline-none inset-ring focus-visible:ring-[3px] focus-visible:ring-ring",
        on ? "bg-muted inset-ring-2 inset-ring-primary" : "inset-ring-border hover:bg-card-hover",
      )}
    >
      <span className="text-label-md text-foreground">{title}</span>
      <span className="text-body-sm text-muted-foreground">{text}</span>
    </button>
  );
}
