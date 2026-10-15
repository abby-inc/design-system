import { Suspense } from "react";
import { auth, signOut } from "@/auth";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 p-8">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-zinc-900">Abby Design System</h1>
        {/* La session est lue à la requête : elle arrive en streaming. */}
        <Suspense fallback={<span className="text-sm text-zinc-400">…</span>}>
          <UserMenu />
        </Suspense>
      </header>
      <section className="rounded-2xl border border-dashed border-zinc-300 p-8 text-zinc-600">
        Fondations, composants et protos arriveront ici.
      </section>
    </main>
  );
}

async function UserMenu() {
  const session = await auth();

  return (
    <form
      action={async () => {
        "use server";
        await signOut({ redirectTo: "/login" });
      }}
      className="flex items-center gap-3 text-sm text-zinc-600"
    >
      <span>{session?.user?.email}</span>
      <button type="submit" className="underline hover:text-zinc-900">
        Se déconnecter
      </button>
    </form>
  );
}
