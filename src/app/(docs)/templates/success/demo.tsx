"use client";

import { useState } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { DesktopFrame } from "@/components/docs/desktop-frame";
import { PhoneFrame } from "@/components/docs/phone-frame";
import { Button } from "@/components/ui/button";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item";
import { Mascotte } from "@/components/ui/mascotte";
import { Picto, type PictoColor, type PictoName } from "@/components/ui/picto";
import { SuccessTemplate } from "@/components/ui/templates/success-template";

const noop = () => {};

const SUMMARY = [
  { label: "Compte", value: "camille.martin@exemple.fr" },
  { label: "Entreprise", value: "Camille Martin EI · SIRET 123 456 789 00012" },
  { label: "Essai Business", value: "Activé, 14 jours" },
];

/** Récapitulatif : une liste d'Item, passée en children. */
function Summary() {
  return (
    <ItemGroup asChild>
      <ul>
        {SUMMARY.map((line) => (
          <Item key={line.label} asChild variant="muted">
            <li>
              <ItemContent>
                <ItemDescription>{line.label}</ItemDescription>
                <ItemTitle>{line.value}</ItemTitle>
              </ItemContent>
            </li>
          </Item>
        ))}
      </ul>
    </ItemGroup>
  );
}

export function SuccessDesktopDemo() {
  return (
    <DesktopFrame label="Ordinateur">
      <SuccessTemplate
        visual={<Mascotte expression="fier" color="rose" size="lg" />}
        title="Pro, c’est payé."
        subtitle="On vous emmène dans l’app Abby : la déclaration de votre entreprise vous y attend."
        actions={<Button iconRight={<ArrowRight />}>Continuer dans l’app</Button>}
        className="min-h-full"
      />
    </DesktopFrame>
  );
}

export function SuccessSummaryDemo() {
  return (
    <DesktopFrame label="Ordinateur, avec récapitulatif">
      <SuccessTemplate
        visual={<Mascotte expression="content" color="rose" size="md" />}
        title="Votre compte est prêt"
        subtitle="Voici ce que vous nous avez dit. Vous pourrez tout modifier depuis les réglages."
        actions={
          <>
            <Button variant="secondary">Modifier</Button>
            <Button iconRight={<ArrowRight />}>Aller à l’accueil</Button>
          </>
        }
        className="min-h-full"
      >
        <Summary />
      </SuccessTemplate>
    </DesktopFrame>
  );
}

export function SuccessMobileDemo() {
  return (
    <PhoneFrame bare title="Web mobile">
      {() => (
        <SuccessTemplate
          visual={<Mascotte expression="fier" color="rose" size="lg" />}
          title="Pro, c’est payé."
          subtitle="On vous emmène dans l’app Abby : la déclaration de votre entreprise vous y attend."
          actions={<Button iconRight={<ArrowRight />}>Continuer dans l’app</Button>}
          className="min-h-full"
        />
      )}
    </PhoneFrame>
  );
}

const PICTOS: { name: PictoName; color: PictoColor; x: number; y: number; r: number }[] = [
  { name: "folder", color: "fluo", x: -120, y: -90, r: -12 },
  { name: "chart", color: "cyan", x: 120, y: -80, r: 10 },
  { name: "mail", color: "rose", x: -110, y: 90, r: 8 },
  { name: "calendar", color: "creme", x: 115, y: 95, r: -8 },
];

/** App « Tout est prêt » : Billy entouré de pictos, le texte entre après 700 ms. Rejouer remonte l'écran. */
export function SuccessAppDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <PhoneFrame bare title="App">
        {() => (
          <SuccessTemplate
            key={run}
            platform="app"
            revealDelay={700}
            visual={
              <div aria-hidden className="relative flex items-center justify-center">
                {PICTOS.map((p) => (
                  <span
                    key={p.name}
                    className="absolute"
                    style={{ transform: `translate(${p.x}px, ${p.y}px) rotate(${p.r}deg)` }}
                  >
                    <Picto name={p.name} color={p.color} size="sm" />
                  </span>
                ))}
                <Mascotte expression="fier" size="lg" className="relative" />
              </div>
            }
            title="Tout est prêt"
            subtitle="Votre entreprise est configurée. Créez votre première facture quand vous voulez."
            actions={
              <>
                <Button variant="secondary" size="lg" onClick={noop}>
                  Plus tard
                </Button>
                <Button size="lg" onClick={noop}>
                  Créer ma première facture
                </Button>
              </>
            }
            className="min-h-full"
          />
        )}
      </PhoneFrame>
      <Button variant="ghost" size="sm" iconLeft={<RotateCcw />} onClick={() => setRun((n) => n + 1)}>
        Rejouer l’entrée
      </Button>
    </div>
  );
}
