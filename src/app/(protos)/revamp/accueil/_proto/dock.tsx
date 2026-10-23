"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { ArrowLeft, ChevronDown, Moon, RotateCcw, SlidersHorizontal, Sun } from "lucide-react";
import { PERSONAS, type ComptePro, type Formule, type Maturite, type PersonaId, type PistePremiersPas } from "../_lib/donnees";
import { useEtat, type Variante, type Vue } from "../_lib/etat";
import { VARIANTES } from "../_components/variantes";
import "./picker.css";

// Dock du proto, hors de l'écran conçu (habit du sélecteur de variantes, hors thème) : à gauche le sélecteur V1 à V3
// (PICKER.md : touches 1 à 3, ← →), à droite les réglages de démo (persona, maturité, piste des premiers pas,
// formule, compte pro), la vue Web ou App (touche M), le thème. Touche H : replier.

export function Dock() {
  const { etat, changer, reinitialiser } = useEtat();
  const [replie, setReplie] = useDockReplie();

  useEffect(() => {
    function touche(event: KeyboardEvent) {
      const cible = event.target as HTMLElement;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(cible.tagName) || cible.isContentEditable) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const n = Number.parseInt(event.key, 10);
      if (n >= 1 && n <= VARIANTES.length) changer({ variante: n as Variante });
      else if (event.key === "ArrowRight") changer({ variante: ((etat.variante % 3) + 1) as Variante });
      else if (event.key === "ArrowLeft") changer({ variante: (((etat.variante + 1) % 3) + 1) as Variante });
      else if (event.key === "m" || event.key === "M") changer({ vue: etat.vue === "web" ? "app" : "web" });
      else if (event.key === "h" || event.key === "H") setReplie((avant) => !avant);
    }
    document.addEventListener("keydown", touche);
    return () => document.removeEventListener("keydown", touche);
  }, [changer, etat.variante, etat.vue, setReplie]);

  if (replie) {
    return (
      <div className="proto-dock">
        <button
          type="button"
          className="proto-picker proto-picker-item proto-dock-ouvrir"
          aria-label="Afficher les outils du proto (touche H)"
          title="Afficher les outils du proto (touche H)"
          onClick={() => setReplie(false)}
        >
          <SlidersHorizontal aria-hidden className="proto-outils-icone" />
        </button>
      </div>
    );
  }

  return (
    <div className="proto-dock">
      <Selecteur />
      <nav className="proto-picker proto-outils" aria-label="Outils du proto">
        <Link href="/" className="proto-picker-item proto-outils-icone-seule" title="Revenir au design system" aria-label="Revenir au design system">
          <ArrowLeft aria-hidden className="proto-outils-icone" />
        </Link>
        <span className="proto-picker-divider" aria-hidden="true" />
        <span role="group" aria-label="Plateforme (touche M)" className="proto-outils-groupe">
          {(["web", "app"] as Vue[]).map((vue) => (
            <button
              key={vue}
              type="button"
              className="proto-picker-item"
              data-active={etat.vue === vue || undefined}
              aria-pressed={etat.vue === vue}
              onClick={() => changer({ vue })}
            >
              {vue === "web" ? "Web" : "App"}
            </button>
          ))}
        </span>
        <span className="proto-picker-divider" aria-hidden="true" />
        <Choix
          libelle="Persona"
          valeur={etat.persona}
          options={PERSONAS.map((p) => ({ valeur: p.id, libelle: p.libelle }))}
          onChange={(persona) => changer({ persona: persona as PersonaId })}
        />
        <Choix
          libelle="Maturité"
          valeur={etat.maturite}
          options={[
            { valeur: "premier-jour", libelle: "Premier jour" },
            { valeur: "actif", libelle: "Actif" },
          ]}
          onChange={(maturite) => changer({ maturite: maturite as Maturite })}
        />
        <Choix
          libelle="Premiers pas (Q12)"
          valeur={etat.piste}
          desactive={etat.maturite !== "premier-jour"}
          options={[
            { valeur: "a", libelle: "Pas : a, dans À faire" },
            { valeur: "b", libelle: "Pas : b, tuile à part" },
            { valeur: "c", libelle: "Pas : c, groupe épinglé" },
          ]}
          onChange={(piste) => changer({ piste: piste as PistePremiersPas })}
        />
        <Choix
          libelle="Formule"
          valeur={etat.formule}
          desactive={etat.persona === "creation"}
          options={
            etat.persona === "creation"
              ? [{ valeur: "creation", libelle: "Formule de création" }]
              : [
                  { valeur: "essai", libelle: "Essai Business" },
                  { valeur: "gratuite", libelle: "Gratuite" },
                ]
          }
          onChange={(formule) => changer({ formule: formule as Formule })}
        />
        <Choix
          libelle="Compte pro"
          valeur={etat.compte}
          options={[
            { valeur: "non-ouvert", libelle: "Compte pro : non ouvert" },
            { valeur: "en-cours", libelle: "Compte pro : en cours" },
            { valeur: "ouvert", libelle: "Compte pro : ouvert" },
          ]}
          onChange={(compte) => changer({ compte: compte as ComptePro })}
        />
        <span className="proto-picker-divider" aria-hidden="true" />
        <BoutonTheme />
        <button
          type="button"
          className="proto-picker-item proto-outils-icone-seule"
          aria-label="Réinitialiser la démo"
          title="Réinitialiser la démo"
          onClick={reinitialiser}
        >
          <RotateCcw aria-hidden className="proto-outils-icone" />
        </button>
        <button
          type="button"
          className="proto-picker-item proto-outils-icone-seule"
          aria-label="Replier les outils du proto (touche H)"
          title="Replier (touche H)"
          onClick={() => setReplie(true)}
        >
          <ChevronDown aria-hidden className="proto-outils-icone" />
        </button>
      </nav>
    </div>
  );
}

