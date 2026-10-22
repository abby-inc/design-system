"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Form } from "@/components/ui/form";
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

  // 9 chiffres sans le 0 de tête (« 6 12 34 56 78 ») : le 0 est remis, le numéro est complet.
  const complete = (chiffres: string) => (chiffres.length === 9 && !chiffres.startsWith("0") ? `0${chiffres}` : chiffres);
  const incomplet = (chiffres = parcours.telephone) => parcours.pays === "FR" && chiffres.length > 0 && complete(chiffres).length !== 10;

  function verifier() {
    if (parcours.pays === "FR" && complete(parcours.telephone) !== parcours.telephone) modifier({ telephone: complete(parcours.telephone) });
    setErreur(incomplet());
  }

  function envoyer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    verifier();
    if (incomplet()) return;
    aller("situation");
  }

  return (
    <Ecran titre="Votre numéro de téléphone" sousTitre="Utile uniquement pour la vérification et la signature électronique."
      enTete={
        <Button
          variant="ghost"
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
            onBlur={verifier}
          />
        </Field>
      </Form>
    </Ecran>
  );
}
