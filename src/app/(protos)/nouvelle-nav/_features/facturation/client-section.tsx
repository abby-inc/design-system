"use client";

import { useState } from "react";
import { Building2, MapPin, PencilLine, Plus, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { actions, useDb } from "../../_data/store";
import { Chips } from "../../_ui/chips";

const NEW = "__new__";

/**
 * Bloc Client de l'éditeur : chercher un client, ou le créer sans quitter la facture. Une fois choisi, une carte
 * le résume ; s'il manque l'adresse (obligatoire), on la complète ici même.
 */
export function ClientSection({
  clientId,
  onChange,
  invalid,
}: {
  clientId: string;
  onChange: (id: string) => void;
  invalid?: boolean;
}) {
  const db = useDb();
  const clients = db.contacts.filter((c) => c.kind === "client");
  const client = clients.find((c) => c.id === clientId);
  const [creating, setCreating] = useState(clients.length === 0);

  if (creating) {
    return (
      <NewClientForm
        onCancel={clients.length ? () => setCreating(false) : undefined}
        onCreated={(id) => {
          setCreating(false);
          onChange(id);
        }}
      />
    );
  }

  if (client) {
    return (
      <div className="flex flex-col gap-3 rounded-2xl p-4 inset-ring inset-ring-border">
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
            {client.type === "particulier" ? <User className="icon-sm" /> : <Building2 className="icon-sm" />}
          </span>
          <div className="flex min-w-0 flex-1 flex-col">
            <p className="flex items-center gap-2 text-label-md text-foreground">
              {client.name}
              <Badge variant="soft" size="sm">
                {client.type === "particulier" ? "Particulier" : "Entreprise"}
              </Badge>
            </p>
            {client.email && <p className="text-body-sm text-muted-foreground">{client.email}</p>}
            {client.address && <p className="text-body-sm text-muted-foreground">{client.address}</p>}
          </div>
          <Button variant="ghost" size="xs" iconLeft={<PencilLine />} onClick={() => onChange("")}>
            Changer
          </Button>
        </div>
        {!client.address && <AddressFix clientId={client.id} />}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <Combobox
        aria-label="Client"
        options={[
          ...clients.map((c) => ({ value: c.id, label: c.name })),
          { value: NEW, label: "+ Nouveau client" },
        ]}
        value=""
        onValueChange={(v) => (v === NEW ? setCreating(true) : onChange(v))}
        placeholder="Rechercher un client"
        searchPlaceholder="Nom du client"
        emptyText="Aucun client à ce nom"
        aria-invalid={invalid || undefined}
      />
      {/* Les clients récents, pour choisir sans chercher. */}
      <div className="flex flex-wrap gap-2">
        {recentClients(db).map((c) => (
          <Button key={c.id} variant="outline" size="xs" onClick={() => onChange(c.id)}>
            {c.name}
          </Button>
        ))}
        <Button variant="ghost" size="xs" iconLeft={<Plus />} onClick={() => setCreating(true)}>
          Nouveau client
        </Button>
      </div>
    </div>
  );
}

function recentClients(db: ReturnType<typeof useDb>) {
  const seen = new Set<string>();
  const sorted = [...db.invoices].sort((a, b) => (b.date ?? "9999").localeCompare(a.date ?? "9999"));
  for (const i of sorted) seen.add(i.clientId);
  const ids = [...seen].slice(0, 3);
  const fromInvoices = ids.map((id) => db.contacts.find((c) => c.id === id)).filter((c) => c?.kind === "client");
  return (fromInvoices.length ? fromInvoices : db.contacts.filter((c) => c.kind === "client").slice(0, 3)) as NonNullable<
    (typeof fromInvoices)[number]
  >[];
}

function AddressFix({ clientId }: { clientId: string }) {
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="flex items-end gap-2 rounded-xl bg-warning-soft p-3"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!address.trim()) return;
        setBusy(true);
        await actions.updateContact(clientId, { address: address.trim() });
        setBusy(false);
      }}
    >
      <div className="flex-1">
        <Field label="Adresse du client" hint="Obligatoire sur une facture. Elle sera aussi enregistrée dans tes contacts.">
          <Input iconLeft={<MapPin />} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Numéro, rue, code postal, ville" />
        </Field>
      </div>
      <Button type="submit" size="sm" loading={busy} className="mb-6">
        Ajouter
      </Button>
    </form>
  );
}

function NewClientForm({ onCreated, onCancel }: { onCreated: (id: string) => void; onCancel?: () => void }) {
  const [type, setType] = useState<"entreprise" | "particulier">("entreprise");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setTried(true);
    if (!name.trim() || !address.trim()) return;
    setBusy(true);
    const c = await actions.createClient({ type, name: name.trim(), email: email.trim() || undefined, address: address.trim() });
    setBusy(false);
    if (c) onCreated(c.id);
  };

  return (
    <div className="flex flex-col gap-4 rounded-2xl p-4 inset-ring inset-ring-border">
      <div className="flex items-center justify-between">
        <p className="text-label-md text-foreground">Nouveau client</p>
        <Chips
          legend="Type de client"
          options={[
            { value: "entreprise", label: "Entreprise" },
            { value: "particulier", label: "Particulier" },
          ]}
          value={type}
          onChange={setType}
        />
      </div>
      <Field label={type === "entreprise" ? "Raison sociale" : "Nom et prénom"} error={tried && !name.trim() ? "Indique le nom du client" : undefined}>
        <Input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder={type === "entreprise" ? "Atelier Démo" : "Jean Dupont"} />
      </Field>
      <Field label="Adresse" error={tried && !address.trim() ? "L’adresse est obligatoire sur une facture" : undefined}>
        <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Numéro, rue, code postal, ville" />
      </Field>
      <Field label="E-mail" hint="Facultatif. Pour lui envoyer une copie de la facture.">
        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="compta@exemple.fr" />
      </Field>
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button variant="ghost" size="sm" onClick={onCancel}>
            Annuler
          </Button>
        )}
        <Button size="sm" loading={busy} onClick={submit}>
          Ajouter ce client
        </Button>
      </div>
    </div>
  );
}
