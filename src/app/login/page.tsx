import { Suspense } from "react";
import { signIn } from "@/auth";
import { Button } from "@/components/ui/button";

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="flex flex-1 items-center justify-center bg-surface-subtle p-6">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-background p-8">
        <span className="block size-3 rounded-full bg-highlight" aria-hidden />
        <h1 className="mt-4 text-heading-sm">Abby Design System</h1>
        <p className="mt-1 text-body-sm text-muted-foreground">
          Accès réservé aux comptes Google @abby.fr.
        </p>
        <Suspense>
          <LoginForm searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function LoginForm({
  searchParams,
}: {
  searchParams: PageProps<"/login">["searchParams"];
}) {
  const { error, callbackUrl } = await searchParams;
  // Auth.js refuse d'elle-même les redirections vers un autre site.
  const redirectTo = typeof callbackUrl === "string" ? callbackUrl : "/";

  return (
    <>
      {error && (
        <p className="mt-4 rounded-md bg-destructive-soft p-3 text-body-sm text-destructive-soft-foreground">
          Connexion refusée : utilise ton compte Google @abby.fr.
        </p>
      )}
      <form
        className="mt-6"
        action={async () => {
          "use server";
          await signIn("google", { redirectTo });
        }}
      >
        <Button type="submit" className="w-full">
          Se connecter avec Google
        </Button>
      </form>
    </>
  );
}
