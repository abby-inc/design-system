"use client";

import { isBillable } from "../_data/selectors";

import { useState } from "react";
import { Building2, CreditCard, FileText, FlaskConical, Inbox, Server, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Select, SelectItem } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { SCENARIOS } from "../_data/scenarios";
import { contactName } from "../_data/selectors";
import { actions, useDb, useStore } from "../_data/store";
import type { ScenarioId } from "../_data/types";
import { formatAmount, formatTime } from "../_data/format";
import { Chips } from "../_ui/chips";

// Panneau de démo (spec §7) : simule tout ce qui viendrait de l'extérieur. ⌘ + . pour l'ouvrir.
// Chaque bouton appelle le backend simulé (webhook, job), exactement comme un vrai événement.

const INVOICE_STATUS: Record<string, string> = {
  sent: "Envoyée",
  accepted: "Acceptée",
  payment_pending: "Paiement en cours",
  refused: "Refusée",
  paid: "Payée",
  draft: "Brouillon",
};

export function DemoPanel() {
  const open = useStore((s) => s.demoOpen);
  if (!open) return null;
  return (
    <aside
      aria-label="Panneau de démo"
      className="fixed right-4 bottom-4 z-popover flex max-h-[calc(100dvh-2rem)] w-96 flex-col overflow-hidden rounded-3xl bg-popover text-popover-foreground shadow-2xl inset-ring inset-ring-border"
    >
      <div className="flex items-center gap-2 border-b border-border px-5 py-3">
        <FlaskConical aria-hidden className="icon-md" />
        <span className="flex-1 text-label-lg">Panneau de démo</span>
        <span className="text-body-xs text-muted-foreground">⌘ .</span>
        <IconButton size="sm" icon={<X />} aria-label="Fermer le panneau de démo" onClick={() => actions.toggleDemo(false)} />
      </div>
      <div className="flex flex-col gap-5 overflow-y-auto px-5 py-4">
        <ScenarioSection />
        <Separator spacing="none" />
        <InvoicingSection />
        <Separator spacing="none" />
        <ReceivedSection />
        <Separator spacing="none" />
        <BankSection />
        <Separator spacing="none" />
        <SwanSection />
        <Separator spacing="none" />
        <BackendSection />
      </div>
    </aside>
  );
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="flex items-center gap-2 text-label-md text-foreground [&_svg]:icon-sm">
        {icon}
        {title}
      </h2>
      {children}
    </section>
  );
}

function ScenarioSection() {
  const db = useDb();
  const [scenario, setScenario] = useState<ScenarioId>(db.scenario);
  return (
    <Section icon={<FlaskConical />} title="Scénario et plan">
      <div className="flex gap-2">
        <div className="min-w-0 flex-1">
          <Select value={scenario} onValueChange={(v) => setScenario(v as ScenarioId)} aria-label="Scénario">
            {SCENARIOS.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.label}
              </SelectItem>
            ))}
          </Select>
        </div>
        <Button variant="secondary" onClick={() => actions.loadScenario(scenario)}>
          Charger
        </Button>
      </div>
      <Button variant="outline" size="sm" className="self-start" onClick={() => actions.loadScenario(db.scenario)}>
        Réinitialiser « {SCENARIOS.find((s) => s.id === db.scenario)?.label} »
      </Button>
      <Chips
        legend="Plan"
        options={[
          { value: "free", label: "Free" },
          { value: "start", label: "Start" },
          { value: "pro", label: "Pro" },
          { value: "business", label: "Business" },
        ]}
        value={db.plan.tier}
        onChange={(t) => actions.setPlan(t)}
      />
    </Section>
  );
}

