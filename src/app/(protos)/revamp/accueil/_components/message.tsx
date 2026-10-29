"use client";

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/button";

// Message de retour après une action (retour du 29/10 : « une tâche faite ne dit rien »). Une pilule marine en bas de
// l'écran, 5 s : ce qui vient d'être fait, et « Annuler » quand l'action reste interne à Abby. Le DS n'a pas de toast :
// composant local, noté dans audit-ds.md (point 18).

type Message = { id: number; texte: string; onAnnuler?: () => void };

const MessageContexte = createContext<(m: Omit<Message, "id">) => void>(
  () => {},
);

export function useMessage() {
  return use(MessageContexte);
}

export function MessageProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<Message | null>(null);
  const afficher = useCallback(
    (m: Omit<Message, "id">) => setMessage({ ...m, id: Date.now() }),
    [],
  );
  useEffect(() => {
    if (!message) return;
    const minuteur = setTimeout(() => setMessage(null), 5000);
    return () => clearTimeout(minuteur);
  }, [message]);
  return (
    <MessageContexte value={afficher}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-20 z-modal flex justify-center px-4"
      >
        {message && (
          <div
            key={message.id}
            className="pointer-events-auto flex animate-dialog-in items-center gap-3 rounded-full bg-primary py-2 pr-2 pl-5 text-label-md text-primary-foreground shadow-lg"
          >
            {message.texte}
            {message.onAnnuler ? (
              <Button
                size="sm"
                variant="secondary"
                className="rounded-full"
                onClick={() => {
                  message.onAnnuler?.();
                  setMessage(null);
                }}
              >
                Annuler
              </Button>
            ) : (
              <span className="pr-3" />
            )}
          </div>
        )}
      </div>
    </MessageContexte>
  );
}
