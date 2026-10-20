"use client";

import { useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { InputOtp } from "@/components/ui/input-otp";
import { PageHeader } from "@/components/ui/page-header";
import { Spinner } from "@/components/ui/spinner";
import { Ecran } from "../_components/ecran";
import { IllustrationVerification } from "../_illustrations/verification";
import { useAller } from "../_lib/aller";
import { renvoyerCode, verifierCode } from "../_lib/mocks";
import { useParcours } from "../_lib/parcours";

const ATTENTE = 30;

const MESSAGES = {
  faux: "Ce code n’est pas le bon. Vérifiez-le ou demandez-en un nouveau.",
  expire: "Ce code a expiré. Demandez-en un nouveau, il arrive en quelques secondes.",
} as const;

// Specs 3.2 · Vérifiez votre adresse e-mail. Le code se vérifie à la 6e saisie, sans bouton.
export default function Verification() {
  const { parcours } = useParcours();
  const aller = useAller();
  const [code, setCode] = useState("");
  const [erreur, setErreur] = useState<keyof typeof MESSAGES | null>(null);
  const [verification, setVerification] = useState(false);
  const [renvoye, setRenvoye] = useState(false);
  const [envoiCode, setEnvoiCode] = useState(false);
  const [reste, setReste] = useState(0);
  const champ = useRef<HTMLInputElement>(null);

  // Le champ, désactivé pendant la vérification ou le renvoi, perd le focus : on le rend, code sélectionné, pour
  // retaper le code d'un coup (la frappe remplace la sélection) au lieu d'effacer six chiffres un par un.
  function rendreLeFocus() {
    requestAnimationFrame(() => {
      champ.current?.focus();
      champ.current?.select();
    });
  }

  useEffect(() => {
    if (reste <= 0) return;
    const minuteur = setTimeout(() => setReste(reste - 1), 1000);
    return () => clearTimeout(minuteur);
  }, [reste]);

  async function verifier(valeur: string) {
    setVerification(true);
    const reponse = await verifierCode(valeur);
    setVerification(false);
    if (reponse === "ok") return aller("profil");
    setErreur(reponse);
    rendreLeFocus();
  }

  async function renvoyer() {
    setEnvoiCode(true);
    await renvoyerCode();
    setEnvoiCode(false);
    setRenvoye(true);
    setErreur(null);
    setCode("");
    setReste(ATTENTE);
    rendreLeFocus();
  }

  return (
    <Ecran illustration={<IllustrationVerification />}>
      <PageHeader
        title="Vérifiez votre adresse e-mail"
        subtitle={`Nous avons envoyé un code à 6 chiffres à ${parcours.email || "votre adresse"}.`}
      />
      <div className="flex flex-col gap-6">
        <Field label="Code de vérification" required error={erreur ? MESSAGES[erreur] : undefined}>
          <InputOtp
            ref={champ}
            autoFocus
            invalid={erreur !== null}
            value={code}
            disabled={verification}
            onValueChange={(valeur) => {
              setCode(valeur);
              if (erreur) setErreur(null);
            }}
            onComplete={verifier}
          />
        </Field>
        {/* Chargement non défini par les specs (M11) : un spinner seul, sans texte inventé. */}
        {verification && <Spinner />}
        {renvoye && (
          <Alert tone="success" title="Nouveau code envoyé" description="Regardez aussi dans vos spams, il peut s’y cacher." />
        )}
        <div>
          <Button
            variant="secondary"
            iconLeft={<RefreshCw />}
            loading={envoiCode}
            disabled={reste > 0}
            onClick={renvoyer}
          >
            {reste > 0 ? `Renvoyer dans ${reste} s` : "Renvoyer le code"}
          </Button>
        </div>
        <p className="flex flex-wrap items-center gap-x-1 text-body-sm text-muted-foreground">
          Mauvaise adresse ?
          <Button variant="link" onClick={() => aller("inscription")}>
            Changer d’adresse e-mail
          </Button>
        </p>
      </div>
    </Ecran>
  );
}
