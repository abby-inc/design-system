"use client";

import { useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { Ecran } from "../../_components/ecran";
import { useAller } from "../../_lib/aller";
import { renvoyerCode } from "../../_lib/mocks";
import { useParcours } from "../../_lib/parcours";

// App · E-mail envoyé (specs 2.3, Figma 218:41915). Texte neutre : ne révèle jamais si le compte existe.
// Le délai avant renvoi du lien n'est pas défini : même règle que le code (30 s), signalée.
export default function EmailEnvoye() {
  const { parcours } = useParcours();
  const aller = useAller();
  const [reste, setReste] = useState(0);
  const [renvoye, setRenvoye] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  // Après le renvoi, le bouton est désactivé : le focus passe sur la confirmation, qui est lue.
  const confirmation = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reste <= 0) return;
    const minuteur = setTimeout(() => setReste(reste - 1), 1000);
    return () => clearTimeout(minuteur);
  }, [reste]);

  return (
    <Ecran
      actionsApp={
        <Button size="lg" variant="secondary" onClick={() => aller("natif/connexion")}>
          Revenir à la connexion
        </Button>
      }
    >
      <PageHeader
        title="Vérifiez votre boîte mail"
        subtitle={`Si un compte existe avec ${parcours.email || "votre adresse"}, un lien pour choisir un nouveau mot de passe vient d’arriver. Il est valable 1 heure.`}
      />
      {renvoye && (
        <div ref={confirmation} tabIndex={-1} className="outline-none">
          <Alert tone="success" title="Nouveau lien envoyé" description="Regardez aussi dans vos spams, il peut s’y cacher." />
        </div>
      )}
      <div>
        <Button
          variant="secondary"
          iconLeft={<RefreshCw />}
          disabled={reste > 0}
          loading={envoi}
          onClick={async () => {
            setEnvoi(true);
            await renvoyerCode();
            setEnvoi(false);
            setRenvoye(true);
            setReste(30);
            requestAnimationFrame(() => confirmation.current?.focus());
          }}
        >
          {reste > 0 ? `Renvoyer dans ${reste} s` : "Renvoyer le lien"}
        </Button>
      </div>
      <p className="flex flex-wrap items-center gap-x-1 text-body-sm text-muted-foreground">
        Mauvaise adresse ?
        <Button variant="link" onClick={() => aller("natif/mot-de-passe-oublie")}>
          Changer d’adresse e-mail
        </Button>
      </p>
    </Ecran>
  );
}
