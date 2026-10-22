"use client";

import { createContext, use, useState, type ReactNode } from "react";
import { Hint } from "@/components/ui/hint";

type FieldNotice = { notice: ReactNode; setNotice: (notice: ReactNode) => void };

const FieldNoticeContext = createContext<FieldNotice | null>(null);

/**
 * Message passager qu'un contrôle pose sous son Field, à la place de l'aide : « Numéro trop long : 10 chiffres au
 * maximum » (Input Phone). Le contrôle l'annonce lui-même et le retire à la saisie suivante. Une erreur reste prioritaire.
 */
export function FieldNoticeProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<ReactNode>(null);
  return <FieldNoticeContext value={{ notice, setNotice }}>{children}</FieldNoticeContext>;
}

/** Pose ou retire le message passager du Field ; null hors d'un Field (le contrôle affiche alors le sien). */
export function useFieldNotice() {
  return use(FieldNoticeContext)?.setNotice ?? null;
}

/** Message sous le contrôle : en erreur, le message d'erreur seul ; sinon le message passager, puis l'aide. */
export function FieldMessage({
  id,
  message,
  error,
  invalid,
  className,
}: {
  id: string;
  message: ReactNode;
  /** message est un message d'erreur (rouge). */
  error: boolean;
  /** Champ en erreur, avec ou sans message : pas de message passager gris sous un champ rouge. */
  invalid: boolean;
  className?: string;
}) {
  const notice = use(FieldNoticeContext)?.notice;
  const shown = invalid ? message : (notice ?? message);
  if (!shown) return null;
  // Le message passager est annoncé par son contrôle : pas une seconde fois ici.
  const quiet = !invalid && notice ? { "aria-live": "off" as const } : {};
  return (
    <Hint id={id} invalid={error} className={className} {...quiet}>
      {shown}
    </Hint>
  );
}
