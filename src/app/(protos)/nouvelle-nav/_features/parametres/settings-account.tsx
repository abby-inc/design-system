"use client";

import { useState, type ComponentType } from "react";
import { Check, Copy, KeyRound, Link2, MessageCircle, Plus, RefreshCw, Trash2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectItem } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { formatDate, formatTime, maskIban } from "../../_data/format";
import { atLeast, PLAN_LABEL } from "../../_data/plans";
import { actions, toast, useDb } from "../../_data/store";
import type { PlanTier } from "../../_data/types";
import { ProtoTable, ProtoTd, ProtoTh, ProtoTr } from "../../_ui/table";
import { IntelligenceSettings } from "../intelligence/intelligence";
import { Block } from "./settings-section";

const saved = (what = "Réglages enregistrés") => toast(what);

function Profile() {
  const [f, setF] = useState({ first: "Camille", last: "Martin", email: "camille@exemple.fr", phone: "06 12 34 56 78" });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF((x) => ({ ...x, [k]: e.target.value }));
  return (
    <Block title="Vos informations" description="Votre identité de connexion. L’entreprise se règle dans Entreprise.">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Prénom">
          <Input value={f.first} onChange={set("first")} />
        </Field>
        <Field label="Nom">
          <Input value={f.last} onChange={set("last")} />
        </Field>
        <Field label="E-mail de connexion" hint="Un code de vérification est envoyé à la nouvelle adresse.">
          <Input type="email" value={f.email} onChange={set("email")} />
        </Field>
        <Field label="Téléphone">
          <Input value={f.phone} onChange={set("phone")} />
        </Field>
      </div>
      <Button className="self-start" onClick={() => saved("Profil enregistré")}>
        Enregistrer
      </Button>
    </Block>
  );
}

