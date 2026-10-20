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
// suite sans numéro. Règle et message de la maquette (absents des specs) : en France, 10 chiffres sans indicatif.
export default function Telephone() {
  const { parcours, modifier } = useParcours();
  const aller = useAller();
  const [erreur, setErreur] = useState(false);

  function envoyer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const chiffres = parcours.telephone.length;
    if (parcours.pays === "FR" && chiffres > 0 && chiffres !== 10) return setErreur(true);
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
          error={erreur ? "Ce numéro n’est pas valide : 10 chiffres, sans indicatif" : undefined}
        >
          <TelephoneApp
            pays={parcours.pays}
            numero={parcours.telephone}
            onPays={(pays) => modifier({ pays })}
            onNumero={(telephone) => {
              modifier({ telephone });
              setErreur(false);
            }}
          />
        </Field>
      </Form>
    </Ecran>
  );
}
