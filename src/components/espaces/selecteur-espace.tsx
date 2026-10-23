"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent as ToucheReact } from "react";
import { Check, ChevronDown } from "lucide-react";
import { ESPACES, espaceDe } from "./espaces";
import "./selecteur-espace.css";

// Sélecteur d'espace en tête de la pilule d'outils d'un proto. Il reprend les classes du picker de proto
// (proto-picker-item, proto-outils-menu…), que chaque proto charge avec son picker.css.

/** Nom de l'espace courant ; ouvre au-dessus de la pilule la liste des trois espaces, avec ce qu'ils contiennent. */
export function SelecteurEspace() {
  const actif = espaceDe(usePathname());
  const courant = ESPACES.find((espace) => espace.id === actif)!;
  const [ouvert, setOuvert] = useState(false);
  const racine = useRef<HTMLSpanElement>(null);
  const bouton = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ouvert) return;
    menu.current?.querySelector<HTMLElement>("[role=menuitem]:not([aria-disabled])")?.focus();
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

  // Flèches haut et bas d'un espace à l'autre, Échap pour fermer (motif menu de l'ARIA APG).
  function clavier(event: ToucheReact<HTMLDivElement>) {
    const items = [...(menu.current?.querySelectorAll<HTMLElement>("[role=menuitem]:not([aria-disabled])") ?? [])];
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

  return (
    <span ref={racine} className="proto-outils-menu-racine">
      <button
        ref={bouton}
        type="button"
        className="proto-picker-item"
        aria-haspopup="menu"
        aria-expanded={ouvert}
        aria-label={`Espace : ${courant.libelle}. Changer d’espace`}
        data-active
        onClick={() => setOuvert((avant) => !avant)}
      >
        {courant.libelle}
        <ChevronDown aria-hidden className="proto-outils-icone" />
      </button>
      {ouvert && (
        <div ref={menu} role="menu" aria-label="Espaces" className="proto-outils-menu espace-menu" onKeyDown={clavier}>
          {ESPACES.map((espace) => {
            const contenu = (
              <>
                <span className="espace-menu-ligne">
                  {espace.libelle}
                  {espace.id === actif && <Check aria-hidden className="proto-outils-icone" />}
                  {!espace.disponible && <span className="espace-menu-bientot">Bientôt</span>}
                </span>
                <span className="espace-menu-aide">{espace.aide}</span>
              </>
            );
            return espace.disponible ? (
              <Link
                key={espace.id}
                href={espace.href}
                role="menuitem"
                aria-current={espace.id === actif ? "page" : undefined}
                className="proto-outils-menu-item espace-menu-item"
                data-active={espace.id === actif || undefined}
                onClick={() => fermer(false)}
              >
                {contenu}
              </Link>
            ) : (
              <span key={espace.id} role="menuitem" aria-disabled="true" className="proto-outils-menu-item espace-menu-item">
                {contenu}
              </span>
            );
          })}
        </div>
      )}
    </span>
  );
}
