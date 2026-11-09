"use client";

import { useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectItem } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useDb, actions } from "../../_data/store";
import { PAYMENT_METHODS, type BillingSettings, type PaymentMethod } from "../../_data/types";
import { routes } from "../../_layout/routes";
import { ProtoPage, ProtoTopBar } from "../../_layout/top-bar";
import { Chips } from "../../_ui/chips";
import { EInvoicingSetup } from "../documents/einvoicing-setup";
import { AppearanceFields, CompanyForm, NumberingFields } from "../facturation/company-form";
import { InvoicePreview } from "../facturation/invoice-preview";
import { SETTINGS, type SettingsSection } from "./settings-home";
import { EXTRA_SECTIONS } from "./settings-extra";

/** Une page de paramètres : titre et flèche retour dans la barre du haut, des blocs empilés. */
export function SettingsPage({ section }: { section: SettingsSection }) {
  const item = SETTINGS.flatMap((g) => g.items).find((i) => i.id === section);
  const Extra = EXTRA_SECTIONS[section];
  return (
    <>
      <ProtoTopBar title={item?.label ?? "Paramètres"} subtitle="Paramètres" backHref={routes.parametres} />
      <ProtoPage className="max-w-4xl gap-6">
        {section === "entreprise" ? <CompanySettings /> : section === "facturation" ? <BillingSettingsPage /> : section === "facturation-electronique" ? <EInvoicingSettings /> : Extra ? <Extra /> : null}
      </ProtoPage>
    </>
  );
}

