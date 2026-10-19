import type { ReactNode } from "react";

export function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-heading-md">{title}</h2>
        {description && <p className="max-w-md text-body-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}

/** Sous-titre dans une section, quand elle regroupe plusieurs aperçus (ex. États, puis Validation). */
export function Subsection({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h3 className="text-heading-sm">{title}</h3>
        {description && <p className="max-w-md text-body-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </div>
  );
}
