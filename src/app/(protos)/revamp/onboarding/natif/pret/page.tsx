"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Mascotte } from "@/components/ui/mascotte";
import { Spinner } from "@/components/ui/spinner";
import { NatifFin } from "../../_components/natif";
import { RACINE } from "../../_lib/ecrans";
import { useParcours } from "../../_lib/parcours";

// App · Tout est prêt (Figma 219:26153) : fin des parcours A, B et C. L'illustration est un emplacement dans la
// maquette : Billy en attendant. La synchronisation (non définie, M7) dure 3 s (mock), puis « Continuer » mène au
// récapitulatif du proto : l'écran ne part pas tout seul.
// Texte : celui de la maquette quand une entreprise est retrouvée (parcours A) ; sinon (B et C, rien de renseigné)
// une phrase qui ne promet pas une entreprise configurée, à valider avec le PM.
export default function Pret() {
  const router = useRouter();
  const { parcours } = useParcours();
  const [fini, setFini] = useState(false);

  useEffect(() => {
    const minuteur = setTimeout(() => setFini(true), 3000);
    return () => clearTimeout(minuteur);
  }, []);

  const texte = parcours.entreprise
    ? "Votre entreprise est configurée. Créez votre première facture quand vous voulez."
    : "Votre compte est créé. Vous compléterez votre entreprise depuis l’app et pourrez créer votre première facture quand vous voulez.";

  return (
    <NatifFin
      visuel={
        <span className="ob-pop">
          <span className="ob-flotte block">
            <Mascotte expression="content" size={140} />
          </span>
        </span>
      }
      titre="Tout est prêt"
      texte={texte}
      pied={
        <div className="flex flex-col">
          {/* Annonce seule dans la région vivante : le bouton n'y est pas. */}
          <p role="status" className="sr-only">
            {fini ? "Synchronisation terminée" : "Synchronisation des données en cours"}
          </p>
          {fini ? (
            <Button size="lg" onClick={() => router.push(`${RACINE}/app`)}>
              Continuer
            </Button>
          ) : (
            <Item variant="muted" aria-hidden>
              <ItemMedia>
                <Spinner label={false} />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Synchronisation des données</ItemTitle>
                <ItemDescription>Configuration en cours…</ItemDescription>
              </ItemContent>
            </Item>
          )}
        </div>
      }
    />
  );
}
