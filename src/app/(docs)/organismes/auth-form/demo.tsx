"use client";

import { useState, type FormEvent } from "react";
import { AuthForm } from "@/components/ui/auth-form";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SocialButton } from "@/components/ui/social-button";

type Errors = Partial<Record<"email" | "password", string>>;

function check(event: FormEvent<HTMLFormElement>, password: "new" | "current" | false): Errors {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const errors: Errors = {};
  const email = String(data.get("email") ?? "").trim();
  if (!email) errors.email = "Saisissez votre adresse e-mail";
  else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) errors.email = "Saisissez une adresse e-mail valide : nom@exemple.fr";
  const value = String(data.get("password") ?? "");
  if (password === "new" && value.length < 8) errors.password = "Choisissez un mot de passe d'au moins 8 caractères";
  if (password === "current" && !value) errors.password = "Saisissez votre mot de passe";
  return errors;
}

/** Lien de démo : ne quitte pas la page. */
function DemoLink({ children, size = "md" }: { children: string; size?: "sm" | "md" }) {
  return (
    <Button variant="link" size={size} asChild>
      <a href="#" onClick={(event) => event.preventDefault()}>
        {children}
      </a>
    </Button>
  );
}

const LEGAL = (
  <>
    En vous inscrivant, vous acceptez les{" "}
    <a href="#">conditions générales d&apos;utilisation</a>{" "}
    et la{" "}
    <a href="#">politique de confidentialité</a>
    .
  </>
);

export function SignUpDemo() {
  const [errors, setErrors] = useState<Errors>({});
  return (
    <AuthForm
      noValidate
      onSubmit={(event) => setErrors(check(event, "new"))}
      social={<SocialButton provider="Google Colors" />}
      submit={<Button type="submit">Créer un compte gratuitement</Button>}
      redirect={
        <>
          Déjà un compte ? <DemoLink>Se connecter</DemoLink>
        </>
      }
      legal={LEGAL}
    >
      <Field label="Adresse e-mail" error={errors.email}>
        <Input name="email" type="email" autoComplete="email" placeholder="nom@exemple.fr" />
      </Field>
      <Field label="Mot de passe" hint="8 caractères minimum" error={errors.password}>
        <Input name="password" type="password" autoComplete="new-password" />
      </Field>
    </AuthForm>
  );
}

export function SignInDemo() {
  const [errors, setErrors] = useState<Errors>({});
  return (
    <AuthForm
      noValidate
      onSubmit={(event) => setErrors(check(event, "current"))}
      social={<SocialButton provider="Google Colors" />}
      inlineLink={<DemoLink size="sm">Mot de passe oublié ?</DemoLink>}
      submit={<Button type="submit">Se connecter</Button>}
      redirect={
        <>
          Pas encore de compte ? <DemoLink>Créer un compte</DemoLink>
        </>
      }
    >
      <Field label="Adresse e-mail" error={errors.email}>
        <Input name="email" type="email" autoComplete="email" placeholder="nom@exemple.fr" />
      </Field>
      <Field label="Mot de passe" error={errors.password}>
        <Input name="password" type="password" autoComplete="current-password" />
      </Field>
    </AuthForm>
  );
}

export function ForgotPasswordDemo() {
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  return (
    <AuthForm
      noValidate
      onSubmit={(event) => {
        const next = check(event, false);
        setErrors(next);
        setSent(!next.email);
      }}
      submit={<Button type="submit">Recevoir le lien</Button>}
      redirect={<DemoLink>Retour à la connexion</DemoLink>}
    >
      <Field
        label="Adresse e-mail"
        hint={sent ? "Lien envoyé : vérifiez votre boîte de réception" : "Nous vous enverrons un lien pour choisir un nouveau mot de passe"}
        error={errors.email}
      >
        <Input name="email" type="email" autoComplete="email" placeholder="nom@exemple.fr" onChange={() => setSent(false)} />
      </Field>
    </AuthForm>
  );
}
