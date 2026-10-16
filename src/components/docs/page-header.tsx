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
      {eyebrow && <p className="text-body-sm text-muted-foreground">{eyebrow}</p>}
      <h1 className="text-display-lg">{title}</h1>
      {children && <div className="max-w-2xl text-body-lg text-muted-foreground">{children}</div>}
    </header>
  );
}