function Choix({
  libelle,
  valeur,
  options,
  onChange,
  desactive = false,
}: {
  libelle: string;
  valeur: string;
  options: { valeur: string; libelle: string }[];
  onChange: (valeur: string) => void;
  desactive?: boolean;
}) {
  return (
    <select
      className="proto-picker-item proto-outils-select"
      aria-label={libelle}
      title={libelle}
      value={valeur}
      disabled={desactive}
      onChange={(event) => onChange(event.target.value)}
    >
      {options.map((o) => (
        <option key={o.valeur} value={o.valeur}>
          {o.libelle}
        </option>
      ))}
    </select>
  );
}

function BoutonTheme() {
  const { resolvedTheme, setTheme } = useTheme();
  const sombre = resolvedTheme === "dark";
  return (
    <button
      type="button"
      className="proto-picker-item proto-outils-icone-seule"
      aria-label={sombre ? "Thème clair (touche D)" : "Thème sombre (touche D)"}
      title={sombre ? "Thème clair (D)" : "Thème sombre (D)"}
      onClick={() => setTheme(sombre ? "light" : "dark")}
    >
      {sombre ? <Sun aria-hidden className="proto-outils-icone" /> : <Moon aria-hidden className="proto-outils-icone" />}
    </button>
  );
}

/** Sélecteur de variantes (PICKER.md) : la pastille glisse, la variante change sans transition. */
function Selecteur() {
  const { etat, changer } = useEtat();
  const nav = useRef<HTMLElement>(null);
  const surbrillance = useRef<HTMLSpanElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);

  useLayoutEffect(() => {
    const el = items.current[etat.variante - 1];
    if (!el || !surbrillance.current) return;
    surbrillance.current.style.width = `${el.offsetWidth}px`;
    surbrillance.current.style.transform = `translateX(${el.offsetLeft}px)`;
  }, [etat.variante]);

  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => nav.current?.setAttribute("data-ready", "")));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <nav ref={nav} className="proto-picker" aria-label="Variantes du prototype">
      <span ref={surbrillance} className="proto-picker-highlight" aria-hidden="true" />
      {VARIANTES.map((v, i) => (
        <button
          key={v.id}
          ref={(node) => {
            items.current[i] = node;
          }}
          type="button"
          className="proto-picker-item"
          data-active={etat.variante === v.id || undefined}
          aria-current={etat.variante === v.id ? "true" : undefined}
          title={v.axe}
          onClick={() => changer({ variante: v.id })}
        >
          {v.id} · {v.nom}
        </button>
      ))}
    </nav>
  );
}

// Dock replié ou non : préférence de la personne qui regarde, gardée dans son navigateur (localStorage).
const CLE_DOCK = "proto-accueil-dock-replie";
const EVENEMENT_DOCK = "proto-accueil-dock";

function lireReplie() {
  try {
    return localStorage.getItem(CLE_DOCK) === "1";
  } catch {
    return false;
  }
}

function suivreReplie(rappel: () => void) {
  window.addEventListener(EVENEMENT_DOCK, rappel);
  return () => window.removeEventListener(EVENEMENT_DOCK, rappel);
}

function useDockReplie() {
  const replie = useSyncExternalStore(suivreReplie, lireReplie, () => false);
  const setReplie = useCallback((valeur: boolean | ((avant: boolean) => boolean)) => {
    const suivant = typeof valeur === "function" ? valeur(lireReplie()) : valeur;
    try {
      localStorage.setItem(CLE_DOCK, suivant ? "1" : "0");
    } catch {}
    window.dispatchEvent(new Event(EVENEMENT_DOCK));
  }, []);
  return [replie, setReplie] as const;
}