function InvoicingSection() {
  const db = useDb();
  const candidates = db.invoices.filter((i) => isBillable(i) && ["sent", "accepted", "payment_pending"].includes(i.status));
  const [id, setId] = useState(candidates[0]?.id ?? "");
  const [refusing, setRefusing] = useState(false);
  const [reason, setReason] = useState("");
  const inv = db.invoices.find((i) => i.id === id && candidates.includes(i)) ?? candidates[0];
  const s = inv?.status;
  return (
    <Section icon={<FileText />} title="Facturation électronique">
      {!inv ? (
        <p className="text-body-sm text-muted-foreground">Aucune facture envoyée. Envoyez une facture depuis Facturation.</p>
      ) : (
        <>
          <Select value={inv.id} onValueChange={setId} aria-label="Facture">
            {candidates.map((i) => (
              <SelectItem key={i.id} value={i.id}>
                {i.number} · {contactName(db, i.clientId)} · {formatAmount(i.amountTTC)}
              </SelectItem>
            ))}
          </Select>
          <p className="text-body-sm text-muted-foreground">
            Statut actuel : <Badge variant="soft" size="sm">{INVOICE_STATUS[inv.status]}</Badge>
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Button size="sm" variant="secondary" disabled={s !== "sent"} onClick={() => actions.invoiceEvent(inv.id, "accepted")}>
              Acceptée
            </Button>
            <Button size="sm" variant="secondary" disabled={s !== "sent"} onClick={() => setRefusing((r) => !r)}>
              Refusée…
            </Button>
            <Button size="sm" variant="secondary" disabled={s !== "accepted"} onClick={() => actions.invoiceEvent(inv.id, "payment_pending")}>
              Paiement en cours
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={s !== "accepted" && s !== "payment_pending"}
              onClick={() => actions.invoiceEvent(inv.id, "paid")}
            >
              Payée
            </Button>
          </div>
          {refusing && s === "sent" && (
            <div className="flex flex-col gap-2">
              <Textarea
                aria-label="Motif du refus"
                placeholder="Motif du client (ex. « Le bon de commande n’est pas mentionné »)"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={2}
              />
              <Button
                size="sm"
                tone="destructive"
                onClick={async () => {
                  await actions.invoiceEvent(inv.id, "refused", reason);
                  setRefusing(false);
                  setReason("");
                }}
              >
                Envoyer le refus
              </Button>
            </div>
          )}
        </>
      )}
    </Section>
  );
}

/** Factures fournisseurs reçues par la plateforme, et panne de la plateforme. */
function ReceivedSection() {
  const db = useDb();
  const active = db.einvoicing.mandate === "signed";
  return (
    <Section icon={<FileText />} title="Factures fournisseurs reçues">
      {!active && <p className="text-body-sm text-muted-foreground">Réception non activée dans ce scénario (Documents › Factures reçues).</p>}
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" disabled={!active} onClick={() => actions.receiveInvoice(true)}>
          Reçue, déjà payée
        </Button>
        <Button size="sm" variant="secondary" disabled={!active} onClick={() => actions.receiveInvoice(false)}>
          Reçue, à payer
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => actions.runReminders()}>
          Relances du jour
        </Button>
        <Button size="sm" variant="secondary" onClick={() => actions.runRecurring()}>
          Factures récurrentes du jour
        </Button>
        <Button size="sm" variant="secondary" onClick={() => actions.prepareDeclaration()}>
          Prochaine déclaration prête
        </Button>
      </div>
      <Button size="sm" variant="outline" className="self-start" onClick={() => actions.setPlatformDown(!db.einvoicing.platformDown)}>
        {db.einvoicing.platformDown ? "Rétablir la plateforme" : "Simuler une panne de la plateforme"}
      </Button>
    </Section>
  );
}

function BankSection() {
  const db = useDb();
  const synced = db.accounts.filter((a) => a.type !== "manual");
  const [accountId, setAccountId] = useState(synced[0]?.id ?? "");
  const [count, setCount] = useState("3");
  const acc = synced.find((a) => a.id === accountId) ?? synced[0];
  return (
    <>
      <Section icon={<Building2 />} title="Banque">
        {!acc ? (
          <p className="text-body-sm text-muted-foreground">Aucun compte pro ou bancaire. Ouvrez-en un depuis Comptes.</p>
        ) : (
          <div className="flex flex-col gap-2">
            <Select value={acc.id} onValueChange={setAccountId} aria-label="Compte à synchroniser">
              {synced.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.name}
                </SelectItem>
              ))}
            </Select>
            <div className="flex gap-2">
              <div className="w-20">
                <Input type="number" min={1} max={20} value={count} onChange={(e) => setCount(e.target.value)} aria-label="Nombre" />
              </div>
              <Button variant="secondary" className="flex-1" onClick={() => actions.bankSync(acc.id, Number(count) || 1)}>
                Synchroniser {count} transaction{Number(count) > 1 ? "s" : ""}
              </Button>
            </div>
          </div>
        )}
      </Section>
      <Separator spacing="none" />
      <Section icon={<Inbox />} title="Boîte de réception">
        <Button variant="secondary" className="self-start" onClick={() => actions.weeklyDigest()}>
          Générer le digest « à confirmer »
        </Button>
      </Section>
    </>
  );
}

const CARD_STATUS: Record<string, string> = {
  processing: "en cours de création",
  to_activate: "à activer",
  active: "active",
  blocked: "bloquée",
  canceled: "annulée",
};

