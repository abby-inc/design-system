"use client";

import type { CSSProperties } from "react";
import { CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Mascotte } from "@/components/ui/mascotte";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Testimonial } from "@/components/ui/testimonial";
import { Ecran } from "../_components/ecran";
import { useAller } from "../_lib/aller";
import { useParcours } from "../_lib/parcours";
import { usePlateforme } from "../_lib/proto";

const AVANTAGES = [
  { titre: "Facturation complète", texte: "Factures, devis, relances, paiement en ligne" },
  { titre: "Déclarations URSSAF sans effort", texte: "Préparées et transmises pour vous" },
  { titre: "Relances automatiques", texte: "Vos impayés se règlent sans y penser" },
  { titre: "Un conseiller dédié", texte: "Une vraie personne, en moins d’une heure" },
];

const rang = (i: number) => ({ "--ob-i": i }) as CSSProperties;

// Specs 5 · Offre Business, fin des parcours A, B et C. Aucun prix sur cet écran.
// Figma (210:62205 et 210:62705), construit uniquement avec les composants du DS : PageHeader, Testimonial,
// Card (Solid Highlight pour « 14 », Soft Highlight pour « Et après ? » et ce qui est débloqué), Item, Action Bar.
export default function Offre() {
  const { modifier } = useParcours();
  const aller = useAller();
  const app = usePlateforme() === "app";

  function terminer(essaiBusiness: boolean) {
    modifier({ essaiBusiness });
    aller("app");
  }

  const activer = <Button onClick={() => terminer(true)}>Activer mes 14 jours offerts</Button>;
  const rester = (
    <Button variant="link" onClick={() => terminer(false)}>
      Rester sur la version gratuite
    </Button>
  );

  const temoignage = (
    <Testimonial
      style={rang(1)}
      quote="Cet outil m’est d’une grande aide, simple et facile à prendre en main."
      // Citation d'exemple (specs 5) : nom d'homme pour aller avec la photo (choix du 23/10).
      author="Thomas Girard, graphiste"
      image="/photos/testimonial-ordinateur.jpg"
      imagePosition="50% 20%"
      className="ob-monte aspect-auto min-h-55 w-full @3xl:h-full"
    />
  );

  const quatorze = (
    <Card variant="solid" tone="highlight" style={rang(2)} className="ob-monte">
      <CardHeader>
        {/* Titre lu « 14 jours offerts » : le chiffre seul ne dit rien à un lecteur d'écran qui navigue par titres. */}
        <CardTitle as="h2" className="font-brand text-brand-xl font-black italic">
          <span aria-hidden>14</span>
          <span className="sr-only">14 jours offerts</span>
        </CardTitle>
        <CardDescription>jours de version Business, offerts. Sans engagement, sans carte bancaire.</CardDescription>
      </CardHeader>
    </Card>
  );

  const apres = (
    <Card variant="soft" tone="highlight" style={rang(3)} className="ob-monte @3xl:flex-1">
      <CardHeader>
        {/* « Et après ? » est le titre (rendu discret) ; la phrase est le texte (rendue en gras). */}
        <CardDescription role="heading" aria-level={2}>
          Et après ?
        </CardDescription>
        <CardTitle as="h3" role="paragraph">
          Vous décidez : continuer en Business, ou revenir à la version gratuite. Vos données restent, dans les deux
          cas.
        </CardTitle>
      </CardHeader>
      {/* Billy au pied de la carte (choix B du 23/10) : sur ordinateur, la carte s'étire à la hauteur des colonnes
          voisines et restait vide. Décoratif ; absent quand les blocs s'empilent (la carte suit son texte). */}
      <CardContent className="mt-auto hidden justify-center @3xl:flex">
        <Mascotte expression="content" color="rose" size="xl" />
      </CardContent>
    </Card>
  );

  const avantages = (
    <Card variant="soft" tone="highlight" style={rang(4)} className="ob-monte">
      <CardHeader>
        <CardDescription role="heading" aria-level={2}>
          Ce que la version Business débloque
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ItemGroup asChild>
          <ul>
            {AVANTAGES.map((avantage) => (
              <Item key={avantage.titre} asChild>
                <li>
                  <ItemMedia>
                    <CircleCheck aria-hidden />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>{avantage.titre}</ItemTitle>
                    <ItemDescription>{avantage.texte}</ItemDescription>
                  </ItemContent>
                </li>
              </Item>
            ))}
          </ul>
        </ItemGroup>
      </CardContent>
    </Card>
  );

  // App native (Figma 220:5766) : pas de retour ni de témoignage ; trois avantages, une phrase de réassurance,
  // puis les deux actions collées en bas (la seconde en contour).
  if (app) {
    return (
      <Ecran
        gabarit="offre"
        titre="Pendant 14 jours,"
        titreAccent="le meilleur d’Abby, offert."
        sansRetour
        actionsApp={
          <>
            <Button size="lg" onClick={() => terminer(true)}>
              Activer mes 14 jours offerts
            </Button>
            <Button size="lg" variant="outline" onClick={() => terminer(false)}>
              Rester sur la version gratuite
            </Button>
          </>
        }
      >
        {quatorze}
        <Card variant="soft" tone="highlight" style={rang(3)} className="ob-monte">
          <CardHeader>
            <CardDescription role="heading" aria-level={2}>
          Ce que la version Business débloque
        </CardDescription>
          </CardHeader>
          <CardContent>
            <ItemGroup asChild>
              <ul>
                {AVANTAGES.filter((a) => a.titre !== "Relances automatiques").map((avantage) => (
                  <Item key={avantage.titre} asChild>
                    <li>
                      <ItemMedia>
                        <CircleCheck aria-hidden />
                      </ItemMedia>
                      <ItemContent>
                        <ItemTitle>{avantage.titre}</ItemTitle>
                        <ItemDescription>{avantage.texte}</ItemDescription>
                      </ItemContent>
                    </li>
                  </Item>
                ))}
              </ul>
            </ItemGroup>
          </CardContent>
        </Card>
        <p className="text-center text-body-sm text-muted-foreground">
          Vous pouvez revenir à la version gratuite à tout moment. Vos données restent les vôtres.
        </p>
      </Ecran>
    );
  }

  // Web et web mobile (Figma 210:62205 et 210:62705) : template Offer, trois colonnes sur ordinateur (témoignage,
  // « 14 » et « Et après ? » empilés, avantages), les blocs les uns sous les autres sur mobile.
  return (
    <Ecran
      gabarit="offre"
      titre="Pendant 14 jours,"
      titreAccent="le meilleur d’Abby, offert."
      actions={
        <>
          {rester}
          {activer}
        </>
      }
    >
      {temoignage}
      <div className="flex flex-col gap-4">
        {quatorze}
        {apres}
      </div>
      {avantages}
    </Ecran>
  );
}
