"use client";

import { useState } from "react";
import { Building2, Plus, Search, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { actions, useDb, type ContactInput } from "../../_data/store";
import type { Contact, ContactPerson } from "../../_data/types";
import { Chips } from "../../_ui/chips";

/** Annuaire des entreprises (SIRENE / INPI), simulé : la recherche préremplit raison sociale, SIRET, TVA, adresse. */
const DIRECTORY = [
  { name: "Boulangerie des Arts SAS", form: "SAS", siret: "834 512 907 00021", vatNumber: "FR 41 834512907", address: "3 rue des Arts, 69001 Lyon", activity: "Boulangerie" },
  { name: "Studio Pixel Fictif", form: "SARL", siret: "901 223 448 00015", vatNumber: "FR 77 901223448", address: "14 rue Oberkampf, 75011 Paris", activity: "Conseil en communication" },
  { name: "Garage Exemple & Fils", form: "SARL", siret: "412 998 113 00034", vatNumber: "FR 09 412998113", address: "Zone artisanale, 38100 Grenoble", activity: "Réparation automobile" },
  { name: "Association Lire Ensemble", form: "Association", siret: "789 001 552 00012", address: "8 place de la Mairie, 44000 Nantes", activity: "Association culturelle" },
  { name: "Cabinet Démo Avocats", form: "SELARL", siret: "523 114 870 00027", vatNumber: "FR 63 523114870", address: "22 cours Mirabeau, 13100 Aix-en-Provence", activity: "Activités juridiques" },
];

const TERMS = [
  { value: "default", label: "Par défaut" },
  { value: "0", label: "À réception" },
  { value: "30", label: "30 jours" },
  { value: "45", label: "45 jours" },
];

/**
 * Formulaire client, partagé par la création depuis une facture, la liste des clients et la modification.
 * Entreprise : on la cherche dans l'annuaire, Abby remplit le reste. Adresse obligatoire (mention légale).
 */
export function ClientForm({
  client,
  onDone,
  onCancel,
  compact,
}: {
  client?: Contact;
  onDone: (id: string) => void;
  onCancel?: () => void;
  /** Dans l'éditeur de facture : seulement l'essentiel, le reste se complète dans la fiche. */
  compact?: boolean;
}) {
  const [type, setType] = useState<"entreprise" | "particulier">(client?.type ?? "entreprise");
  const [f, setF] = useState({
    name: client?.name ?? "",
    address: client?.address ?? "",
    email: client?.email ?? "",
    phone: client?.phone ?? "",
    siret: client?.siret ?? "",
    vatNumber: client?.vatNumber ?? "",
    iban: client?.iban ?? "",
  });
  const [persons, setPersons] = useState<ContactPerson[]>(client?.persons ?? []);
  const sapCompany = !!useDb().company?.sap;
  const [sapImmediate, setSapImmediate] = useState(!!client?.sapImmediate);
  const [term, setTerm] = useState(client?.defaultTermDays === undefined ? "default" : String(client.defaultTermDays));
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState(!!client);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF((x) => ({ ...x, [k]: e.target.value }));

  const results = query.trim().length >= 2 ? DIRECTORY.filter((c) => `${c.name} ${c.siret}`.toLowerCase().includes(query.trim().toLowerCase())) : [];

  const submit = async () => {
    setTried(true);
    if (!f.name.trim() || !f.address.trim()) return;
    setBusy(true);
    const input: ContactInput = {
      type,
      name: f.name.trim(),
      address: f.address.trim(),
      email: f.email.trim() || undefined,
      phone: f.phone.trim() || undefined,
      siret: type === "entreprise" ? f.siret.trim() || undefined : undefined,
      vatNumber: type === "entreprise" ? f.vatNumber.trim() || undefined : undefined,
      iban: f.iban.trim() || undefined,
      persons: type === "entreprise" ? persons.filter((p) => p.name.trim()) : [],
      defaultTermDays: term === "default" ? null : Number(term),
      sapImmediate: type === "particulier" && sapImmediate,
    };
    const res = client ? await actions.updateContact(client.id, input) : await actions.createClient(input);
    setBusy(false);
    if (res) onDone(res.id);
  };

  return (
    <div className="flex flex-col gap-4">
      <Chips
        legend="Type de client"
        options={[
          { value: "entreprise", label: "Entreprise" },
          { value: "particulier", label: "Particulier" },
        ]}
        value={type}
        onChange={setType}
      />

      {type === "entreprise" && !picked && (
        <div className="flex flex-col gap-2">
          <Field label="Rechercher l’entreprise" hint="Nom ou SIRET : Abby remplit l’adresse, le SIRET et le numéro de TVA.">
            <Input autoFocus iconLeft={<Search />} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Raison sociale, SIRET…" />
          </Field>
          {results.map((c) => (
            <button
              key={c.siret}
              type="button"
              onClick={() => {
                setF((x) => ({ ...x, name: c.name, address: c.address, siret: c.siret, vatNumber: c.vatNumber ?? "" }));
                setPicked(true);
              }}
              className="flex items-start gap-3 rounded-2xl px-4 py-3 text-left outline-none inset-ring inset-ring-border transition-colors duration-fast hover:bg-card-hover focus-visible:ring-[3px] focus-visible:ring-ring"
            >
              <Building2 aria-hidden className="mt-0.5 icon-sm text-muted-foreground" />
              <span className="flex min-w-0 flex-col">
                <span className="flex items-center gap-2 text-label-md text-foreground">
                  {c.name}
                  <Badge variant="soft" size="sm">
                    {c.form}
                  </Badge>
                </span>
                <span className="text-body-xs text-muted-foreground">
                  {c.address} · {c.activity} · SIRET {c.siret}
                </span>
              </span>
            </button>
          ))}
          {query.trim().length >= 2 && results.length === 0 && <p className="text-body-sm text-muted-foreground">Aucune entreprise trouvée.</p>}
          <Button variant="link" size="sm" className="self-start px-0" onClick={() => setPicked(true)}>
            Saisir à la main
          </Button>
        </div>
      )}

      {(type === "particulier" || picked) && (
        <>
          <Field label={type === "entreprise" ? "Raison sociale" : "Nom et prénom"} error={tried && !f.name.trim() ? "Indiquez le nom du client" : undefined}>
            <Input autoFocus={type === "particulier"} value={f.name} onChange={set("name")} placeholder={type === "entreprise" ? "Atelier Démo" : "Jean Dupont"} />
          </Field>
          <Field label="Adresse" error={tried && !f.address.trim() ? "L’adresse est obligatoire sur une facture" : undefined}>
            <Input value={f.address} onChange={set("address")} placeholder="Numéro, rue, code postal, ville" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="E-mail" hint={compact ? "Pour lui envoyer ses documents." : undefined}>
              <Input type="email" value={f.email} onChange={set("email")} placeholder="compta@exemple.fr" />
            </Field>
            {!compact && (
              <Field label="Téléphone">
                <Input value={f.phone} onChange={set("phone")} />
              </Field>
            )}
          </div>
          {type === "particulier" && sapCompany && (
            <label className="flex items-start gap-3 rounded-2xl p-4 text-body-sm inset-ring inset-ring-border">
              <input type="checkbox" className="mt-0.5 size-4 accent-primary" checked={sapImmediate} onChange={(e) => setSapImmediate(e.target.checked)} />
              <span className="flex flex-col gap-0.5">
                <span className="text-label-md text-foreground">Inscrit à l’avance immédiate URSSAF</span>
                <span className="text-muted-foreground">
                  Votre client ne paie que 50 % : l’URSSAF vous règle la totalité et déduit son crédit d’impôt. Pas encore inscrit ? Abby lui envoie le formulaire.
                </span>
              </span>
            </label>
          )}
          {type === "entreprise" && (
            <div className="grid grid-cols-2 gap-4">
              <Field label="SIRET">
                <Input value={f.siret} onChange={set("siret")} />
              </Field>
              <Field label="N° de TVA intracommunautaire">
                <Input value={f.vatNumber} onChange={set("vatNumber")} />
              </Field>
            </div>
          )}
          {!compact && (
            <>
              <Field label="IBAN du client" hint="Facultatif : pour reconnaître ses virements et le rembourser.">
                <Input value={f.iban} onChange={set("iban")} />
              </Field>
              <div className="flex flex-col gap-2">
                <p className="text-label-md text-foreground">Délai de paiement pour ce client</p>
                <Chips legend="Délai de paiement préféré" options={TERMS} value={term} onChange={setTerm} />
              </div>
              {type === "entreprise" && (
                <div className="flex flex-col gap-2">
                  <p className="text-label-md text-foreground">Contacts</p>
                  {persons.map((p, i) => (
                    <div key={i} className="grid grid-cols-[1fr_1fr_8rem_2rem] items-center gap-2">
                      <Input aria-label="Nom du contact" value={p.name} onChange={(e) => setPersons((ps) => ps.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} placeholder="Nom" />
                      <Input aria-label="E-mail du contact" value={p.email ?? ""} onChange={(e) => setPersons((ps) => ps.map((x, j) => (j === i ? { ...x, email: e.target.value } : x)))} placeholder="E-mail" />
                      <Input aria-label="Rôle du contact" value={p.role ?? ""} onChange={(e) => setPersons((ps) => ps.map((x, j) => (j === i ? { ...x, role: e.target.value } : x)))} placeholder="Rôle" />
                      <IconButton size="sm" variant="ghost" icon={<Trash2 />} aria-label="Retirer le contact" onClick={() => setPersons((ps) => ps.filter((_, j) => j !== i))} />
                    </div>
                  ))}
                  <Button variant="ghost" size="sm" className="self-start" iconLeft={<Plus />} onClick={() => setPersons((ps) => [...ps, { name: "" }])}>
                    Ajouter un contact
                  </Button>
                </div>
              )}
            </>
          )}
        </>
      )}

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button variant="ghost" size="sm" onClick={onCancel}>
            Annuler
          </Button>
        )}
        {(type === "particulier" || picked) && (
          <Button size="sm" loading={busy} onClick={submit}>
            {client ? "Enregistrer" : "Ajouter ce client"}
          </Button>
        )}
      </div>
    </div>
  );
}
