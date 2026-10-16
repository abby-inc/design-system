import { CalendarClock, Trash2 } from "lucide-react";
import { ComponentDoc } from "@/components/docs/doc-page";
import { overlayGuide } from "@/components/docs/overlay-guide";
import { Preview } from "@/components/docs/preview";
import { Button } from "@/components/ui/button";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup } from "@/components/ui/radio";
import { RadioOption } from "@/components/ui/radio-option";
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const USAGE = [
  ["Confirmation, alerte (mobile)", "side bottom : feuille flottante, pied en Action Bar app. C'est le Dialog du mobile."],
  ["Détail ou réglage à côté de la page (desktop)", "side right : panneau flottant à droite, 440 px, 8 px des bords, boutons en pied."],
  ["Liste de choix courte (mobile)", "SheetBody avec 7 options ou moins, sans recherche ni défilement."],
  [
    "Ne pas utiliser pour",
    "Sur mobile, une liste longue, une recherche ou un sous-parcours → Modal Stack. Sur desktop, une liste sous un champ → Dropdown Menu ; une décision bloquante → Dialog.",
  ],
];

const A11Y = [
  ["Rôle", "role=\"dialog\" et aria-modal ; titre relié par aria-labelledby, description par aria-describedby. SheetTitle est obligatoire."],
  ["Focus", "À l'ouverture, sur la feuille elle-même : son titre est lu, et Entrée ne lance aucune action par mégarde ; Tab mène au premier élément. Piégé dans la feuille, rendu au déclencheur à la fermeture."],
  ["Fermeture", "Échap, la croix (« Fermer ») et un clic sur le voile ferment."],
  ["Zone sûre", "En bas, la feuille réserve la barre d'accueil du téléphone (env(safe-area-inset-bottom)) ; en haut, elle ne passe jamais sous l'encoche."],
  ["Doigt", "Sur mobile, croix ronde de 32 px dessinée, zone de clic portée à 44 × 44 ; boutons du pied pleine largeur."],
  ["Mouvement", "Monte par le bas (ou glisse depuis la droite) en 300 ms, repart en 200 ms. Coupé si « Réduire les animations » est activé."],
];

const PROPS = [
  ["Sheet", "open · onOpenChange · defaultOpen (Radix Dialog)"],
  ["SheetTrigger · SheetClose", "asChild sur un Button"],
  ["SheetContent", "side : bottom (défaut, mobile) · right (desktop) · showClose (défaut : true) · closeLabel (défaut : « Fermer ») · showOverlay (défaut : true)"],
  ["SheetTitle · SheetDescription", "Textes : heading-md, puis body-sm en muted-foreground. Sans description, passer aria-describedby={undefined} à SheetContent"],
  ["SheetBody", "Emplacement libre"],
  ["SheetFooter", "Action Bar app en bas (side bottom), Action Bar web à droite (side right), collée en bas"],
];

export default function SheetPage() {
  return (
    <ComponentDoc
      group="Organismes"
      title="Sheet"
      intro="Un panneau complémentaire, latéral sur desktop, par le bas sur mobile : un contenu court lié à la page, sans la quitter."
      usage={USAGE}
      variants={{
        description: "Mobile (side bottom) et desktop (side right). Ouvrez chaque exemple ; réduisez la fenêtre à 390 px pour voir la feuille mobile.",
        children: (
          <Preview
            code={`<Sheet>
  <SheetTrigger asChild><Button variant="outline">Supprimer</Button></SheetTrigger>
  <SheetContent>
    <DecorativeIcon tone="destructive" icon={<Trash2 />} />
    <SheetTitle>Supprimer ce client ?</SheetTitle>
    <SheetDescription>Ses factures restent dans votre historique.</SheetDescription>
    <SheetFooter>
      <Button tone="destructive">Supprimer</Button>
      <SheetClose asChild><Button variant="ghost">Annuler</Button></SheetClose>
    </SheetFooter>
  </SheetContent>
</Sheet>

<SheetContent side="right">…</SheetContent>`}
          >
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline">Mobile · confirmation</Button>
              </SheetTrigger>
              <SheetContent>
                <DecorativeIcon tone="destructive" icon={<Trash2 />} />
                <SheetTitle>Supprimer ce client ?</SheetTitle>
                <SheetDescription>Ses factures restent dans votre historique. Vous pourrez le recréer à tout moment.</SheetDescription>
                <SheetFooter>
                  <SheetClose asChild>
                    <Button tone="destructive">Supprimer</Button>
                  </SheetClose>
                  <SheetClose asChild>
                    <Button variant="ghost">Annuler</Button>
                  </SheetClose>
                </SheetFooter>
              </SheetContent>
            </Sheet>

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline">Mobile · liste de choix</Button>
              </SheetTrigger>
              <SheetContent>
                <SheetTitle>Délai de paiement</SheetTitle>
                <SheetDescription>Affiché sur vos prochaines factures.</SheetDescription>
                <SheetBody>
                  <RadioGroup name="sheet-delai" legend="Délai de paiement" hideLegend defaultValue="30">
                    <RadioOption value="0" layout="block">
                      À réception
                    </RadioOption>
                    <RadioOption value="15" layout="block">
                      15 jours
                    </RadioOption>
                    <RadioOption value="30" layout="block">
                      30 jours
                    </RadioOption>
                    <RadioOption value="45" layout="block">
                      45 jours fin de mois
                    </RadioOption>
                  </RadioGroup>
                </SheetBody>
                <SheetFooter>
                  <SheetClose asChild>
                    <Button>Enregistrer</Button>
                  </SheetClose>
                </SheetFooter>
              </SheetContent>
            </Sheet>

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline">Desktop · panneau latéral</Button>
              </SheetTrigger>
              <SheetContent side="right">
                <DecorativeIcon icon={<CalendarClock />} />
                <SheetTitle>Programmer une relance</SheetTitle>
                <SheetDescription>
                  Nous enverrons un rappel à votre client si la facture n&apos;est pas payée à cette date.
                </SheetDescription>
                <SheetBody>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="sheet-relance">Date de relance</Label>
                    <Input id="sheet-relance" type="date" />
                  </div>
                </SheetBody>
                <SheetFooter>
                  <SheetClose asChild>
                    <Button variant="secondary">Annuler</Button>
                  </SheetClose>
                  <SheetClose asChild>
                    <Button>Programmer</Button>
                  </SheetClose>
                </SheetFooter>
              </SheetContent>
            </Sheet>
          </Preview>
        ),
      }}
      extras={[overlayGuide]}
      states={{
        description:
          "Mobile : feuille flottante à 8 px des bords, coins arrondis, monte par le bas ; zone sûre en bas. Desktop : glisse depuis la droite, pleine hauteur. Si le contenu dépasse, il défile et le pied reste collé en bas.",
        children: null,
      }}
      content={<>Titre court ; une seule action principale, dans le pied.</>}
      doDont={[
        {
          do: "Une confirmation ou une liste courte.",
          dont: "Une longue liste qui défile dans une Sheet : utiliser Modal Stack.",
        },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
