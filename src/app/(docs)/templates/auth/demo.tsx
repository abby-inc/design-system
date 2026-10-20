"use client";

import { useState, type FormEvent } from "react";
import { DesktopFrame } from "@/components/docs/desktop-frame";
import { PhoneFrame } from "@/components/docs/phone-frame";
import { AuthForm } from "@/components/ui/auth-form";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Mascotte } from "@/components/ui/mascotte";
import { SocialButton } from "@/components/ui/social-button";
import { AuthTemplate } from "@/components/ui/templates/auth-template";

type Errors = Partial<Record<"email" | "password", string>>;

/** Lien de démo : ne quitte pas la page. */
function DemoLink({ children }: { children: string }) {
  return (
    <Button variant="link" asChild>
      <a href="#" onClick={(event) => event.preventDefault()}>
        {children}
      </a>
    </Button>
  );
}

/** Inscription (Figma Auth / Web) : Google, « OU », e-mail et mot de passe, bascule, mention légale. */
function SignUpForm({ id }: { id: string }) {
  const [errors, setErrors] = useState<Errors>({});

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next: Errors = {};
    const email = String(data.get("email") ?? "").trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) next.email = "Saisissez une adresse e-mail valide : nom@exemple.fr";
    if (String(data.get("password") ?? "").length < 8) next.password = "Choisissez un mot de passe d'au moins 8 caractères";
    setErrors(next);
  }

  return (
    <AuthForm
      noValidate
      onSubmit={submit}
      social={<SocialButton provider="Google Colors" />}
      submit={<Button type="submit">Créer un compte gratuitement</Button>}
      redirect={
        <>
          Déjà un compte ? <DemoLink>Se connecter</DemoLink>
        </>
      }
      legal={
        <>
          En vous inscrivant, vous acceptez les <a href="#">conditions générales d&apos;utilisation</a>.
        </>
      }
    >
      <Field label="Adresse e-mail" error={errors.email}>
        <Input id={`${id}-email`} name="email" type="email" autoComplete="email" placeholder="nom@exemple.fr" />
      </Field>
      <Field label="Mot de passe" hint="8 caractères minimum" error={errors.password}>
        <Input id={`${id}-password`} name="password" type="password" revealable autoComplete="new-password" />
      </Field>
    </AuthForm>
  );
}

/** Accueil de l'app (Figma Auth / App) : les fournisseurs, puis l'e-mail, sans formulaire ni « OU ». */
function AppWelcome() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 *:w-full">
        <SocialButton provider="Google Colors" />
        <SocialButton provider="Apple" />
        <Button>Continuer avec l&apos;adresse e-mail</Button>
      </div>
      <p className="flex flex-wrap items-center justify-center gap-x-1 text-body-sm text-muted-foreground">
        Déjà un compte ? <DemoLink>Se connecter</DemoLink>
      </p>
    </div>
  );
}

const noop = () => {};

export function AuthDesktopDemo({ illustration }: { illustration: boolean }) {
  return (
    <DesktopFrame label={illustration ? "Ordinateur, avec illustration" : "Ordinateur, sans illustration"}>
      <AuthTemplate
        title="Démarrez maintenant"
        subtitle="Sans carte de crédit, sans engagement"
        illustration={illustration ? <Mascotte expression="content" size="xl" /> : undefined}
        className="min-h-full"
      >
        <SignUpForm id={illustration ? "auth-desktop" : "auth-desktop-seul"} />
      </AuthTemplate>
    </DesktopFrame>
  );
}

export function AuthMobileDemo() {
  return (
    <PhoneFrame bare title="Web mobile">
      {() => (
        <AuthTemplate
          title="Démarrez maintenant"
          subtitle="Sans carte de crédit, sans engagement"
          illustration={<Mascotte expression="content" size="xl" />}
          className="min-h-full"
        >
          <SignUpForm id="auth-mobile" />
        </AuthTemplate>
      )}
    </PhoneFrame>
  );
}

export function AuthAppDemo() {
  return (
    <PhoneFrame bare title="App">
      {() => (
        <AuthTemplate
          platform="app"
          title="Créez votre compte Abby"
          subtitle="Gérez votre compta et vos factures en 10 minutes par mois."
          illustration={<Mascotte expression="souriant" size="md" />}
          onBack={noop}
          className="min-h-full"
        >
          <AppWelcome />
        </AuthTemplate>
      )}
    </PhoneFrame>
  );
}

/** Retour explicite sur web : mot de passe oublié, retour vers la connexion. */
export function AuthBackDemo() {
  return (
    <DesktopFrame label="Ordinateur, avec retour">
      <AuthTemplate
        title="Mot de passe oublié ?"
        subtitle="Nous vous enverrons un lien pour en choisir un nouveau."
        onBack={noop}
        backLabel="Retour à la connexion"
        className="min-h-full"
      >
        <AuthForm noValidate onSubmit={(event) => event.preventDefault()} submit={<Button type="submit">Recevoir le lien</Button>}>
          <Field label="Adresse e-mail">
            <Input id="auth-oubli-email" name="email" type="email" autoComplete="email" placeholder="nom@exemple.fr" />
          </Field>
        </AuthForm>
      </AuthTemplate>
    </DesktopFrame>
  );
}
