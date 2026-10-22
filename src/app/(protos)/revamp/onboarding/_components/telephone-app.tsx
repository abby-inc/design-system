"use client";

import { useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Flag } from "@/components/ui/flag";
import { Input } from "@/components/ui/input";
import { PHONE_COUNTRIES } from "@/components/ui/input-phone";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item";
import { ModalStack, ModalStackBody, ModalStackClose, ModalStackContent } from "@/components/ui/modal-stack";

// Numéro de téléphone de l'app native : l'indicatif s'ouvre en Modal Stack (liste plein écran sous le pouce), au lieu
// du menu déroulant d'Input Phone, pensé pour le web. Composé avec les composants du DS ; à reporter dans
// Input Phone comme variante app (audit DS).

const groupes = (chiffres: string) => chiffres.replace(/(\d{2})(?=\d)/g, "$1 ");

/**
 * Numéro national à partir d'une saisie ou d'un collage : un indicatif collé (« +33 », « 0033 ») est retiré, et le 0
 * de tête est remis s'il manque (« 6 12 34 56 78 » devient « 06 12 34 56 78 »), pour les pays qui en ont un.
 */
export function numeroNational(saisie: string, pays: { dial: string; max: number; trunk?: boolean }) {
  let chiffres = saisie.replace(/\D/g, "");
  const international = saisie.trim().startsWith("+") || chiffres.startsWith("00");
  if (chiffres.startsWith("00")) chiffres = chiffres.slice(2);
  if (international && chiffres.startsWith(pays.dial)) chiffres = chiffres.slice(pays.dial.length);
  if (pays.trunk && chiffres.length === pays.max - 1 && !chiffres.startsWith("0")) chiffres = `0${chiffres}`;
  return chiffres.slice(0, pays.max);
}

type TelephoneAppProps = {
  id?: string;
  pays: string;
  numero: string;
  invalid?: boolean;
  onPays: (code: string) => void;
  onNumero: (chiffres: string) => void;
  /** Le champ du numéro perd le focus : c'est là que se vérifie un numéro incomplet. */
  onBlur?: () => void;
  "aria-describedby"?: string;
};

export function TelephoneApp({ id, pays, numero, invalid, onPays, onNumero, onBlur, ...props }: TelephoneAppProps) {
  const [ouvert, setOuvert] = useState(false);
  const pays_ = PHONE_COUNTRIES.find((p) => p.code === pays) ?? PHONE_COUNTRIES[0];

  return (
    <div className="flex gap-2">
      <Button
        variant="outline"
        className="shrink-0 gap-2"
        aria-label={`Indicatif pays : ${pays_.name}, +${pays_.dial}`}
        iconRight={<ChevronDown />}
        onClick={() => setOuvert(true)}
      >
        <Flag name={pays_.flag} size={16} alt="" />+{pays_.dial}
      </Button>
      <Input
        id={id}
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        placeholder="06 01 02 03 04"
        invalid={invalid}
        aria-describedby={props["aria-describedby"]}
        wrapperClassName="flex-1"
        value={groupes(numero)}
        onChange={(event) => {
          // Collage : indicatif retiré et 0 de tête remis. Frappe : chiffres seuls (le 0 manquant est remis au blur).
          const colle = (event.nativeEvent as InputEvent).inputType === "insertFromPaste";
          onNumero(colle ? numeroNational(event.target.value, pays_) : event.target.value.replace(/\D/g, "").slice(0, pays_.max));
        }}
        onBlur={onBlur}
      />

      <ModalStack open={ouvert} onOpenChange={setOuvert}>
        <ModalStackContent title="Indicatif pays">
          <ModalStackBody>
            <ItemGroup asChild>
              <ul>
                {PHONE_COUNTRIES.map((p) => (
                  <li key={p.code}>
                    <ModalStackClose asChild>
                      <Item asChild variant={p.code === pays ? "outline" : "default"}>
                        <button type="button" aria-current={p.code === pays || undefined} onClick={() => onPays(p.code)}>
                          <ItemMedia>
                            <Flag name={p.flag} size={20} alt="" />
                          </ItemMedia>
                          <ItemContent>
                            <ItemTitle>{p.name}</ItemTitle>
                            <ItemDescription>+{p.dial}</ItemDescription>
                          </ItemContent>
                          {p.code === pays && (
                            <ItemActions>
                              <Check aria-hidden className="text-primary" />
                            </ItemActions>
                          )}
                        </button>
                      </Item>
                    </ModalStackClose>
                  </li>
                ))}
              </ul>
            </ItemGroup>
          </ModalStackBody>
        </ModalStackContent>
      </ModalStack>
    </div>
  );
}
