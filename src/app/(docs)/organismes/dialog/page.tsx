import { Clock, Trash2 } from "lucide-react";
import { ComponentDoc } from "@/components/docs/doc-page";
import { overlayGuide } from "@/components/docs/overlay-guide";
import { Preview } from "@/components/docs/preview";
import { DialogPhoneDemo } from "./demo";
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
  ["Contenu riche à garder sur la page (ordinateur)", "size lg (paiement, détail) ou xl (comparatif, tableau)."],
  ["Sur mobile", "Rien à faire : sous 640 px, la même Dialog s'affiche en feuille du bas (web et app)."],
  [
    "Ne pas utiliser pour",
    "Un sous-parcours sur mobile → Modal Stack. Un contenu long sur ordinateur → Sheet latérale ou page dédiée. Un choix dans une liste → Dropdown Menu. Une info non bloquante → Alert.",
  ],
];


const A11Y = [
  ["Rôle", "role=\"dialog\" et aria-modal ; le titre est relié par aria-labelledby, la description par aria-describedby. DialogTitle est obligatoire."],
  ["Deux formes", "Carte et feuille du bas sont le même dialogue : rôle, titre, focus et fermeture ne changent pas avec la forme. Une fenêtre redimensionnée garde la Dialog ouverte."],
  ["Ordre des boutons", "Écrits une fois, « Annuler » d'abord. Sur mobile, ils sont remis dans l'autre ordre dans le code, pas seulement à l'écran : l'action principale en haut de la pile, « Annuler » en bas, et Tab suit l'ordre visible."],
  ["Focus", "À l'ouverture, sur la fenêtre elle-même : son titre est lu, et Entrée ne lance aucune action par mégarde ; Tab mène au premier élément. Piégé dans le dialogue, rendu au déclencheur à la fermeture."],
  ["Fermeture", "Échap, la croix (« Fermer ») et un clic sur le voile ferment. Le reste de la page est inerte tant que le dialogue est ouvert."],
  ["Mouvement", "Carte : fondu et léger zoom à l'ouverture (300 ms), sortie plus rapide (150 ms). Feuille : montée par le bas. Avec « Réduire les animations », fondu de 150 ms seul."],
];

const PROPS = [
  ["Dialog", "open · onOpenChange · defaultOpen (Radix Dialog) · presentation : auto (défaut : carte à partir de 640 px, feuille du bas en dessous) · dialog · sheet (impose une forme, par exemple dans un cadre de téléphone)"],
  ["DialogTrigger · DialogClose", "asChild sur un Button"],
  ["DialogContent", "size : md (défaut, 440 px) · lg (960 px) · xl (1200 px au plus) · showClose (défaut : true) · closeLabel (défaut : « Fermer ») · showOverlay (défaut : true) · container (feuille du bas : où la monter, défaut : body). size est sans effet en feuille du bas"],
  ["DialogTitle · DialogDescription", "Textes : heading-md, puis body-sm en muted-foreground. Sans description, passer aria-describedby={undefined} à DialogContent"],
  ["DialogBody", "Emplacement libre"],
  ["DialogFooter", "Boutons dans l'ordre du web, « Annuler » d'abord. Ordinateur : Action Bar web, alignée à droite. Mobile : Action Bar app, pleine largeur, ordre inversé (le principal en haut)"],
];

export default function DialogPage() {
  return (
    <ComponentDoc
      group="Organismes"
      title="Dialog"
      intro="Une décision courte qui bloque la page. Carte centrée sur ordinateur, feuille du bas sur mobile : on l'écrit une fois, elle change de forme seule sous 640 px."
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
      sizes={{
        description:
          "La taille suit le contenu, pas l'importance. md pour une décision ; lg et xl pour un contenu riche qu'on consulte sans quitter la page. Sous la largeur maximale, la carte garde 16 px de chaque côté (sous 640 px, elle devient une feuille du bas et la taille ne compte plus) ; plus haute que l'écran, elle défile, pied compris.",
        children: (
          <Preview
            code={`<DialogContent>…</DialogContent>            {/* md : 440 px */}
<DialogContent size="lg">…</DialogContent>  {/* 960 px */}
<DialogContent size="xl">…</DialogContent> {/* 1200 px au plus */}`}
          >
            {(
              [
                ["md", "md · 440 px", "Envoyer la facture F-2026-042 ?"],
                ["lg", "lg · 960 px", "Choisir votre moyen de paiement"],
                ["xl", "xl · 1200 px", "Comparer les formules"],
              ] as const
            ).map(([size, label, title]) => (
              <Dialog key={size}>
                <DialogTrigger asChild>
                  <Button variant="outline">{label}</Button>
                </DialogTrigger>
                <DialogContent size={size}>
                  <DialogTitle>{title}</DialogTitle>
                  <DialogDescription>
                    La carte prend la largeur de sa taille ; le contenu se range dedans.
                  </DialogDescription>
                  <DialogBody>
                    <div className="h-40 rounded-2xl border border-dashed border-border" />
                  </DialogBody>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="secondary">Fermer</Button>
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            ))}
          </Preview>
        ),
      }}
      extras={[
        {
          title: "Sur mobile",
          description:
            "Sous 640 px (web et app), la même Dialog monte par le bas : la feuille de Sheet, 8 px des bords, croix ronde, zone sûre sous les boutons. Le pied passe en Action Bar app : boutons pleine largeur, l'action principale en haut, « Annuler » en bas. Ici, presentation=\"sheet\" impose la forme dans l'écran du téléphone.",
          children: (
            <Preview
              code={`<Dialog presentation="sheet">  {/* auto par défaut : la forme suit la fenêtre */}
  <DialogTrigger asChild>…</DialogTrigger>
  <DialogContent container={screen}>
    <DialogTitle>Supprimer ce brouillon ?</DialogTitle>
    <DialogDescription>…</DialogDescription>
    <DialogFooter>
      <DialogClose asChild><Button variant="secondary">Annuler</Button></DialogClose>
      <DialogClose asChild><Button tone="destructive">Supprimer</Button></DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>`}
            >
              <DialogPhoneDemo />
            </Preview>
          ),
        },
        overlayGuide,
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
        {
          do: "size lg ou xl pour un contenu riche qu'on consulte sans quitter la page.",
          dont: "Une largeur posée à la main (className max-w-…) : prendre la taille la plus proche.",
        },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
