import { Clock, Trash2 } from "lucide-react";
import { ComponentDoc } from "@/components/docs/doc-page";
import { DocTable } from "@/components/docs/doc-table";
import { Preview } from "@/components/docs/preview";
import { Button } from "@/components/ui/button";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const USAGE = [
  ["Confirmer une action", "Titre + description + pied (Annuler / Confirmer)."],
  ["Action destructive", "Decorative Icon destructive + bouton Primary destructive."],
  ["Petit formulaire", "DialogBody avec un ou deux champs."],
  [
    "Ne pas utiliser pour",
    "Mobile → Sheet. Un contenu long sur desktop → Sheet latérale ou page dédiée. Un choix dans une liste → Dropdown Menu. Une info non bloquante → Alert.",
  ],
];

// Tableau « Quelle superposition ? » du Figma, partagé avec Sheet et Modal Stack.
const WHICH = [
  ["Choisir dans une liste", "Dropdown Menu", "Sheet (7 options ou moins) ou Modal Stack (plus, ou recherche)"],
  ["Menu d'actions", "Dropdown Menu", "Sheet"],
  ["Décision qui bloque", "Dialog", "Sheet"],
  ["Contenu court lié à la page", "Sheet latérale", "Sheet"],
  ["Contenu long, sous-parcours", "Sheet latérale ou page dédiée", "Modal Stack"],
  ["Info non bloquante", "Alert", "Alert"],
];

const A11Y = [
  ["Rôle", "role=\"dialog\" et aria-modal ; le titre est relié par aria-labelledby, la description par aria-describedby. DialogTitle est obligatoire."],
  ["Focus", "À l'ouverture, sur la fenêtre elle-même : son titre est lu, et Entrée ne lance aucune action par mégarde ; Tab mène au premier élément. Piégé dans le dialogue, rendu au déclencheur à la fermeture."],
  ["Fermeture", "Échap, la croix (« Fermer ») et un clic sur le voile ferment. Le reste de la page est inerte tant que le dialogue est ouvert."],
  ["Mouvement", "Fondu et léger zoom à l'ouverture (300 ms), sortie plus rapide (150 ms). Coupés si « Réduire les animations » est activé."],
];

const PROPS = [
  ["Dialog", "open · onOpenChange · defaultOpen (Radix Dialog)"],
  ["DialogTrigger · DialogClose", "asChild sur un Button"],
  ["DialogContent", "showClose (défaut : true) · closeLabel (défaut : « Fermer ») · showOverlay (défaut : true)"],
  ["DialogTitle · DialogDescription", "Textes : heading-md, puis body-sm en muted-foreground. Sans description, passer aria-describedby={undefined} à DialogContent"],
  ["DialogBody", "Emplacement libre"],
  ["DialogFooter", "Action Bar web : boutons alignés à droite, le principal en dernier"],
];

export default function DialogPage() {
  return (
    <ComponentDoc
      group="Organismes"
      title="Dialog"
      intro="Un dialogue modal sur desktop : une décision courte qui bloque la page."
      usage={USAGE}
      variants={{
        description: "Un composant ; les parties présentes choisissent la variante. Ouvrez chaque exemple.",
        children: (
          <Preview
            code={`<Dialog>
  <DialogTrigger asChild>
    <Button variant="outline">Confirmation simple</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogTitle>Envoyer la facture F-2026-042 ?</DialogTitle>
    <DialogDescription>Votre client la recevra par e-mail, avec le lien de paiement.</DialogDescription>
    <DialogFooter>
      <DialogClose asChild><Button variant="secondary">Annuler</Button></DialogClose>
      <DialogClose asChild><Button>Envoyer</Button></DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>`}
          >
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline">Confirmation simple</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogTitle>Envoyer la facture F-2026-042 ?</DialogTitle>
                <DialogDescription>Votre client la recevra par e-mail, avec le lien de paiement.</DialogDescription>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="secondary">Annuler</Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button>Envoyer</Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline">Complet, avec formulaire</Button>
              </DialogTrigger>
              <DialogContent>
                <DecorativeIcon icon={<Clock />} />
                <DialogTitle>Programmer une relance</DialogTitle>
                <DialogDescription>
                  Nous enverrons un rappel à votre client si la facture n&apos;est pas payée à cette date.
                </DialogDescription>
                <DialogBody>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="dialog-relance">Date de relance</Label>
                    <Input id="dialog-relance" type="date" />
                  </div>
                </DialogBody>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="secondary">Annuler</Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button>Programmer</Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" tone="destructive">
                  Action destructive
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DecorativeIcon tone="destructive" icon={<Trash2 />} />
                <DialogTitle>Supprimer ce brouillon ?</DialogTitle>
                <DialogDescription>Le brouillon sera supprimé définitivement. Vous ne pourrez pas le récupérer.</DialogDescription>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="secondary">Annuler</Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button tone="destructive">Supprimer</Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </Preview>
        ),
      }}
      extras={[
        {
          title: "Quelle superposition ?",
          description: "Selon l'écran et le besoin : Dialog sur desktop, Sheet ou Modal Stack sur mobile.",
          children: <DocTable head={["Besoin", "Desktop", "Mobile (web et app)"]} rows={WHICH} />,
        },
      ]}
      states={{
        description:
          "S'ouvre au-dessus de la page ; la page derrière ne réagit plus. Un seul dialogue à la fois : pour enchaîner des écrans, passer sur une Modal Stack. Plus haut que l'écran, la carte défile.",
        children: null,
      }}
      content={
        <>
          Titre : la question (« Supprimer cette facture ? »). Bouton : le verbe de l&apos;action (« Supprimer »), jamais
          « OK ».
        </>
      }
      doDont={[
        {
          do: "Une question courte, deux boutons nommés par l'action.",
          dont: "Un long formulaire dans un Dialog : passer sur une page ou une Modal Stack.",
        },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
