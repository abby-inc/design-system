"use client";

import { useState } from "react";
import { Building2, MapPin, PencilLine, Plus, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { actions, useDb } from "../../_data/store";
import { ClientForm } from "./client-form";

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
  const clients = db.contacts.filter((c) => c.kind === "client" && !c.archived);
  const client = clients.find((c) => c.id === clientId);
  const [creating, setCreating] = useState(clients.length === 0);

  if (creating) {
    return (
      <div className="flex flex-col gap-4 rounded-2xl p-4 inset-ring inset-ring-border">
        <p className="text-label-md text-foreground">Nouveau client</p>
        <ClientForm
          compact
          onCancel={clients.length ? () => setCreating(false) : undefined}
          onDone={(id) => {
            setCreating(false);
            onChange(id);
          }}
        />
      </div>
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
            {c.sample && <span className="text-muted-foreground">· {c.type === "particulier" ? "particulier test" : "organisation test"}</span>}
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
        <Field label="Adresse du client" hint="Obligatoire sur une facture. Elle sera aussi enregistrée dans vos contacts.">
          <Input iconLeft={<MapPin />} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Numéro, rue, code postal, ville" />
        </Field>
      </div>
      <Button type="submit" size="sm" loading={busy} className="mb-6">
        Ajouter
      </Button>
    </form>
  );
}
