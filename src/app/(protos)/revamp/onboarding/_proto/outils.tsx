"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { ArrowLeft, ChevronDown, FlaskConical, Moon, RotateCcw, Sun } from "lucide-react";
import { ECRANS } from "../_lib/ecrans";
import { ECRANS_APP } from "../_lib/natif";
import type { Vue } from "../_lib/proto";
import "./picker.css";

// Outils du lecteur de proto, dans le même habit que le sélecteur de variantes (pilule sombre, hors thème) :
// ils se lisent comme du chrome posé sur le proto, jamais comme une partie de l'écran conçu.

export const VUES: { id: Vue; libelle: string; aide: string }[] = [
  { id: "web", libelle: "Web", aide: "App web sur ordinateur" },
  { id: "responsive", libelle: "Web mobile", aide: "App web sur un téléphone (navigateur, 390 px)" },
  { id: "app", libelle: "App", aide: "App mobile native : parcours de la maquette « Onboarding · App »" },
];

// Écrans rangés par parcours, dans l'ordre : un groupe par étape du parcours, les écrans à venir à la fin.
// La vue App a son propre parcours (une question par écran, découverte, connexion).
const LISTE_WEB = ECRANS.map((e) => ({ valeur: e.slug as string, groupe: e.groupe as string, titre: e.titre as string }));
const LISTE_APP = ECRANS_APP.map((e) => ({ valeur: e.chemin as string, groupe: e.groupe as string, titre: e.titre as string }));

type OutilsProps = {
  slug: string;
  onEcran: (slug: string) => void;
  vue: Vue;
  onVue: (vue: Vue) => void;
  onDemo: () => void;
  onReinitialiser: () => void;
  onReplier: () => void;
};

export function Outils({ slug, onEcran, vue, onVue, onDemo, onReinitialiser, onReplier }: OutilsProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const liste = vue === "app" ? LISTE_APP : LISTE_WEB;
  const groupes = [...new Set(liste.map((e) => e.groupe))];
  return (
    <nav className="proto-picker proto-outils" aria-label="Outils du proto">
      <Link href="/" className="proto-picker-item" title="Revenir au design system">
        <ArrowLeft aria-hidden className="proto-outils-icone" />
        Design system
      </Link>
      <span className="proto-picker-divider" aria-hidden="true" />
      <select
        className="proto-picker-item proto-outils-select"
        aria-label="Aller à l’écran"
        value={slug}
        onChange={(event) => onEcran(event.target.value)}
      >
        {groupes.map((groupe) => (
          <optgroup key={groupe} label={groupe}>
            {liste
              .filter((e) => e.groupe === groupe)
              .map((ecran) => (
                <option key={ecran.valeur} value={ecran.valeur}>
                  {ecran.titre}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
      <span className="proto-picker-divider" aria-hidden="true" />
      <span role="group" aria-label="Plateforme (touche M pour passer à la suivante)" className="proto-outils-groupe">
        {VUES.map((cible) => (
          <button
            key={cible.id}
            type="button"
            className="proto-picker-item"
            data-active={vue === cible.id || undefined}
            aria-pressed={vue === cible.id}
            title={cible.aide}
            onClick={() => onVue(cible.id)}
          >
            {cible.libelle}
          </button>
        ))}
      </span>
      <span className="proto-picker-divider" aria-hidden="true" />
      <button type="button" className="proto-picker-item" onClick={onDemo}>
        <FlaskConical aria-hidden className="proto-outils-icone" />
        Démo
      </button>
      <button
        type="button"
        className="proto-picker-item"
        aria-label="Réinitialiser le parcours"
        title="Réinitialiser le parcours"
        onClick={onReinitialiser}
      >
        <RotateCcw aria-hidden className="proto-outils-icone" />
      </button>
      <button
        type="button"
        className="proto-picker-item"
        aria-label="Basculer clair / sombre (touche D)"
        title="Clair / sombre (touche D)"
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      >
        <Sun aria-hidden className="proto-outils-icone dark:hidden" />
        <Moon aria-hidden className="proto-outils-icone hidden dark:block" />
      </button>
      <span className="proto-picker-divider" aria-hidden="true" />
      <button
        type="button"
        className="proto-picker-item"
        aria-label="Replier les outils du proto (touche H)"
        title="Replier (touche H)"
        onClick={onReplier}
      >
        <ChevronDown aria-hidden className="proto-outils-icone" />
      </button>
    </nav>
  );
}