/** Événements Swan du compte pro : exécution des virements, vie de la carte physique, blocages et annulations. */
function SwanSection() {
  const db = useDb();
  if (!db.banking) return null;
  const physical = db.banking.contract?.cards.find((c) => c.kind === "physical");
  const pending = db.banking.wires.filter((w) => w.status === "PENDING").length;
  const ev = (event: string, message: string) => () => actions.banking.cardEvent(event, message);
  return (
    <Section icon={<CreditCard />} title="Compte pro (Swan)">
      <p className="text-body-sm text-muted-foreground">Virements en cours : {pending}</p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" disabled={!pending} onClick={() => actions.banking.settleWires(false)}>
          Envoyer les virements en cours
        </Button>
        <Button size="sm" variant="secondary" disabled={!pending} onClick={() => actions.banking.settleWires(true)}>
          Les rejeter
        </Button>
      </div>
      <p className="text-body-sm text-muted-foreground">
        Carte physique : {physical ? CARD_STATUS[physical.status] : db.banking.contract ? "aucune" : "pas de contrat"}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" disabled={physical?.status !== "processing"} onClick={ev("ready", "Carte physique expédiée : à activer")}>
          Carte expédiée
        </Button>
        <Button size="sm" variant="secondary" disabled={physical?.status !== "active"} onClick={ev("pin_block", "Carte bloquée après 3 codes PIN erronés")}>
          3 PIN erronés
        </Button>
        <Button size="sm" variant="secondary" disabled={physical?.blockedBy !== "pin"} onClick={ev("pin_unlock_now", "Délai de 24 h écoulé")}>
          Passer les 24 h
        </Button>
        <Button size="sm" variant="secondary" disabled={!physical || physical.status === "canceled"} onClick={ev("swan_block", "Swan a bloqué la carte physique")}>
          Blocage Swan
        </Button>
        <Button size="sm" variant="secondary" disabled={!physical || physical.status === "canceled"} onClick={ev("fraud", "Swan a annulé la carte physique (fraude)")}>
          Fraude
        </Button>
        <Button size="sm" variant="secondary" disabled={physical?.status !== "processing" && physical?.status !== "to_activate"} onClick={ev("undelivered", "Carte physique non livrée")}>
          Non livrée
        </Button>
        <Button size="sm" variant="secondary" disabled={!db.banking.contract} onClick={ev("spend", "Paiement carte de 850 €")}>
          Paiement de 850 €
        </Button>
        <Button size="sm" variant="secondary" tone="destructive" disabled={!db.banking.contract} onClick={ev("contract_cancel", "Swan a annulé le contrat carte")}>
          Swan annule le contrat
        </Button>
      </div>
    </Section>
  );
}

function BackendSection() {
  const settings = useStore((s) => s.settings);
  const log = useStore((s) => s.log);
  return (
    <Section icon={<Server />} title="Backend simulé">
      <Chips
        legend="Latence"
        options={[
          { value: "0", label: "0 ms" },
          { value: "350", label: "350 ms" },
          { value: "1200", label: "1,2 s" },
        ]}
        value={String(settings.latency) as "0" | "350" | "1200"}
        onChange={(v) => actions.setSettings({ latency: Number(v) })}
      />
      <Chips
        legend="Erreurs serveur"
        options={[
          { value: "0", label: "Aucune" },
          { value: "0.3", label: "30 %" },
          { value: "1", label: "Toutes" },
        ]}
        value={String(settings.errorRate) as "0" | "0.3" | "1"}
        onChange={(v) => actions.setSettings({ errorRate: Number(v) })}
      />
      <div className="flex items-center justify-between">
        <span className="text-label-sm text-muted-foreground">Journal des appels</span>
        <Button variant="link" size="xs" onClick={actions.clearLog}>
          Vider
        </Button>
      </div>
      <ul className="flex flex-col gap-1 rounded-xl bg-surface-subtle p-2 font-mono text-body-xs">
        {log.length === 0 && <li className="text-muted-foreground">Aucun appel</li>}
        {log.slice(0, 12).map((e) => (
          <li key={e.id} className="flex gap-2" title={e.message}>
            <span className="text-muted-foreground">{formatTime(e.at)}</span>
            <span className={cn("w-8", e.status >= 400 ? "text-destructive" : "text-success-soft-foreground")}>{e.status}</span>
            <span className="w-11">{e.method}</span>
            <span className="min-w-0 flex-1 truncate">{e.path}</span>
            <span className="text-muted-foreground">{e.ms} ms</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}
