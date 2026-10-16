import type { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-2 border-b border-border pb-8">
      {eyebrow && <p className="text-sm font-medium text-primary">{eyebrow}</p>}
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      {children && <div className="max-w-2xl text-base text-muted-foreground">{children}</div>}
    </header>
  );
}
