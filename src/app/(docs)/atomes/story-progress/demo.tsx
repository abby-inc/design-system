"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { StoryProgress } from "@/components/ui/story-progress";

/** Aperçu : trois écrans de 3 s qui avancent seuls, avec une pause et un retour au début. */
export function StoryProgressDemo() {
  const [active, setActive] = useState(1);
  const [paused, setPaused] = useState(false);

  return (
    <div className="flex w-72 flex-col gap-4">
      <StoryProgress
        active={active}
        duration={3000}
        paused={paused}
        onComplete={() => setActive((current) => Math.min(current + 1, 3))}
      />
      <div className="flex h-32 items-center justify-center rounded-2xl bg-surface-subtle text-heading-md text-muted-foreground">
        Écran {active}
      </div>
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" onClick={() => setPaused((current) => !current)}>
          {paused ? "Reprendre" : "Pause"}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setActive(1)}>
          Recommencer
        </Button>
      </div>
    </div>
  );
}
