"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Form } from "@/components/ui/form";
import { PageHeader } from "@/components/ui/page-header";
import { Ecran } from "../../_components/ecran";
import { TelephoneApp } from "../../_components/telephone-app";
import { useAller } from "../../_lib/aller";
import { useParcours } from "../../_lib/parcours";

// App · Numéro de téléphone (Figma 158:4823, erreur 218:36807). Facultatif : « Passer » en haut à droite mène à la
// suite sans numéro. Règle validée par Romain (21/10) : en France, 10 chiffres ; « Numéro incomplet » seulement s'il
// y a des chiffres, quand on quitte le champ ou qu'on valide. Champ vide : pas d'erreur.
export default function Telephone() {
  const { parcours, modifier } = useParcours();
  const aller = useAller();
  const [erreur, setErreur] = useState(false);

  const incomplet = () => parcours.pays === "FR" && parcours.telephone.length > 0 && parcours.telephone.length !== 10;

  function envoyer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (incomplet()) return setErreur(true);
    aller("situation");
  }

  return (
    <Ecran
      enTete={
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            modifier({ telephone: "" });
            aller("situation");
          }}
        >
          Passer
        </Button>
      }
      actionsApp={
        <Button size="lg" type="submit" form="telephone">
          Continuer
        </Button>
      }
    >
      <PageHeader
        title="Votre numéro de téléphone"
        subtitle="Utile uniquement pour la vérification et la signature électronique."
      />
      <Form id="telephone" noValidate onSubmit={envoyer}>
        <Field
          label="Numéro de téléphone"
          error={erreur ? "Numéro incomplet" : undefined}
        >
          <TelephoneApp
            pays={parcours.pays}
            numero={parcours.telephone}
            onPays={(pays) => modifier({ pays })}
            onNumero={(telephone) => {
              modifier({ telephone });
              setErreur(false);
            }}
            onBlur={() => setErreur(incomplet())}
          />
        </Field>
      </Form>
    </Ecran>
  );
}
