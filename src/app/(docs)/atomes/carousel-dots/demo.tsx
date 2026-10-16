"use client";

import { useEffect, useState } from "react";
import { CarouselDots } from "@/components/ui/carousel-dots";

/** Aperçu animé : l'écran courant avance toutes les 2 s, comme un balayage. */
export function CarouselDotsDemo() {
  const [active, setActive] = useState(1);

  useEffect(() => {
    const id = setInterval(() => setActive((current) => (current % 3) + 1), 2000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex h-32 w-56 items-center justify-center rounded-2xl bg-surface-subtle text-heading-md text-muted-foreground">
        Écran {active}
      </div>
      <CarouselDots active={active} />
    </div>
  );
}
