import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { NAV } from "@/components/docs/nav";
import { PageHeader } from "@/components/docs/page-header";
import { Section } from "@/components/docs/section";

export default function Home() {
  return (
    <>
      <PageHeader eyebrow="Abby" title="Design system">
        Les fondations et composants d&apos;Abby, rangés comme le Figma : fondations, puis atomes, molécules,
        organismes et templates. Cette doc fait référence. Touche D pour passer en clair / sombre.
      </PageHeader>
      {NAV.filter((group) => group.items.length > 0).map((group) => (
        <Section key={group.title} title={group.title} description={group.description}>
          <div className="grid gap-4 sm:grid-cols-3">
            {group.items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex flex-col gap-2 rounded-2xl border border-border p-5 transition-colors hover:border-primary hover:bg-surface-subtle"
              >
                <span className="flex items-center justify-between text-label-lg">
                  {item.label}
                  <ArrowRight className="icon-sm text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </span>
                <span className="text-body-sm text-muted-foreground">{item.text}</span>
              </Link>
            ))}
          </div>
        </Section>
      ))}
    </>
  );
}
