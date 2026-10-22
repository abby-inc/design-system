"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState, type KeyboardEvent as ToucheReact } from "react";
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  Moon,
  RotateCcw,
  SlidersHorizontal,
  Sun,
} from "lucide-react";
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
const listePour = (vue: Vue) => (vue === "app" ? LISTE_APP : LISTE_WEB);

/** Écran voisin dans l'ordre du parcours (flèches de la barre, touches ← et →), ou null au bout de la liste. */
export function ecranVoisin(vue: Vue, slug: string, pas: 1 | -1) {
  const liste = listePour(vue);
  const rang = liste.findIndex((e) => e.valeur === slug);
  return rang < 0 ? null : (liste[rang + pas]?.valeur ?? null);
}

type OutilsProps = {
  slug: string;
  onEcran: (slug: string) => void;
  vue: Vue;
  onVue: (vue: Vue) => void;
  onDemo: () => void;
  onReinitialiser: () => void;
  onReplier: () => void;
};

// Rangement A du 22/10 (choix de Romain) : trois groupes, écran (flèches, liste, position), vue, outils rangés dans
// un menu avec leurs noms et les raccourcis, puis replier.
export function Outils({ slug, onEcran, vue, onVue, onDemo, onReinitialiser, onReplier }: OutilsProps) {
  const liste = listePour(vue);
  const groupes = [...new Set(liste.map((e) => e.groupe))];
  const rang = liste.findIndex((e) => e.valeur === slug);
  const precedent = ecranVoisin(vue, slug, -1);
  const suivant = ecranVoisin(vue, slug, 1);
  return (
    <nav className="proto-picker proto-outils" aria-label="Outils du proto">
      <Link href="/" className="proto-picker-item" title="Revenir au design system">
        <ArrowLeft aria-hidden className="proto-outils-icone" />
        Design system
      </Link>
      <span className="proto-picker-divider" aria-hidden="true" />
      <span role="group" aria-label="Écran" className="proto-outils-groupe">
        <button
          type="button"
          className="proto-picker-item proto-outils-icone-seule"
          aria-label="Écran précédent (touche ←)"
          title="Écran précédent (←)"
          disabled={!precedent}
          onClick={() => precedent && onEcran(precedent)}
        >
          <ChevronLeft aria-hidden className="proto-outils-icone" />
        </button>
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
        {rang >= 0 && (
          <span className="proto-outils-position" aria-label={`Écran ${rang + 1} sur ${liste.length}`}>
            {rang + 1}/{liste.length}
          </span>
        )}
        <button
          type="button"
          className="proto-picker-item proto-outils-icone-seule"
          aria-label="Écran suivant (touche →)"
          title="Écran suivant (→)"
          disabled={!suivant}
          onClick={() => suivant && onEcran(suivant)}
        >
          <ChevronRight aria-hidden className="proto-outils-icone" />
        </button>
      </span>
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
      <MenuOutils onDemo={onDemo} onReinitialiser={onReinitialiser} />
      <span className="proto-picker-divider" aria-hidden="true" />
      <button
        type="button"
        className="proto-picker-item proto-outils-icone-seule"
        aria-label="Replier les outils du proto (touche H)"
        title="Replier (touche H)"
        onClick={onReplier}
      >
        <ChevronDown aria-hidden className="proto-outils-icone" />
      </button>
    </nav>
  );
}

const RACCOURCIS: { libelle: string; touches: string[] }[] = [
  { libelle: "Écran précédent, suivant", touches: ["←", "→"] },
  { libelle: "Changer de vue", touches: ["M"] },
  { libelle: "Clair ou sombre", touches: ["D"] },
  { libelle: "Replier la barre", touches: ["H"] },
];

/** Menu « Outils » : actions rares, nommées, et la liste des raccourcis. Échap ou un clic dehors le ferme. */
function MenuOutils({ onDemo, onReinitialiser }: { onDemo: () => void; onReinitialiser: () => void }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [ouvert, setOuvert] = useState(false);
  const racine = useRef<HTMLSpanElement>(null);
  const bouton = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ouvert) return;
    menu.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
    function dehors(event: PointerEvent) {
      if (!racine.current?.contains(event.target as Node)) setOuvert(false);
    }
    document.addEventListener("pointerdown", dehors);
    return () => document.removeEventListener("pointerdown", dehors);
  }, [ouvert]);

  function fermer(rendreFocus = true) {
    setOuvert(false);
    if (rendreFocus) bouton.current?.focus();
  }

  function agir(action: () => void) {
    fermer(false);
    action();
  }

  // Flèches haut et bas d'un élément à l'autre, Échap pour fermer (motif menu de l'ARIA APG).
  function clavier(event: ToucheReact<HTMLDivElement>) {
    const items = [...(menu.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])];
    const rang = items.indexOf(document.activeElement as HTMLElement);
    if (event.key === "Escape") {
      event.preventDefault();
      fermer();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const pas = event.key === "ArrowDown" ? 1 : -1;
      items[(rang + pas + items.length) % items.length]?.focus();
    } else if (event.key === "Tab") {
      fermer(false);
    }
  }

  const sombre = resolvedTheme === "dark";
  return (
    <span ref={racine} className="proto-outils-menu-racine">
      <button
        ref={bouton}
        type="button"
        className="proto-picker-item"
        aria-haspopup="menu"
        aria-expanded={ouvert}
        data-active={ouvert || undefined}
        onClick={() => setOuvert((avant) => !avant)}
      >
        <SlidersHorizontal aria-hidden className="proto-outils-icone" />
        Outils
        <ChevronDown aria-hidden className="proto-outils-icone" />
      </button>
      {ouvert && (
        <div ref={menu} role="menu" aria-label="Outils" className="proto-outils-menu" onKeyDown={clavier}>
          <button type="button" role="menuitem" className="proto-outils-menu-item" onClick={() => agir(onDemo)}>
            <FlaskConical aria-hidden className="proto-outils-icone" />
            Données de démo
          </button>
          <button type="button" role="menuitem" className="proto-outils-menu-item" onClick={() => agir(onReinitialiser)}>
            <RotateCcw aria-hidden className="proto-outils-icone" />
            Recommencer le parcours
          </button>
          <button
            type="button"
            role="menuitem"
            className="proto-outils-menu-item"
            onClick={() => agir(() => setTheme(sombre ? "light" : "dark"))}
          >
            {sombre ? (
              <Sun aria-hidden className="proto-outils-icone" />
            ) : (
              <Moon aria-hidden className="proto-outils-icone" />
            )}
            {sombre ? "Thème clair" : "Thème sombre"}
            <kbd className="proto-outils-touche">D</kbd>
          </button>
          <div className="proto-outils-menu-separateur" role="separator" />
          <p className="proto-outils-menu-titre">Raccourcis</p>
          <dl className="proto-outils-raccourcis">
            {RACCOURCIS.map((r) => (
              <div key={r.libelle}>
                <dt>{r.libelle}</dt>
                <dd>
                  {r.touches.map((t) => (
                    <kbd key={t} className="proto-outils-touche">
                      {t}
                    </kbd>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </span>
  );
}
