"use client";

import { useState, type FormEvent } from "react";
import { ActionBar } from "@/components/ui/action-bar";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Form, FormRow } from "@/components/ui/form";
import { Input } from "@/components/ui/input";

type Errors = Partial<Record<"prenom" | "nom" | "email", string>>;

/** Démo : Continuer sans rien remplir met les champs en erreur et place le focus sur le premier. */
export function FormDemo() {
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next: Errors = {};
    if (!String(data.get("prenom")).trim()) next.prenom = "Saisissez votre prénom";
    if (!String(data.get("nom")).trim()) next.nom = "Saisissez votre nom";
    const email = String(data.get("email")).trim();
    if (!email) next.email = "Saisissez votre adresse e-mail";
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) next.email = "Saisissez une adresse e-mail valide : nom@exemple.fr";
    setErrors(next);
    setSent(Object.keys(next).length === 0);
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <Form id="form-demo" noValidate onSubmit={submit} onChange={() => setSent(false)}>
        <FormRow>
          <Field label="Prénom" required error={errors.prenom}>
            <Input name="prenom" autoComplete="given-name" />
          </Field>
          <Field label="Nom" required error={errors.nom}>
            <Input name="nom" autoComplete="family-name" />
          </Field>
        </FormRow>
        <Field label="Adresse e-mail" required hint="Nous y enverrons vos factures" error={errors.email}>
          <Input name="email" type="email" autoComplete="email" placeholder="nom@exemple.fr" />
        </Field>
        <Field label="Téléphone" hint="Facultatif, pour vous joindre en cas de besoin">
          <Input name="telephone" type="tel" autoComplete="tel" placeholder="06 12 34 56 78" />
        </Field>
      </Form>
      {/* Le bouton est posé sous le Form par le conteneur, et relié au formulaire par form="…". */}
      <ActionBar>
        {/* Zone d'annonce toujours présente : le message est lu quand il apparaît. */}
        <p role="status" className="text-body-sm text-muted-foreground">
          {sent && "Informations enregistrées"}
        </p>
        <Button type="submit" form="form-demo">
          Continuer
        </Button>
      </ActionBar>
    </div>
  );
}