function Security() {
  const [twoFa, setTwoFa] = useState<"none" | "passkey" | "app">("none");
  const [confirm, setConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [now] = useState(() => Date.now());
  const sessions = [
    { device: "Mac · Chrome", place: "Lyon", at: new Date(now).toISOString(), current: true },
    { device: "iPhone · App Abby", place: "Lyon", at: new Date(now - 86_400_000).toISOString() },
    { device: "Windows · Edge", place: "Paris", at: new Date(now - 9 * 86_400_000).toISOString() },
  ];
  return (
    <>
      <Block title="Mot de passe et connexion" description="Connexion par e-mail et mot de passe, ou par Google et Apple.">
        <Button variant="secondary" className="self-start" onClick={() => toast("Un lien de changement de mot de passe vous a été envoyé", "info")}>
          Changer de mot de passe
        </Button>
      </Block>
      <Block
        title="Double authentification"
        description="Un deuxième facteur à chaque connexion : votre compte pro et vos déclarations sont mieux protégés."
        badge={
          twoFa !== "none" ? (
            <Badge variant="soft" tone="success" size="sm">
              Activée
            </Badge>
          ) : undefined
        }
      >
        <div className="flex gap-2">
          <Button variant={twoFa === "passkey" ? "primary" : "outline"} size="sm" onClick={() => (setTwoFa("passkey"), saved("Clé d’accès enregistrée"))}>
            Clé d’accès (Face ID, Touch ID)
          </Button>
          <Button variant={twoFa === "app" ? "primary" : "outline"} size="sm" onClick={() => (setTwoFa("app"), saved("Application d’authentification liée"))}>
            Application d’authentification
          </Button>
          {twoFa !== "none" && (
            <Button variant="ghost" size="sm" onClick={() => (setTwoFa("none"), saved("Double authentification désactivée"))}>
              Désactiver
            </Button>
          )}
        </div>
      </Block>
      <Block title="Connexions récentes">
        <ProtoTable>
          <thead>
            <tr>
              <ProtoTh>Appareil</ProtoTh>
              <ProtoTh>Lieu</ProtoTh>
              <ProtoTh>Dernière activité</ProtoTh>
              <ProtoTh />
            </tr>
          </thead>
          <tbody>
            {sessions.map((s) => (
              <ProtoTr key={s.device}>
                <ProtoTd className="text-label-md">{s.device}</ProtoTd>
                <ProtoTd className="text-muted-foreground">{s.place}</ProtoTd>
                <ProtoTd className="text-muted-foreground">
                  {formatDate(s.at)} à {formatTime(s.at)}
                </ProtoTd>
                <ProtoTd align="right">
                  {s.current ? (
                    <Badge variant="soft" size="sm">
                      Cet appareil
                    </Badge>
                  ) : (
                    <Button variant="ghost" size="xs" onClick={() => saved("Session déconnectée")}>
                      Déconnecter
                    </Button>
                  )}
                </ProtoTd>
              </ProtoTr>
            ))}
          </tbody>
        </ProtoTable>
      </Block>
      <Block title="Supprimer mon compte" description="Vos données sont supprimées après 30 jours. Les documents comptables restent exportables jusque-là.">
        <Button variant="outline" tone="destructive" className="self-start" onClick={() => setDeleting(true)}>
          Supprimer mon compte
        </Button>
      </Block>
      <Dialog open={deleting} onOpenChange={setDeleting}>
        <DialogContent>
          <DialogTitle>Supprimer votre compte ?</DialogTitle>
          <DialogDescription>Abby vous envoie un code par e-mail pour confirmer. Pensez à exporter vos livres et votre FEC avant.</DialogDescription>
          <DialogBody>
            <Field label="Tapez SUPPRIMER pour continuer">
              <Input value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            </Field>
          </DialogBody>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setDeleting(false)}>
              Annuler
            </Button>
            <Button
              tone="destructive"
              disabled={confirm.trim().toUpperCase() !== "SUPPRIMER"}
              onClick={() => (setDeleting(false), toast("Démo : la suppression n’est pas simulée", "info"))}
            >
              Recevoir le code
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

const EVENTS = [
  "Facture payée ou acceptée",
  "Facture refusée",
  "Devis signé",
  "Facture fournisseur reçue",
  "Déclaration prête ou échéance proche",
  "Transactions catégorisées par Abby",
  "Justificatifs manquants",
  "Compte pro et cartes",
];
const CHANNELS = ["Boîte de réception", "E-mail", "Mobile"] as const;

function Notifications() {
  const [on, setOn] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(EVENTS.flatMap((e) => CHANNELS.map((c) => [`${e}|${c}`, c !== "E-mail" || e.includes("Déclaration") || e.includes("refusée")]))),
  );
  return (
    <Block title="Ce qui vous est signalé, et où" description="La boîte de réception garde tout ; e-mail et mobile, seulement ce que vous choisissez.">
      <ProtoTable>
        <thead>
          <tr>
            <ProtoTh>Événement</ProtoTh>
            {CHANNELS.map((c) => (
              <ProtoTh key={c} align="center">
                {c}
              </ProtoTh>
            ))}
          </tr>
        </thead>
        <tbody>
          {EVENTS.map((e) => (
            <ProtoTr key={e}>
              <ProtoTd>{e}</ProtoTd>
              {CHANNELS.map((c) => (
                <ProtoTd key={c} align="center">
                  <input
                    type="checkbox"
                    aria-label={`${e} : ${c}`}
                    className="size-4 accent-primary"
                    disabled={c === "Boîte de réception"}
                    checked={on[`${e}|${c}`]}
                    onChange={(ev) => setOn((x) => ({ ...x, [`${e}|${c}`]: ev.target.checked }))}
                  />
                </ProtoTd>
              ))}
            </ProtoTr>
          ))}
        </tbody>
      </ProtoTable>
      <Button className="self-start" onClick={() => saved()}>
        Enregistrer
      </Button>
    </Block>
  );
}

// Tarifs mensuels repris des offres de création (docs/sujets/revamp/onboarding/specs.md).
const PLANS: { tier: PlanTier; price: string; points: string[] }[] = [
  { tier: "free", price: "0 €", points: ["Factures et devis illimités", "Saisie manuelle des recettes et dépenses", "Rappels de déclaration"] },
  { tier: "start", price: "13,20 €", points: ["Compte pro et carte", "Envoi par e-mail, paiement en ligne", "Déclaration URSSAF depuis Abby"] },
  { tier: "pro", price: "22,80 €", points: ["Synchronisation d’une banque", "Comptabilité automatisée, TVA", "Relances et factures récurrentes"] },
  { tier: "business", price: "46,80 €", points: ["Plusieurs banques, collaborateurs", "Expert-comptable, déclaration de revenus", "Stock, multi-devises, assistance juridique"] },
];

function Subscription() {
  const db = useDb();
  const [cancel, setCancel] = useState<"reason" | "offer" | null>(null);
  const [modules, setModules] = useState({ sap: false, creation: false });
  const current = db.plan.tier;
  return (
    <>
      <Block
        title="Votre offre"
        badge={
          <Badge variant="soft" tone="highlight" size="sm">
            {PLAN_LABEL[current]}
          </Badge>
        }
      >
        <div className="grid grid-cols-4 gap-3">
          {PLANS.map((p) => (
            <div key={p.tier} className={cn("flex flex-col gap-3 rounded-2xl p-4 inset-ring", p.tier === current ? "bg-muted inset-ring-2 inset-ring-primary" : "inset-ring-border")}>
              <div className="flex flex-col">
                <span className="text-label-md text-foreground">{PLAN_LABEL[p.tier]}</span>
                <span className="text-heading-sm tabular-nums text-foreground">
                  {p.price}
                  {p.tier !== "free" && <span className="text-body-xs text-muted-foreground"> / mois</span>}
                </span>
              </div>
              <ul className="flex flex-1 flex-col gap-1 text-body-xs text-muted-foreground">
                {p.points.map((x) => (
                  <li key={x} className="flex gap-1.5">
                    <Check aria-hidden className="mt-0.5 icon-xs shrink-0" />
                    {x}
                  </li>
                ))}
              </ul>
              {p.tier === current ? (
                <Badge variant="soft" size="sm" className="self-start">
                  Offre actuelle
                </Badge>
              ) : (
                <Button size="sm" variant={atLeast(p.tier, current) ? "primary" : "outline"} onClick={() => actions.setPlan(p.tier)}>
                  {atLeast(p.tier, current) ? "Passer à" : "Revenir à"} {PLAN_LABEL[p.tier]}
                </Button>
              )}
            </div>
          ))}
        </div>
        <p className="text-body-xs text-muted-foreground">Changement immédiat, calculé au prorata. Essai Business de 14 jours disponible une fois.</p>
      </Block>
      {current !== "free" && (
        <Block title="Paiement">
          <dl className="grid grid-cols-[12rem_1fr] gap-y-2 text-body-sm">
            <dt className="text-muted-foreground">Moyen de paiement</dt>
            <dd className="text-foreground">Carte bancaire enregistrée</dd>
            <dt className="text-muted-foreground">Prochain prélèvement</dt>
            <dd className="text-foreground">1er décembre 2026</dd>
          </dl>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => toast("La page de paiement sécurisée s’ouvre ici dans le produit", "info")}>
              Changer de moyen de paiement
            </Button>
            <Button variant="ghost" size="sm" onClick={() => toast("Factures Abby téléchargées (ZIP)")}>
              Télécharger mes factures Abby
            </Button>
          </div>
        </Block>
      )}
      <Block title="Modules complémentaires">
        <label className="flex items-center gap-3 text-body-sm text-foreground">
          <input
            type="checkbox"
            className="size-4 accent-primary"
            checked={modules.sap}
            onChange={(e) => (setModules((m) => ({ ...m, sap: e.target.checked })), saved(e.target.checked ? "Module services à la personne ajouté" : "Module retiré"))}
          />
          Services à la personne : avance immédiate URSSAF, attestations fiscales
        </label>
        <label className="flex items-center gap-3 text-body-sm text-foreground">
          <input type="checkbox" className="size-4 accent-primary" checked={modules.creation} onChange={(e) => (setModules((m) => ({ ...m, creation: e.target.checked })), saved())} />
          Accompagnement à la création d’entreprise
        </label>
      </Block>
      {current !== "free" && (
        <Block title="Mettre en pause ou résilier">
          <Button variant="outline" tone="destructive" className="self-start" onClick={() => setCancel("reason")}>
            Résilier mon abonnement
          </Button>
        </Block>
      )}
      <Dialog open={!!cancel} onOpenChange={(o) => !o && setCancel(null)}>
        <DialogContent>
          {cancel === "reason" ? (
            <>
              <DialogTitle>Pourquoi partez-vous ?</DialogTitle>
              <DialogBody className="gap-2">
                {["Trop cher", "Activité en pause", "Il me manque une fonctionnalité", "Je change d’outil"].map((r) => (
                  <Button key={r} variant="outline" onClick={() => setCancel("offer")}>
                    {r}
                  </Button>
                ))}
              </DialogBody>
            </>
          ) : (
            <>
              <DialogTitle>Mettre en pause plutôt ?</DialogTitle>
              <DialogDescription>Gardez vos données et votre numérotation, sans payer, pendant 3 mois. Votre abonnement reprend ensuite.</DialogDescription>
              <DialogFooter>
                <Button variant="secondary" onClick={() => (setCancel(null), actions.setPlan("free"))}>
                  Résilier quand même
                </Button>
                <Button onClick={() => (setCancel(null), saved("Abonnement en pause pour 3 mois"))}>Mettre en pause 3 mois</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function Team() {
  const db = useDb();
  const business = db.plan.tier === "business";
  const [members, setMembers] = useState([{ name: "Camille Martin", email: "camille@exemple.fr", role: "Propriétaire", status: "Actif" }]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Expert-comptable");
  return (
    <Block
      title="Équipe et expert-comptable"
      description="Votre comptable consulte vos livres, documents et transactions, et télécharge le FEC. Un collaborateur facture avec vous."
      badge={
        !business ? (
          <Badge variant="soft" tone="highlight" size="sm">
            Business
          </Badge>
        ) : undefined
      }
    >
      <ProtoTable>
        <tbody>
          {members.map((m) => (
            <ProtoTr key={m.email}>
              <ProtoTd className="text-label-md">{m.name}</ProtoTd>
              <ProtoTd className="text-muted-foreground">{m.email}</ProtoTd>
              <ProtoTd>{m.role}</ProtoTd>
              <ProtoTd>
                <Badge variant="soft" tone={m.status === "Actif" ? "success" : "neutral"} size="sm">
                  {m.status}
                </Badge>
              </ProtoTd>
            </ProtoTr>
          ))}
        </tbody>
      </ProtoTable>
      <div className="grid grid-cols-[1fr_14rem_auto] items-end gap-3">
        <Field label="Inviter par e-mail">
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={!business} placeholder="comptable@cabinet.fr" />
        </Field>
        <Field label="Rôle">
          <Select value={role} onValueChange={setRole} disabled={!business}>
            <SelectItem value="Expert-comptable">Expert-comptable</SelectItem>
            <SelectItem value="Collaborateur">Collaborateur</SelectItem>
          </Select>
        </Field>
        <Button
          iconLeft={<Plus />}
          disabled={!business || !email.includes("@")}
          onClick={() => {
            setMembers((m) => [...m, { name: email.split("@")[0], email, role, status: "Invité" }]);
            setEmail("");
            saved("Invitation envoyée");
          }}
        >
          Inviter
        </Button>
      </div>
    </Block>
  );
}

function Banks() {
  const db = useDb();
  const banks = db.accounts.filter((a) => a.type === "bridge");
  const pro = db.accounts.find((a) => a.type === "pro");
  const [closing, setClosing] = useState(false);
  return (
    <>
      <Block title="Banques connectées" description="Abby récupère vos transactions chaque jour. Une connexion expire tous les 180 jours : il suffit de la renouveler.">
        {banks.length === 0 ? (
          <p className="text-body-sm text-muted-foreground">Aucune banque connectée. Ajoutez-en une depuis Comptes.</p>
        ) : (
          <ProtoTable>
            <tbody>
              {banks.map((b) => (
                <ProtoTr key={b.id}>
                  <ProtoTd className="text-label-md">{b.name}</ProtoTd>
                  <ProtoTd className="text-muted-foreground">{maskIban(b.iban)}</ProtoTd>
                  <ProtoTd className="text-muted-foreground">Mise à jour {b.lastSyncAt ? `le ${formatDate(b.lastSyncAt)} à ${formatTime(b.lastSyncAt)}` : "—"}</ProtoTd>
                  <ProtoTd align="right">
                    <span className="flex justify-end gap-1">
                      <Button variant="ghost" size="xs" iconLeft={<RefreshCw />} onClick={() => actions.bankSync(b.id, 2)}>
                        Synchroniser
                      </Button>
                      <Button variant="ghost" size="xs" onClick={() => saved("Connexion renouvelée pour 180 jours")}>
                        Renouveler
                      </Button>
                      <Button variant="ghost" size="xs" tone="destructive" onClick={() => actions.disconnectBank(b.id)}>
                        Déconnecter
                      </Button>
                    </span>
                  </ProtoTd>
                </ProtoTr>
              ))}
            </tbody>
          </ProtoTable>
        )}
      </Block>
      <Block title="Compte pro" description={pro ? `Ouvert · ${maskIban(pro.iban)}` : "Pas encore de compte pro. Ouvrez-le depuis Comptes (dès Start)."}>
        {pro && (
          <>
            <Field label="Langue des documents officiels (relevés, RIB)">
              <Select value="fr" onValueChange={() => saved()}>
                <SelectItem value="fr">Français</SelectItem>
                <SelectItem value="en">Anglais</SelectItem>
              </Select>
            </Field>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => toast("Conditions générales Swan téléchargées")}>
                Conditions générales du compte
              </Button>
              <Button variant="outline" size="sm" tone="destructive" onClick={() => setClosing(true)}>
                Clôturer le compte pro
              </Button>
            </div>
          </>
        )}
      </Block>
      <Dialog open={closing} onOpenChange={setClosing}>
        <DialogContent>
          <DialogTitle>Clôturer votre compte pro ?</DialogTitle>
          <DialogDescription>
            Avant la clôture : videz le solde vers un autre compte, résiliez vos cartes, et prévenez vos clients de votre nouveau RIB. Une validation forte vous sera
            demandée.
          </DialogDescription>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setClosing(false)}>
              Annuler
            </Button>
            <Button tone="destructive" onClick={() => (setClosing(false), toast("Démo : la clôture n’est pas simulée", "info"))}>
              Démarrer la clôture
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function Integrations() {
  const [stripeApp, setStripeApp] = useState(false);
  const [keys, setKeys] = useState<{ name: string; created: string; value: string }[]>([]);
  const [shown, setShown] = useState<string | null>(null);
  const apps = [
    {
      name: "Stripe",
      text: "Créez une facture Abby pour chaque paiement Stripe",
      on: stripeApp,
      toggle: () => (setStripeApp((x) => !x), saved(stripeApp ? "Stripe App désactivée" : "Stripe App connectée")),
    },
    { name: "Make", text: "Automatisez vos tâches entre Abby et vos outils", on: false, toggle: () => toast("Connexion Make : à brancher", "info") },
    { name: "Google Drive", text: "Rangez une copie de vos documents dans votre Drive", on: false, toggle: () => toast("Connexion Google Drive : à brancher", "info") },
    { name: "Shopify", text: "Facturez vos commandes en ligne automatiquement", on: false, soon: true, toggle: () => undefined },
  ];
  return (
    <>
      <Block title="Applications">
        <div className="grid grid-cols-2 gap-3">
          {apps.map((a) => (
            <div key={a.name} className="flex items-start gap-3 rounded-2xl p-4 inset-ring inset-ring-border">
              <span className="flex size-10 items-center justify-center rounded-xl bg-muted text-label-md text-foreground">{a.name.slice(0, 2)}</span>
              <span className="flex flex-1 flex-col">
                <span className="flex items-center gap-2 text-label-md text-foreground">
                  {a.name}
                  {a.on && (
                    <Badge variant="soft" tone="success" size="sm">
                      Connectée
                    </Badge>
                  )}
                  {a.soon && (
                    <Badge variant="soft" size="sm">
                      Bientôt
                    </Badge>
                  )}
                </span>
                <span className="text-body-xs text-muted-foreground">{a.text}</span>
              </span>
              {!a.soon && (
                <Button variant={a.on ? "ghost" : "outline"} size="xs" onClick={a.toggle}>
                  {a.on ? "Déconnecter" : "Connecter"}
                </Button>
              )}
            </div>
          ))}
        </div>
      </Block>
      <Block title="Assistants IA (MCP)" description="Donnez à Claude ou ChatGPT un accès à vos données Abby, en lecture ou pour agir (créer une facture, préparer une déclaration).">
        <div className="flex items-center gap-2">
          <div className="w-80">
            <Input readOnly value="https://mcp.abby.fr" aria-label="Adresse du serveur MCP Abby" />
          </div>
          <Button variant="secondary" size="sm" iconLeft={<Copy />} onClick={() => (void navigator.clipboard?.writeText("https://mcp.abby.fr"), toast("Adresse copiée"))}>
            Copier
          </Button>
        </div>
      </Block>
      <Block title="Clés API" description="Pour vos propres outils. Une clé ne s’affiche qu’une fois : gardez-la en lieu sûr.">
        {keys.map((k) => (
          <div key={k.name} className="flex items-center gap-3 text-body-sm">
            <KeyRound aria-hidden className="icon-sm text-muted-foreground" />
            <span className="text-foreground">{k.name}</span>
            <span className="text-muted-foreground">créée le {formatDate(k.created)}</span>
            <code className="rounded bg-muted px-2 text-body-xs">{shown === k.name ? k.value : "abby_demo_••••••••"}</code>
            <Button variant="ghost" size="xs" tone="destructive" iconLeft={<Trash2 />} className="ml-auto" onClick={() => (setKeys((ks) => ks.filter((x) => x !== k)), saved("Clé révoquée"))}>
              Révoquer
            </Button>
          </div>
        ))}
        <Button
          variant="secondary"
          className="self-start"
          iconLeft={<Plus />}
          onClick={() => {
            const name = `Clé ${keys.length + 1}`;
            setKeys((ks) => [...ks, { name, created: new Date().toISOString(), value: `abby_demo_${Math.random().toString(36).slice(2, 12)}` }]);
            setShown(name);
          }}
        >
          Créer une clé
        </Button>
      </Block>
    </>
  );
}

function Referral() {
  return (
    <Block title="Parrainez, gagnez des mois offerts" description="Votre filleul a un mois offert ; vous gagnez un mois par filleul abonné, et une récompense selon votre offre.">
      <div className="flex items-center gap-2">
        <div className="w-80">
          <Input readOnly value="https://abby.fr/r/CAMILLE24" aria-label="Lien de parrainage" />
        </div>
        <Button variant="secondary" size="sm" iconLeft={<Link2 />} onClick={() => (void navigator.clipboard?.writeText("https://abby.fr/r/CAMILLE24"), toast("Lien copié"))}>
          Copier le lien
        </Button>
      </div>
      <dl className="grid grid-cols-3 gap-3">
        {[
          ["Invitations envoyées", "4"],
          ["Filleuls abonnés", "2"],
          ["Mois gagnés", "2"],
        ].map(([k, v]) => (
          <div key={k} className="flex flex-col gap-0.5 rounded-xl bg-muted p-3">
            <dt className="text-body-xs text-muted-foreground">{k}</dt>
            <dd className="text-heading-sm tabular-nums text-foreground">{v}</dd>
          </div>
        ))}
      </dl>
    </Block>
  );
}

function Help() {
  const db = useDb();
  const business = db.plan.tier === "business";
  return (
    <>
      <Block title="Besoin d’aide ?">
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => toast("Le centre d’aide s’ouvre dans un nouvel onglet", "info")}>
            Centre d’aide
          </Button>
          <Button iconLeft={<MessageCircle />} disabled={db.plan.tier === "free"} onClick={() => toast("Le chat s’ouvre ici dans le produit", "info")}>
            Discuter avec nous {db.plan.tier === "free" ? "(dès Start)" : ""}
          </Button>
          <Button variant="secondary" onClick={() => saved("Demande envoyée, réponse sous 24 h ouvrées")}>
            Envoyer une demande
          </Button>
          <Button variant="ghost" disabled={!atLeast(db.plan.tier, "pro")} onClick={() => toast("Prise de rendez-vous ouverte", "info")}>
            Prendre rendez-vous (Pro)
          </Button>
        </div>
      </Block>
      <Block title="Ressources" description="Tutoriels, webinaires, communauté d’indépendants.">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => toast("Tutoriels ouverts", "info")}>
            Tutoriels
          </Button>
          <Button variant="outline" size="sm" onClick={() => toast("Prochain webinaire : jeudi 18 h", "info")}>
            Webinaires
          </Button>
          <Button variant="outline" size="sm" onClick={() => toast("Communauté ouverte", "info")}>
            Communauté
          </Button>
        </div>
      </Block>
      <Block
        title="Assistance juridique"
        badge={
          !business ? (
            <Badge variant="soft" tone="highlight" size="sm">
              Business
            </Badge>
          ) : undefined
        }
        description="Des juristes répondent à vos questions (contrats, litiges clients, statut)."
      >
        <Button variant="secondary" className="self-start" disabled={!business} onClick={() => saved("Question envoyée aux juristes")}>
          Poser une question
        </Button>
      </Block>
    </>
  );
}

function Experimental() {
  const [on, setOn] = useState<Record<string, boolean>>({});
  const features = [
    ["Rapprochement automatique des virements groupés", "Un virement qui paie plusieurs factures est réparti tout seul."],
    ["Lecture des justificatifs envoyés par e-mail", "Transférez vos factures à votre adresse Abby, elles se rangent seules."],
    ["Prévision de trésorerie", "Vos soldes à 30 jours, d’après vos factures et dépenses récurrentes."],
  ];
  return (
    <Block title="En avant-première" description="Des fonctions en cours de finition. Vos retours nous aident à les terminer.">
      {features.map(([name, text]) => (
        <label key={name} className="flex items-start gap-3 text-body-sm">
          <input type="checkbox" className="mt-0.5 size-4 accent-primary" checked={!!on[name]} onChange={(e) => (setOn((x) => ({ ...x, [name]: e.target.checked })), saved())} />
          <span className="flex flex-col">
            <span className="text-label-md text-foreground">{name}</span>
            <span className="text-muted-foreground">{text}</span>
          </span>
        </label>
      ))}
      <Alert tone="info" title="Une idée ?" description="Proposez-la et votez pour celles des autres sur notre page de suggestions." />
    </Block>
  );
}

/** Pages « Votre compte » et « Aller plus loin » des paramètres. */
export const ACCOUNT_SECTIONS: Record<string, ComponentType | undefined> = {
  profil: Profile,
  securite: Security,
  notifications: Notifications,
  abonnement: Subscription,
  equipe: Team,
  banques: Banks,
  integrations: Integrations,
  parrainage: Referral,
  aide: Help,
  experimental: Experimental,
  intelligence: IntelligenceSettings,
};
