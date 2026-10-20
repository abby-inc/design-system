"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { BadgeCheck, ChevronRight, CircleOff, Pickaxe } from "lucide-react";
import { DesktopFrame } from "@/components/docs/desktop-frame";
import { PhoneFrame } from "@/components/docs/phone-frame";
import { Button } from "@/components/ui/button";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { Field } from "@/components/ui/field";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Picto } from "@/components/ui/picto";
import {
  ResponsiveDialog,
  ResponsiveDialogClose,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogTitle,
  ResponsiveDialogTrigger,
} from "@/components/ui/responsive-dialog";
import { StepTemplate } from "@/components/ui/templates/step-template";

const noop = () => {};

type Errors = Partial<Record<"firstName" | "lastName", string>>;

/** Étape « Faisons connaissance » : un vrai formulaire, relié au bouton Continuer de l'Action Bar par form="<id>". */
function ProfileForm({ id }: { id: string }) {
  const [errors, setErrors] = useState<Errors>({});

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next: Errors = {};
    if (!String(data.get("firstName") ?? "").trim()) next.firstName = "Saisissez votre prénom";
    if (!String(data.get("lastName") ?? "").trim()) next.lastName = "Saisissez votre nom";
    setErrors(next);
  }

  return (
    <Form id={id} noValidate onSubmit={submit}>
      <Field label="Prénom" error={errors.firstName}>
        <Input id={`${id}-prenom`} name="firstName" autoComplete="given-name" placeholder="Camille" />
      </Field>
      <Field label="Nom" error={errors.lastName}>
        <Input id={`${id}-nom`} name="lastName" autoComplete="family-name" placeholder="Martin" />
      </Field>
    </Form>
  );
}

const CHOICES: { title: string; description: string; icon: ReactNode }[] = [
  { title: "Mon entreprise est déjà créée", description: "Vous avez votre SIRET", icon: <BadgeCheck /> },
  { title: "Je suis en cours d'immatriculation", description: "Vous attendez votre SIRET", icon: <Pickaxe /> },
  { title: "Je n'ai pas encore d'entreprise", description: "Nous vous accompagnons pour la créer", icon: <CircleOff /> },
];

/** Étape « Où en êtes-vous ? » : un clic sur un choix fait avancer, sans bouton Continuer. */
function SituationChoices() {
  return (
    <ItemGroup asChild>
      <ul className="gap-3">
        {CHOICES.map((choice) => (
          <li key={choice.title}>
            <Item asChild variant="outline">
              <button type="button">
                <ItemMedia>
                  <DecorativeIcon icon={choice.icon} tone="highlight" />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{choice.title}</ItemTitle>
                  <ItemDescription>{choice.description}</ItemDescription>
                </ItemContent>
                <ItemActions>
                  <ChevronRight aria-hidden className="text-foreground" />
                </ItemActions>
              </button>
            </Item>
          </li>
        ))}
      </ul>
    </ItemGroup>
  );
}

export function StepDesktopDemo() {
  return (
    <DesktopFrame label="Ordinateur">
      <StepTemplate
        title="Faisons connaissance"
        subtitle="Votre nom apparaîtra sur vos factures."
        onBack={noop}
        actions={
          <Button type="submit" form="step-desktop">
            Continuer
          </Button>
        }
        className="min-h-full"
      >
        <ProfileForm id="step-desktop" />
      </StepTemplate>
    </DesktopFrame>
  );
}

export function StepIllustrationDemo() {
  return (
    <DesktopFrame label="Ordinateur, avec illustration">
      <StepTemplate
        title="Où en êtes-vous ?"
        subtitle="Nous adaptons votre parcours à votre situation."
        onBack={noop}
        illustration={<Picto name="folder" color="rose" size="hero" />}
        className="min-h-full"
      >
        <SituationChoices />
      </StepTemplate>
    </DesktopFrame>
  );
}

export function StepMobileDemo() {
  return (
    <PhoneFrame bare title="Web mobile">
      {() => (
        <StepTemplate
          title="Faisons connaissance"
          subtitle="Votre nom apparaîtra sur vos factures."
          onBack={noop}
          actions={
            <Button type="submit" form="step-mobile">
              Continuer
            </Button>
          }
          className="min-h-full"
        >
          <ProfileForm id="step-mobile" />
        </StepTemplate>
      )}
    </PhoneFrame>
  );
}

/** App : « Passer » dans l'en-tête ouvre une Responsive Dialog, forme Sheet, montée dans l'écran du téléphone. */
export function StepAppDemo() {
  return (
    <PhoneFrame bare title="App">
      {(screen) => (
        <StepTemplate
          platform="app"
          title="Faisons connaissance"
          subtitle="Votre nom apparaîtra sur vos factures."
          onBack={noop}
          headerActions={
            <ResponsiveDialog mode="sheet">
              <ResponsiveDialogTrigger asChild>
                <Button variant="ghost" size="sm">
                  Passer
                </Button>
              </ResponsiveDialogTrigger>
              <ResponsiveDialogContent container={screen}>
                <ResponsiveDialogTitle>Passer cette étape ?</ResponsiveDialogTitle>
                <ResponsiveDialogDescription>
                  Vous compléterez votre profil plus tard, depuis l&apos;accueil.
                </ResponsiveDialogDescription>
                <ResponsiveDialogFooter>
                  <ResponsiveDialogClose asChild>
                    <Button variant="secondary">Rester</Button>
                  </ResponsiveDialogClose>
                  <ResponsiveDialogClose asChild>
                    <Button>Passer</Button>
                  </ResponsiveDialogClose>
                </ResponsiveDialogFooter>
              </ResponsiveDialogContent>
            </ResponsiveDialog>
          }
          actions={
            <Button type="submit" form="step-app" size="lg">
              Continuer
            </Button>
          }
          className="min-h-full"
        >
          <ProfileForm id="step-app" />
        </StepTemplate>
      )}
    </PhoneFrame>
  );
}
