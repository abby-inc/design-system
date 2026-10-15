import { Suspense } from "react";
import { signIn } from "@/auth";

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 p-6">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-sm ring-1 ring-zinc-200">
        <h1 className="text-xl font-semibold text-zinc-900">Abby Design System</h1>
        <p className="mt-2 text-sm text-zinc-600">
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
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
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
        <button
          type="submit"
          className="w-full rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-700"
        >
          Se connecter avec Google
        </button>
      </form>
    </>
  );
}
