import type { ComponentProps, ReactNode } from "react";
import { Form } from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

type AuthFormProps = Omit<ComponentProps<typeof Form>, "children"> & {
  /** Connexion par un fournisseur tiers (SocialButton) : au-dessus des champs, séparée par « OU ». */
  social?: ReactNode;
  /** Les champs (Field), dans l'ordre de saisie. Le moins possible : chaque champ en plus coûte des inscriptions. */
  children: ReactNode;
  /** Lien sous les champs, aligné à droite : « Mot de passe oublié ? ». */
  inlineLink?: ReactNode;
  /**
   * Bouton d'envoi, pleine largeur, sous les champs. Dans un template avec Action Bar, il va dans l'Action Bar et se
   * relie au formulaire par form="<id>". (action reste l'attribut HTML du formulaire : URL ou Server Action.)
   */
  submit?: ReactNode;
  /** Bascule vers l'autre écran : « Déjà un compte ? » suivi d'un lien. */
  redirect?: ReactNode;
  /** Mention légale en bas : CGU et confidentialité, avec leurs liens. */
  legal?: ReactNode;
};

/**
 * Corps des écrans d'authentification : connexion tierce, séparateur « OU », champs, bascule vers l'autre écran,
 * mention légale. 24 px entre chaque bloc, 400 px de large au plus. C'est un vrai formulaire (Form) :
 * Entrée envoie, et le focus va sur le premier champ en erreur.
 */
export function AuthForm({ social, children, inlineLink, submit, redirect, legal, className, ...props }: AuthFormProps) {
  return (
    <Form className={cn("max-w-100", className)} {...props}>
      {social && (
        <>
          <div className="flex flex-col gap-3 *:w-full">{social}</div>
          <Separator label="OU" spacing="spacious" />
        </>
      )}
      {children}
      {inlineLink && (
        // Un lien long passe à la ligne au lieu de déborder.
        <div className="flex min-w-0 justify-end text-right *:max-w-full *:whitespace-normal">{inlineLink}</div>
      )}
      {submit && <div className="flex flex-col *:w-full">{submit}</div>}
      {redirect && (
        <p className="flex flex-wrap items-center justify-center gap-x-1 text-center text-body-sm text-muted-foreground">
          {redirect}
        </p>
      )}
      {legal && (
        <p
          className={cn(
            // Un lien ne se coupe jamais (« conditions générales / d'utilisation ») ; lignes équilibrées.
            "text-center text-balance text-body-xs text-muted-foreground [&_a]:whitespace-nowrap",
            // Liens de la mention (CGU, confidentialité) : soulignés, et même halo de focus que le reste du DS.
            "[&_a]:rounded-sm [&_a]:underline [&_a]:underline-offset-2 [&_a]:outline-none [&_a:hover]:text-foreground",
            "[&_a:focus-visible]:ring-[3px] [&_a:focus-visible]:ring-ring [&_a:focus-visible]:inset-ring-focus-border",
          )}
        >
          {legal}
        </p>
      )}
    </Form>
  );
}
