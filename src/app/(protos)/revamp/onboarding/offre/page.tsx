"use client";

import type { CSSProperties } from "react";
import { CircleCheck } from "lucide-react";
import { ActionBar } from "@/components/ui/action-bar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item";
import { PageHeader } from "@/components/ui/page-header";
import { Testimonial } from "@/components/ui/testimonial";
import { Ecran } from "../_components/ecran";
import { useAller } from "../_lib/aller";
import { useParcours } from "../_lib/parcours";
import { useMobile, usePlateforme } from "../_lib/proto";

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
  const mobile = useMobile();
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

  const titre = (
    <PageHeader
      title={
        // Plus grand que le titre par défaut de PageHeader (heading-lg) : display-lg sur ordinateur, comme le Figma.
        <>
          <span className="block md:text-display-lg">Pendant 14 jours,</span>
          <span className="block font-brand italic md:text-brand-lg">le meilleur d’Abby, offert.</span>
        </>
      }
    />
  );

  const temoignage = (
    <Testimonial
      style={rang(1)}
      quote="Cet outil m’est d’une grande aide, simple et facile à prendre en main."
      author="Chloé Wilthien, graphiste"
      image="/photos/testimonial-ordinateur.jpg"
      imagePosition="50% 20%"
      className="ob-monte aspect-auto min-h-55 w-full md:h-full"
    />
  );

  const quatorze = (
    <Card variant="solid" tone="highlight" style={rang(2)} className="ob-monte">
      <CardHeader>
        <CardTitle as="h2" className="font-brand text-brand-xl italic">
          14
        </CardTitle>
        <CardDescription>jours de version Business, offerts. Sans engagement, sans carte bancaire.</CardDescription>
      </CardHeader>
    </Card>
  );

  const apres = (
    <Card variant="soft" tone="highlight" style={rang(3)} className="ob-monte md:flex-1">
      <CardHeader>
        <CardDescription>Et après ?</CardDescription>
        <CardTitle as="h2">
          Vous décidez : continuer en Business, ou revenir à la version gratuite. Vos données restent, dans les deux
          cas.
        </CardTitle>
      </CardHeader>
    </Card>
  );

  const avantages = (
    <Card variant="soft" tone="highlight" style={rang(4)} className="ob-monte">
      <CardHeader>
        <CardDescription>Ce que la version Business débloque</CardDescription>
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
        offre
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
        {titre}
        {quatorze}
        <Card variant="soft" tone="highlight" style={rang(3)} className="ob-monte">
          <CardHeader>
            <CardDescription>Ce que la version Business débloque</CardDescription>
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

  if (mobile) {
    return (
      <Ecran offre>
        {titre}
        {temoignage}
        {quatorze}
        {avantages}
        {apres}
        <ActionBar platform="app" className="-mx-4 mt-auto">
          {activer}
          {rester}
        </ActionBar>
      </Ecran>
    );
  }

  return (
    <Ecran offre>
      <div className="flex items-end justify-between gap-6">
        <div>{titre}</div>
        <ActionBar platform="web" className="shrink-0 flex-nowrap">
          {rester}
          {activer}
        </ActionBar>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {temoignage}
        <div className="flex flex-col gap-4">
          {quatorze}
          {apres}
        </div>
        {avantages}
      </div>
    </Ecran>
  );
}
