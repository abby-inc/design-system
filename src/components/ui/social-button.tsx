import type { ComponentProps, ReactNode } from "react";
import { cva } from "class-variance-authority";
import { Spinner } from "@/components/ui/spinner";
import { buttonBase } from "@/components/ui/button";
import { SocialIcon } from "@/components/ui/social-icon";
import type { SocialIconName } from "@/components/ui/asset-names";
import { cn, frTypo } from "@/lib/utils";

const LOGO_SIZE = { xs: 12, sm: 16, md: 18, lg: 20 } as const;

/** Nom affiché d'un fournisseur : « Google Colors » → Google, « X ex Twitter » → X, « VK (Only sign) » → VK. */
function providerName(provider: SocialIconName) {
  if (provider === "X ex Twitter") return "X";
  return provider.replace(/ Colors$/, "").replace(/ \(Only sign\)$/, "");
}

export const socialButtonVariants = cva(
  cn(buttonBase, "pressable bg-background text-foreground inset-ring inset-ring-border hover:bg-muted active:bg-muted-hover"),
  {
    variants: {
      // Mêmes hauteurs que Button : 24 · 32 · 42 · 52.
      size: {
        xs: "px-2 py-1 text-label-sm [&_svg]:icon-xs",
        sm: "px-3 py-2 text-label-sm [&_svg]:icon-sm",
        md: "px-4 py-3 text-label-md [&_svg]:icon-md",
        lg: "px-5 py-4 text-label-lg [&_svg]:icon-lg",
      },
    },
    defaultVariants: { size: "md" },
  },
);

type SocialButtonProps = Omit<ComponentProps<"button">, "children"> & {
  /** Fournisseur : un logo de Social Media Icon (« Google Colors » pour le G multicolore). */
  provider: SocialIconName;
  size?: keyof typeof LOGO_SIZE;
  loading?: boolean;
  /** Libellé complet ; par défaut « Continuer avec <fournisseur> ». */
  children?: ReactNode;
};

/** Connexion ou inscription par un fournisseur tiers. Toujours au-dessus du formulaire e-mail, séparé par « ou ». */
export function SocialButton({
  provider,
  size = "md",
  loading = false,
  disabled,
  className,
  children,
  ...props
}: SocialButtonProps) {
  // Typographie française (frTypo) sur le libellé.
  const label = frTypo(children ?? `Continuer avec ${providerName(provider)}`);
  return (
    <button
      type="button"
      className={cn(socialButtonVariants({ size }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? (
        <Spinner label={false} />
      ) : (
        // Le logo garde sa taille et ses couleurs (asset de marque).
        <SocialIcon name={provider} size={LOGO_SIZE[size]} alt="" />
      )}
      {label}
    </button>
  );
}