/** Un bloc de réglages : titre, description, contenu, enregistrement. */
export function Block({ title, description, children, badge }: { title: string; description?: string; children: ReactNode; badge?: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-2xl p-6 inset-ring inset-ring-border">
      <div className="flex flex-col gap-1">
        <h2 className="flex items-center gap-2 text-heading-sm text-foreground">
          {title}
          {badge}
        </h2>
        {description && <p className="text-body-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}

function CompanySettings() {
  return (
    <Block title="Votre entreprise" description="Imprimé sur chaque document. Le SIRET, l’adresse et la TVA sont obligatoires pour facturer en réel.">
      <CompanyForm onDone={() => undefined} />
    </Block>
  );
}

function SaveButton({ onSave }: { onSave: () => Promise<unknown> }) {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      className="self-start"
      loading={busy}
      onClick={async () => {
        setBusy(true);
        await onSave();
        setBusy(false);
      }}
    >
      Enregistrer
    </Button>
  );
}

const TEMPLATES: { id: keyof BillingSettings["emails"]; label: string }[] = [
  { id: "invoice", label: "Envoi d’une facture" },
  { id: "quote", label: "Envoi d’un devis" },
  { id: "credit", label: "Envoi d’un avoir" },
  { id: "reminder", label: "Relance d’impayé" },
];

function BillingSettingsPage() {
  const db = useDb();
  const s = db.settings;
  const [numbering, setNumbering] = useState(s.numbering);
  const [term, setTerm] = useState(String(s.defaultTermDays));
  const [methods, setMethods] = useState<PaymentMethod[]>(s.acceptedMethods);
  const [mentions, setMentions] = useState(s.mentions);
  const [theme, setTheme] = useState(s.theme);
  const [tpl, setTpl] = useState<keyof BillingSettings["emails"]>("invoice");
  const [emails, setEmails] = useState(s.emails);
  const [signature, setSignature] = useState(s.signature ?? "");
  const issued = db.invoices.some((d) => d.number);

  return (
    <>
      <Block title="Numérotation" description="Une suite par type de document, sans trou.">
        {issued && db.billingMode === "real" && (
          <Alert tone="warning" title="Des documents sont déjà numérotés" description="Ne revenez pas en arrière : la suite doit rester continue. Vous pouvez changer le préfixe pour l’an prochain." />
        )}
        <NumberingFields value={numbering} onChange={setNumbering} />
        <SaveButton onSave={() => actions.updateSettings({ numbering })} />
      </Block>

      <Block title="Conditions de paiement" description="Proposées par défaut dans chaque nouvelle facture.">
        <div className="flex flex-col gap-2">
          <p className="text-label-md text-foreground">Délai de paiement</p>
          <Chips
            legend="Délai de paiement par défaut"
            options={[
              { value: "0", label: "À réception" },
              { value: "15", label: "15 jours" },
              { value: "30", label: "30 jours" },
              { value: "45", label: "45 jours" },
            ]}
            value={term}
            onChange={setTerm}
          />
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-label-md text-foreground">Moyens de paiement acceptés</p>
          <div className="flex flex-wrap gap-4">
            {(Object.keys(PAYMENT_METHODS) as PaymentMethod[]).map((m) => (
              <label key={m} className="flex items-center gap-2 text-body-sm text-foreground">
                <input
                  type="checkbox"
                  className="size-4 accent-primary"
                  checked={methods.includes(m)}
                  onChange={(e) => setMethods((ms) => (e.target.checked ? [...ms, m] : ms.filter((x) => x !== m)))}
                />
                {PAYMENT_METHODS[m]}
              </label>
            ))}
          </div>
        </div>
        <SaveButton onSave={() => actions.updateSettings({ defaultTermDays: Number(term), acceptedMethods: methods })} />
      </Block>

      <Block title="Mentions légales" description="Ajoutées en bas de vos documents. Les pénalités de retard et l’indemnité de 40 € sont toujours imprimées.">
        <Field label="Escompte">
          <Input value={mentions.escompte ?? ""} onChange={(e) => setMentions({ ...mentions, escompte: e.target.value })} />
        </Field>
        <Field label="Médiateur de la consommation" hint="Obligatoire si vous facturez des particuliers.">
          <Input value={mentions.mediator ?? ""} onChange={(e) => setMentions({ ...mentions, mediator: e.target.value })} placeholder="Médiateur : CM2C, 49 rue de Ponthieu, 75008 Paris" />
        </Field>
        <Field label="Conditions générales de vente" hint="Jointes à vos devis et factures.">
          <Textarea rows={3} value={mentions.cgv ?? ""} onChange={(e) => setMentions({ ...mentions, cgv: e.target.value })} />
        </Field>
        <Field label="Pied de page libre">
          <Input value={mentions.footer ?? ""} onChange={(e) => setMentions({ ...mentions, footer: e.target.value })} placeholder="Membre d’une association de gestion agréée…" />
        </Field>
        <SaveButton onSave={() => actions.updateSettings({ mentions })} />
      </Block>

      <Block title="Apparence" description="Logo, couleur et mise en page de vos documents.">
        <div className="grid grid-cols-[1fr_1.2fr] items-start gap-6">
          <div className="flex flex-col gap-5">
            <AppearanceFields value={theme} onChange={setTheme} />
            <SaveButton onSave={() => actions.updateSettings({ theme })} />
          </div>
          <div className="origin-top-left scale-[0.8]">
            <InvoicePreview lines={[{ label: "Prestation de conseil", quantity: 3, unitPrice: 80 }]} term={Number(term)} themeOverride={theme} />
          </div>
        </div>
      </Block>

      <Block title="E-mails d’envoi" description="Le message qui accompagne vos documents. Variables : {client}, {numero}, {montant}, {echeance}, {entreprise}, {signature}.">
        <div className="w-72">
          <Select value={tpl} onValueChange={(v) => setTpl(v as typeof tpl)} aria-label="Modèle">
            {TEMPLATES.map((t) => (
              <SelectItem key={t.id} value={t.id}>
                {t.label}
              </SelectItem>
            ))}
          </Select>
        </div>
        <Field label="Objet">
          <Input value={emails[tpl].subject} onChange={(e) => setEmails({ ...emails, [tpl]: { ...emails[tpl], subject: e.target.value } })} />
        </Field>
        <Field label="Message">
          <Textarea rows={6} value={emails[tpl].body} onChange={(e) => setEmails({ ...emails, [tpl]: { ...emails[tpl], body: e.target.value } })} />
        </Field>
        <Field label="Signature">
          <Input value={signature} onChange={(e) => setSignature(e.target.value)} />
        </Field>
        <SaveButton onSave={() => actions.updateSettings({ emails, signature })} />
      </Block>
      <RemindersBlock />
      <OnlinePaymentBlock />
    </>
  );
}

function RemindersBlock() {
  const db = useDb();
  const [enabled, setEnabled] = useState(db.settings.reminders.enabled);
  const [offsets, setOffsets] = useState(db.settings.reminders.offsets);
  const pro = db.plan.tier === "pro" || db.plan.tier === "business";
  return (
    <Block
      title="Relances automatiques"
      description="Abby relance vos clients en retard par e-mail, avec le modèle « Relance d’impayé »."
      badge={!pro ? <Badge variant="soft" tone="highlight" size="sm">Pro</Badge> : undefined}
    >
      <label className="flex items-center gap-3 text-body-sm text-foreground">
        <input type="checkbox" className="size-4 accent-primary" disabled={!pro} checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
        Relancer automatiquement les factures en retard
      </label>
      {enabled && (
        <div className="flex flex-col gap-2">
          <p className="text-label-md text-foreground">Calendrier (jours après l’échéance)</p>
          <div className="flex flex-wrap gap-2">
            {[1, 3, 7, 10, 15, 20, 30].map((d) => {
              const on = offsets.includes(d);
              return (
                <Button
                  key={d}
                  size="xs"
                  variant={on ? "primary" : "outline"}
                  onClick={() => setOffsets((o) => (on ? o.filter((x) => x !== d) : [...o, d].sort((a, b) => a - b)))}
                >
                  J+{d}
                </Button>
              );
            })}
          </div>
          <p className="text-body-xs text-muted-foreground">{offsets.length} relance{offsets.length > 1 ? "s" : ""} au plus par facture.</p>
        </div>
      )}
      <SaveButton onSave={() => actions.updateSettings({ reminders: { enabled, offsets } })} />
    </Block>
  );
}

function OnlinePaymentBlock() {
  const db = useDb();
  const o = db.settings.online;
  const paid = db.plan.tier !== "free";
  return (
    <Block
      title="Paiement en ligne"
      description="Vos clients paient vos factures par carte, depuis le lien de la facture. L’argent arrive sur votre compte sous deux jours."
      badge={o.stripe === "connected" ? <Badge variant="soft" tone="success" size="sm">Stripe connecté</Badge> : !paid ? <Badge variant="soft" tone="highlight" size="sm">Dès Start</Badge> : undefined}
    >
      {o.stripe === "connected" ? (
        <>
          <label className="flex items-center gap-3 text-body-sm text-foreground">
            <input
              type="checkbox"
              className="size-4 accent-primary"
              checked={o.byDefault}
              onChange={(e) => actions.updateSettings({ online: { ...o, byDefault: e.target.checked } })}
            />
            Proposer le paiement par carte sur chaque nouvelle facture
          </label>
          <p className="text-body-xs text-muted-foreground">Commission Stripe selon votre offre Abby. Détail dans votre espace Stripe.</p>
          <Button variant="outline" size="sm" className="self-start" onClick={() => actions.connectStripe(true)}>
            Déconnecter Stripe
          </Button>
        </>
      ) : (
        <Button className="self-start" disabled={!paid} onClick={() => actions.connectStripe()}>
          Connecter Stripe
        </Button>
      )}
    </Block>
  );
}

function EInvoicingSettings() {
  const db = useDb();
  const [setup, setSetup] = useState(false);
  const e = db.einvoicing;
  return (
    <>
      <Block
        title="Statut"
        badge={
          e.mandate === "signed" ? (
            <Badge variant="soft" tone="success" size="sm" iconLeft={<Check aria-hidden />}>
              Activée
            </Badge>
          ) : (
            <Badge variant="soft" tone="warning" size="sm">
              À activer
            </Badge>
          )
        }
      >
        <dl className="grid grid-cols-[12rem_1fr] gap-y-2 text-body-sm">
          <dt className="text-muted-foreground">Plateforme</dt>
          <dd className="text-foreground">Abby, plateforme agréée par l’État</dd>
          <dt className="text-muted-foreground">Mandat</dt>
          <dd className="text-foreground">{e.mandate === "signed" ? `Signé par ${e.signer ?? "vous"}` : "Non signé"}</dd>
          <dt className="text-muted-foreground">Annuaire</dt>
          <dd className="text-foreground">{e.directory === "registered" ? `Inscrit · adresse ${e.address}` : e.directory === "postponed" ? "Inscription reportée" : "Non inscrit"}</dd>
          <dt className="text-muted-foreground">Émission</dt>
          <dd className="text-foreground">Obligatoire à partir du 1er septembre 2027 ; vos factures B2B partent déjà par la plateforme.</dd>
        </dl>
        {(e.mandate !== "signed" || e.directory !== "registered") && (
          <Button className="self-start" onClick={() => setSetup(true)}>
            {e.mandate !== "signed" ? "Activer la facturation électronique" : "M’inscrire à l’annuaire"}
          </Button>
        )}
      </Block>
      {e.mandate === "signed" && (
        <Block title="Mandat" description="Vous pouvez le révoquer à tout moment : vos factures ne passeront plus par Abby.">
          <Button variant="outline" tone="destructive" className="self-start" onClick={() => actions.updateSettings({}, "Démo : la révocation n’est pas simulée")}>
            Révoquer le mandat
          </Button>
        </Block>
      )}
      {setup && <EInvoicingSetup onClose={() => setSetup(false)} />}
    </>
  );
}
