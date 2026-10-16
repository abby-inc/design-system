"use client";

import { useState } from "react";
import { Slider } from "@/components/ui/slider";

export function SliderWithValue() {
  const [value, setValue] = useState([30]);
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <div className="flex justify-between text-body-sm">
        <span>Part épargnée</span>
        <span className="text-muted-foreground">{value[0]} %</span>
      </div>
      <Slider value={value} onValueChange={setValue} thumbLabels={["Part épargnée"]} />
    </div>
  );
}

export function SliderRange() {
  const [value, setValue] = useState([1500, 4000]);
  const euros = (n: number) => `${n.toLocaleString("fr-FR")} €`;
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <div className="flex justify-between text-body-sm">
        <span>Chiffre d&apos;affaires mensuel</span>
        <span className="text-muted-foreground">
          {euros(value[0])} – {euros(value[1])}
        </span>
      </div>
      <Slider value={value} onValueChange={setValue} min={0} max={6000} step={100} thumbLabels={["Minimum", "Maximum"]} />
    </div>
  );
}
