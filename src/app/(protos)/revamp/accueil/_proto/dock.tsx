"use client";

import { useTheme } from "next-themes";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent as ToucheReact,
} from "react";
import {
  ChevronDown,
  ChevronRight,
  Moon,
  RotateCcw,
  SlidersHorizontal,
  Sun,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { SelecteurEspace } from "@/components/espaces/selecteur-espace";
import { RACINE } from "../_lib/lien";
import { useEtat, type Variante, type Vue } from "../_lib/etat";
import { VARIANTES } from "../_components/variantes";
import { PanneauScenario } from "./panneau-scenario";
import "./picker.css";

// Dock du proto, hors de l'écran conçu (habit du sélecteur de variantes, hors thème) : à gauche le sélecteur V1 à V3
// (PICKER.md : touches 1 à 3, ← →). À droite, dans l'ordre commun aux protos (choix du 23/10) : espace, plateforme
// Web ou App (M), panneau Scénario (S), menu Outils (thème D, recommencer, raccourcis), replier (H).

export function Dock() {
  const { etat, changer, reinitialiser } = useEtat();
  const { resolvedTheme, setTheme } = useTheme();
  const [replie, setReplie] = useDockReplie();
  const [scenario, setScenario] = useState(false);
  // Variantes : seulement sur l'accueil. Boîte, Comptes et Documents ont une seule version (D10 du sujet
  // boite-documents-comptes) : pas de sélecteur.
  const avecVariantes = usePathname() === RACINE;

  useEffect(() => {
    function touche(event: KeyboardEvent) {
      const cible = event.target as HTMLElement;
      if (
        /^(INPUT|TEXTAREA|SELECT)$/.test(cible.tagName) ||
        cible.isContentEditable
      )
        return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const n = Number.parseInt(event.key, 10);
      if (avecVariantes && n >= 1 && n <= VARIANTES.length)
        changer({ variante: n as Variante });
      else if (avecVariantes && event.key === "ArrowRight")
        changer({ variante: ((etat.variante % 3) + 1) as Variante });
      else if (avecVariantes && event.key === "ArrowLeft")
        changer({ variante: (((etat.variante + 1) % 3) + 1) as Variante });
      else if (event.key === "m" || event.key === "M")
        changer({ vue: etat.vue === "web" ? "app" : "web" });
      else if (event.key === "h" || event.key === "H")
        setReplie((avant) => !avant);
      else if (event.key === "s" || event.key === "S")
        setScenario((avant) => !avant);
      else if (event.key === "d" || event.key === "D")
        setTheme(resolvedTheme === "dark" ? "light" : "dark");
    }
    document.addEventListener("keydown", touche);
    return () => document.removeEventListener("keydown", touche);
  }, [
    avecVariantes,
    changer,
    etat.variante,
    etat.vue,
    resolvedTheme,
    setReplie,
    setTheme,
  ]);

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
    // Panneau Scénario ouvert (440 px à droite, 8 px du bord) : la barre se décale pour rester à côté.
    <div
      className="proto-dock"
      style={
        scenario ? { transform: "translateX(calc(-50% - 224px))" } : undefined
      }
    >
      {avecVariantes && <Selecteur />}
      <nav className="proto-picker proto-outils" aria-label="Outils du proto">
        <SelecteurEspace />
        <span className="proto-picker-divider" aria-hidden="true" />
        <span
          role="group"
          aria-label="Plateforme (touche M)"
          className="proto-outils-groupe"
        >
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
        <button
          type="button"
          className="proto-picker-item"
          aria-haspopup="dialog"
          aria-expanded={scenario}
          data-active={scenario || undefined}
          title="Régler le cas affiché (touche S)"
          onClick={() => setScenario((avant) => !avant)}
        >
          Scénario
          <ChevronRight aria-hidden className="proto-outils-icone" />
        </button>
        <span className="proto-picker-divider" aria-hidden="true" />
        <MenuOutils onReinitialiser={reinitialiser} />
        <span className="proto-picker-divider" aria-hidden="true" />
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
      <PanneauScenario open={scenario} onOpenChange={setScenario} />
    </div>
  );
}

const RACCOURCIS = [
  { libelle: "Variante", touches: ["1", "2", "3"] },
  { libelle: "Variante voisine", touches: ["←", "→"] },
  { libelle: "Web ou App", touches: ["M"] },
  { libelle: "Scénario", touches: ["S"] },
  { libelle: "Thème", touches: ["D"] },
  { libelle: "Replier la barre", touches: ["H"] },
];

/** Menu « Outils », comme dans l'onboarding : actions rares, nommées, et la liste des raccourcis. */
function MenuOutils({ onReinitialiser }: { onReinitialiser: () => void }) {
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
    const items = [
      ...(menu.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? []),
    ];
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

  // Le thème n'est lu qu'à l'ouverture du menu : rien ne dépend de resolvedTheme au premier rendu (hydratation).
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
        <div
          ref={menu}
          role="menu"
          aria-label="Outils"
          className="proto-outils-menu"
          onKeyDown={clavier}
        >
          <button
            type="button"
            role="menuitem"
            className="proto-outils-menu-item"
            onClick={() => agir(onReinitialiser)}
          >
            <RotateCcw aria-hidden className="proto-outils-icone" />
            Recommencer la démo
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
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => nav.current?.setAttribute("data-ready", "")),
    );
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <nav ref={nav} className="proto-picker" aria-label="Variantes du prototype">
      <span
        ref={surbrillance}
        className="proto-picker-highlight"
        aria-hidden="true"
      />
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
  const setReplie = useCallback(
    (valeur: boolean | ((avant: boolean) => boolean)) => {
      const suivant =
        typeof valeur === "function" ? valeur(lireReplie()) : valeur;
      try {
        localStorage.setItem(CLE_DOCK, suivant ? "1" : "0");
      } catch {}
      window.dispatchEvent(new Event(EVENEMENT_DOCK));
    },
    [],
  );
  return [replie, setReplie] as const;
}
