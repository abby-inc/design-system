"use client";

import { CircleCheck } from "lucide-react";
import { DesktopFrame } from "@/components/docs/desktop-frame";
import { PhoneFrame } from "@/components/docs/phone-frame";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item";
import { OfferTemplate } from "@/components/ui/templates/offer-template";
import { Testimonial } from "@/components/ui/testimonial";
import type { TemplatePlatform } from "@/components/ui/templates/template-layout";

const noop = () => {};

const PERKS = [
  { title: "Facturation complète", text: "Factures, devis, relances, paiement en ligne" },
  { title: "Déclarations URSSAF sans effort", text: "Préparées et transmises pour vous" },
  { title: "Un conseiller dédié", text: "Une vraie personne, en moins d'une heure" },
];

function Fourteen() {
  return (
    <Card variant="solid" tone="highlight">
      <CardHeader>
        <CardTitle as="h2" className="font-brand text-brand-xl italic">
          14
        </CardTitle>
        <CardDescription>jours de version Business, offerts. Sans engagement, sans carte bancaire.</CardDescription>
      </CardHeader>
    </Card>
  );
}

function Perks() {
  return (
    <Card variant="soft" tone="highlight">
      <CardHeader>
        <CardDescription>Ce que la version Business débloque</CardDescription>
      </CardHeader>
      <CardContent>
        <ItemGroup asChild>
          <ul>
            {PERKS.map((perk) => (
              <Item key={perk.title} asChild>
                <li>
                  <ItemMedia>
                    <CircleCheck aria-hidden />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>{perk.title}</ItemTitle>
                    <ItemDescription>{perk.text}</ItemDescription>
                  </ItemContent>
                </li>
              </Item>
            ))}
          </ul>
        </ItemGroup>
      </CardContent>
    </Card>
  );
}

function After() {
  return (
    <Card variant="soft" tone="highlight" className="@3xl:flex-1">
      <CardHeader>
        <CardDescription>Et après ?</CardDescription>
        <CardTitle as="h2">Vous décidez : continuer en Business, ou revenir à la version gratuite.</CardTitle>
      </CardHeader>
    </Card>
  );
}

function Offer({ platform = "web", back = false }: { platform?: TemplatePlatform; back?: boolean }) {
  const app = platform === "app";
  return (
    <OfferTemplate
      platform={platform}
      title="Pendant 14 jours,"
      titleAccent="le meilleur d'Abby, offert."
      onBack={back ? noop : undefined}
      actions={
        <>
          <Button variant={app ? "outline" : "link"} size={app ? "lg" : "md"}>
            Rester sur la version gratuite
          </Button>
          <Button size={app ? "lg" : "md"}>Activer mes 14 jours offerts</Button>
        </>
      }
      className="min-h-full"
    >
      {!app && (
        <Testimonial
          quote="Cet outil m'est d'une grande aide, simple et facile à prendre en main."
          author="Chloé Wilthien, graphiste"
          image="/photos/testimonial-ordinateur.jpg"
          className="aspect-auto min-h-55 w-full @3xl:h-full"
        />
      )}
      <div className="flex flex-col gap-4">
        <Fourteen />
        {!app && <After />}
      </div>
      <Perks />
    </OfferTemplate>
  );
}

export function OfferDesktopDemo() {
  return (
    <DesktopFrame label="Ordinateur">
      <Offer />
    </DesktopFrame>
  );
}

export function OfferMobileDemo() {
  return <PhoneFrame bare title="Web mobile">{() => <Offer />}</PhoneFrame>;
}

export function OfferAppDemo() {
  return <PhoneFrame bare title="App">{() => <Offer platform="app" back={false} />}</PhoneFrame>;
}
