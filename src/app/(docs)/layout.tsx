import { Suspense } from "react";
import Link from "next/link";
import { Sidebar } from "@/components/docs/sidebar";
import { OngletsEspaces } from "@/components/espaces/onglets-espaces";
import { ThemeToggle } from "@/components/docs/theme-toggle";
import { UserMenu } from "@/components/docs/user-menu";

export default function DocsLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-sticky flex h-14 items-center justify-between border-b border-border bg-background/90 px-6 backdrop-blur">
        <Link href="/" className="flex items-center gap-2 text-label-lg">
          <span className="size-3 rounded-full bg-highlight" aria-hidden />
          Abby Design System
        </Link>
        <div className="absolute left-1/2 hidden -translate-x-1/2 md:block">
          <OngletsEspaces />
        </div>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          {/* La session est lue à la requête : elle arrive en streaming. */}
          <Suspense fallback={null}>
            <UserMenu />
          </Suspense>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-6xl flex-1 gap-10 px-6">
        <aside className="hidden w-52 shrink-0 py-8 md:block">
          <Suspense fallback={null}>
            <Sidebar />
          </Suspense>
        </aside>
        <main className="flex min-w-0 flex-1 flex-col gap-12 py-10">{children}</main>
      </div>
    </div>
  );
}
