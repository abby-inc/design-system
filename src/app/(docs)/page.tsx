import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/docs/page-header";

const SECTIONS = [
  { href: "/fondations/couleurs", title: "Couleurs", text: "Palettes Abby et tokens sémantiques, en clair et en sombre." },
  { href: "/fondations/typographie", title: "Typographie", text: "Police Inter et échelle de 5 tailles." },
  { href: "/composants/button", title: "Button", text: "4 variantes, 3 tailles, avec ou sans icône." },
];

export default function Home() {
  return (
    <>
      <PageHeader eyebrow="Abby" title="Design system">
        Les fondations et composants d&apos;Abby, et l&apos;espace pour nos protos. Les valeurs actuelles
        sont provisoires : elles reprennent le site abby.fr en attendant les choix du designer. Touche D pour
        passer en clair / sombre.
      </PageHeader>
      <div className="grid gap-4 sm:grid-cols-3">
        {SECTIONS.map((section) => (
          <Link
            key={section.href}
            href={section.href}
            className="group flex flex-col gap-2 rounded-lg border border-border p-5 transition-colors hover:border-primary hover:bg-surface-subtle"
          >
            <span className="flex items-center justify-between font-semibold">
              {section.title}
              <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
            </span>
            <span className="text-sm text-muted-foreground">{section.text}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
