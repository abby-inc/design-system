"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, BriefcaseBusiness, ChevronRight, Hash, MapPin, RefreshCw, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyActions, EmptyContent, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Mascotte } from "@/components/ui/mascotte";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item";
import { PageHeader } from "@/components/ui/page-header";
import { Spinner } from "@/components/ui/spinner";
import { Confirmation } from "../_components/confirmation";
import { Ecran } from "../_components/ecran";
import { PlusTard } from "../_components/plus-tard";
import { useAller } from "../_lib/aller";
import { rechercherEntreprises, type Entreprise } from "../_lib/mocks";
import { useParcours } from "../_lib/parcours";
import { usePlateforme, useTailleBouton } from "../_lib/proto";

type Etat =
  | { type: "vide" }
  // liste : résultats de la recherche d'avant, gardés à l'écran pendant la nouvelle (pas de clignotement).
  | { type: "chargement"; liste?: Entreprise[] }
  | { type: "resultats"; liste: Entreprise[] }
  | { type: "indisponible" };

// Délai avant recherche non défini (M6) : 300 ms après la dernière frappe.
const DELAI = 300;

// Specs 4.1 à 4.3 · Recherchez votre entreprise, résultats, aucun résultat, service indisponible ;
// 4.2 cas « déjà sur Abby » et 4.4 en confirmations.
export default function Recherche() {
  const { parcours, modifier } = useParcours();
  const aller = useAller();
  // La recherche est gardée dans le parcours : Précédent puis retour la retrouve.
  const requete = parcours.recherche;
  const setRequete = (recherche: string) => {
    modifier({ recherche });
    // Champ vidé : on oublie les résultats, ils ne reviennent pas à la frappe suivante.
    if (!recherche.trim()) setEtat({ type: "vide" });
  };
  const app = usePlateforme() === "app";
  const taille = useTailleBouton();
  const [resultat, setEtat] = useState<Etat>({ type: "vide" });
  // Champ vide : rien à montrer, quel que soit le dernier résultat.
  const etat: Etat = requete.trim() ? resultat : { type: "vide" };
  const [dejaSurAbby, setDejaSurAbby] = useState<Entreprise | null>(null);
  const [plusTard, setPlusTard] = useState(false);
  // Réessayer relance la même recherche.
  const [essai, setEssai] = useState(0);

  useEffect(() => {
    const q = requete.trim();
    if (!q) return;
    let annule = false;
    const minuteur = setTimeout(async () => {
      setEtat((avant) => ({
        type: "chargement",
        liste: avant.type === "resultats" ? avant.liste : avant.type === "chargement" ? avant.liste : undefined,
      }));
      try {
        const liste = await rechercherEntreprises(q);
        if (!annule) setEtat({ type: "resultats", liste });
      } catch {
        // Toute erreur (panne simulée ou autre) mène à l'état indisponible : jamais de chargement sans fin.
        if (!annule) setEtat({ type: "indisponible" });
      }
    }, DELAI);
    return () => {
      annule = true;
      clearTimeout(minuteur);
    };
  }, [requete, essai]);

  function choisir(entreprise: Entreprise) {
    if (entreprise.dejaSurAbby) {
      setDejaSurAbby(entreprise);
      return;
    }
    modifier({ entreprise });
    aller("offre");
  }

  const suggestion = [parcours.prenom, parcours.nom].map((s) => s.trim()).filter(Boolean).join(" ");
  // Liste affichée : les résultats, ou ceux d'avant pendant une nouvelle recherche.
  const liste = etat.type === "resultats" || etat.type === "chargement" ? etat.liste : undefined;
  const resultatsTrouves = Boolean(liste && liste.length > 0);
  // Une seule région vivante, toujours montée : son texte change, il est donc annoncé.
  const annonce =
    etat.type === "chargement"
      ? "Recherche en cours"
      : etat.type === "resultats"
        ? etat.liste.length === 0
          ? "Aucun résultat"
          : `${etat.liste.length} ${etat.liste.length > 1 ? "résultats" : "résultat"}`
        : etat.type === "indisponible"
          ? "La recherche est indisponible"
          : "";
  const pasTrouvee = (
    <Button size={taille} variant="outline" onClick={() => setPlusTard(true)}>
      Je ne trouve pas mon entreprise
    </Button>
  );

  return (
    <Ecran
      // App : le retour est en haut de l'écran ; seul « Je ne trouve pas mon entreprise » reste en bas (Figma).
      actionsApp={resultatsTrouves ? pasTrouvee : undefined}
      actions={
        app ? undefined : (
        <>
          {resultatsTrouves && (
            <>
              {pasTrouvee}
            </>
          )}
          <Button variant="secondary" iconLeft={<ArrowLeft />} onClick={() => aller("situation")}>
            Précédent
          </Button>
        </>
        )
      }
    >
      <PageHeader
        title="Recherchez votre entreprise"
        subtitle="Nous récupérons automatiquement les informations légales de votre entreprise."
      />
      <div className="flex flex-col gap-3">
        <Input
          id="recherche-champ"
          type="text"
          enterKeyHint="search"
          aria-label="Recherchez par votre nom, SIRET ou SIREN"
          placeholder="Recherchez par votre nom, SIRET ou SIREN"
          iconLeft={<Search />}
          clearable
          onClear={() => setRequete("")}
          value={requete}
          onChange={(event) => setRequete(event.target.value)}
          autoFocus
        />
        {!requete && suggestion && (
          <div>
            <Button variant="secondary" size="sm" onClick={() => setRequete(suggestion)}>
              Essayez « {suggestion} »
            </Button>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <p role="status" className="sr-only">
          {annonce}
        </p>

        {etat.type === "chargement" && !resultatsTrouves && (
          // Première recherche : Billy cherche, immobile (pas d'entrée rejouée à chaque frappe), au-dessus du spinner.
          <div aria-hidden className="flex flex-col items-center gap-3 py-6">
            <Mascotte expression="curieux" size="sm" />
            <Spinner label={false} />
          </div>
        )}

        {liste && liste.length > 0 && (
          <>
            {/* Nouvelle recherche : les résultats d'avant restent, un spinner discret à côté du compte. */}
            <p aria-hidden className="flex items-center gap-2 text-body-sm text-muted-foreground">
              {liste.length} {liste.length > 1 ? "résultats" : "résultat"}
              {etat.type === "chargement" && <Spinner size="sm" label={false} />}
            </p>
            <ItemGroup asChild>
              <ul>
                {liste.map((entreprise) => (
                  <li key={entreprise.siret}>
                    <Item asChild variant="outline">
                      <button type="button" onClick={() => choisir(entreprise)}>
                        <ItemContent className="gap-2">
                          <ItemTitle className="flex flex-wrap items-center gap-2">
                            {entreprise.raisonSociale}
                            <Badge variant="soft" size="sm">
                              {entreprise.forme}
                            </Badge>
                          </ItemTitle>
                          {/* Trois lignes de détail, chacune avec son icône (Figma). */}
                          {[
                            { icone: <MapPin aria-hidden />, texte: `${entreprise.adresse}, ${entreprise.ville}` },
                            { icone: <BriefcaseBusiness aria-hidden />, texte: entreprise.activite },
                            { icone: <Hash aria-hidden />, texte: entreprise.siret, avant: "SIRET " },
                          ].map((ligne) => (
                            <ItemDescription key={ligne.texte} className="flex items-center gap-2 [&_svg]:icon-sm [&_svg]:shrink-0">
                              {ligne.icone}
                              <span>
                                {ligne.avant && <span className="sr-only">{ligne.avant}</span>}
                                {ligne.texte}
                              </span>
                            </ItemDescription>
                          ))}
                        </ItemContent>
                        <ItemActions className="self-center">
                          <ChevronRight aria-hidden className="text-foreground" />
                        </ItemActions>
                      </button>
                    </Item>
                  </li>
                ))}
              </ul>
            </ItemGroup>
          </>
        )}

        {etat.type === "resultats" && etat.liste.length === 0 && (
          <Empty>
            <EmptyMedia className="ob-pop">
              <Mascotte expression="surpris" size="sm" />
            </EmptyMedia>
            <EmptyContent>
              <EmptyTitle as="h2">Aucun résultat</EmptyTitle>
              <EmptyDescription>
                La recherche s’effectue sur la raison sociale, le numéro de SIRET ou le nom de votre entreprise. Vous
                pouvez modifier votre recherche.
              </EmptyDescription>
            </EmptyContent>
            <EmptyActions>{pasTrouvee}</EmptyActions>
          </Empty>
        )}

        {etat.type === "indisponible" && (
          <Empty>
            <EmptyMedia>
              <span className="ob-pop">
                <Mascotte expression="ko" size="sm" />
              </span>
            </EmptyMedia>
            <EmptyContent>
              <EmptyTitle as="h2">La recherche est indisponible</EmptyTitle>
              <EmptyDescription>
                Le service des entreprises ne répond pas. Réessayez dans un instant, ou continuez sans votre entreprise.
              </EmptyDescription>
            </EmptyContent>
            {/* « Réessayer » : ajout hors specs (proposé par la review), à valider avec le PM. */}
            <EmptyActions>
              <Button
                size={taille}
                variant="secondary"
                iconLeft={<RefreshCw />}
                onClick={() => {
                  // Retour visible tout de suite, et le focus revient au champ (le bouton disparaît).
                  setEtat({ type: "chargement" });
                  setEssai(essai + 1);
                  document.getElementById("recherche-champ")?.focus();
                }}
              >
                Réessayer
              </Button>
              {pasTrouvee}
            </EmptyActions>
          </Empty>
        )}
      </div>

      <Confirmation
        open={dejaSurAbby !== null}
        onOpenChange={(open) => !open && setDejaSurAbby(null)}
        titre="Cette entreprise est déjà sur Abby"
        description={
          dejaSurAbby && (
            <>
              Un compte gère déjà {dejaSurAbby.raisonSociale} {dejaSurAbby.forme}. Si c’est le vôtre, connectez-vous.
              Sinon, choisissez une autre entreprise ou{" "}
              <a href="#" className="underline underline-offset-2 hover:text-foreground">
                écrivez-nous
              </a>
              .
            </>
          )
        }
        actions={
          <>
            <Button size={taille} variant="secondary" onClick={() => setDejaSurAbby(null)}>
              Choisir une autre entreprise
            </Button>
            <Button size={taille} onClick={() => aller("connexion")}>
              Se connecter
            </Button>
          </>
        }
      />
      <PlusTard open={plusTard} onOpenChange={setPlusTard} />
    </Ecran>
  );
}
