import { ComponentDoc } from "@/components/docs/doc-page";
import { overlayGuide } from "@/components/docs/overlay-guide";
import { Preview } from "@/components/docs/preview";
import { ResponsiveDialogDesktopDemo, ResponsiveDialogPhoneDemo } from "./demo";

const USAGE = [
  [
    "Décision qui bloque, sur web desktop et mobile",
    "Une confirmation écrite une fois : Dialog centré à partir de 768 px (md), Sheet par le bas en dessous.",
  ],
  [
    "Toujours sur desktop, ou toujours sur mobile",
    "Dialog ou Sheet directement : rien à choisir.",
  ],
  [
    "Ne pas utiliser pour",
    "Un contenu riche sur desktop (paiement, comparatif) → Dialog en size lg ou full. Un sous-parcours sur mobile → Modal Stack. Une info non bloquante → Alert.",
  ],
];

const A11Y = [
  [
    "Rôle",
    'role="dialog" et aria-modal dans les deux formes ; titre relié par aria-labelledby, description par aria-describedby. ResponsiveDialogTitle est obligatoire.',
  ],
  [
    "Focus",
    "À l'ouverture, sur la surcouche elle-même : son titre est lu, et Entrée ne lance aucune action par mégarde. Piégé dedans, rendu au déclencheur à la fermeture.",
  ],
  [
    "Ordre des boutons",
    "Sur mobile, les boutons sont remis dans l'autre ordre dans le code, pas seulement à l'écran : Tab parcourt la pile de haut en bas, l'action principale d'abord.",
  ],
  ["Fermeture", "Échap, la croix (« Fermer ») et un clic sur le voile ferment."],
  [
    "Mouvement",
    "Celui de la forme affichée : fondu et léger zoom (Dialog), montée par le bas (Sheet). Fondu court seul si « Réduire les animations » est activé.",
  ],
];

const PROPS = [
  [
    "ResponsiveDialog",
    "open · onOpenChange · defaultOpen (Radix Dialog) · mode : dialog · sheet (impose la forme ; par défaut, selon la fenêtre)",
  ],
  ["ResponsiveDialogTrigger · ResponsiveDialogClose", "asChild sur un Button"],
  [
    "ResponsiveDialogContent",
    "showClose (défaut : true) · closeLabel (défaut : « Fermer ») · showOverlay (défaut : true) · container (forme mobile : où monter la feuille, défaut : body)",
  ],
  [
    "ResponsiveDialogTitle · ResponsiveDialogDescription",
    "Textes : heading-md, puis body-sm en muted-foreground. Sans description, passer aria-describedby={undefined} au contenu",
  ],
  ["ResponsiveDialogBody", "Emplacement libre"],
  [
    "ResponsiveDialogFooter",
    "Boutons dans l'ordre du web, le principal en dernier. Desktop : Action Bar web à droite. Mobile : Action Bar app, ordre inversé, le principal en haut",
  ],
];

export default function ResponsiveDialogPage() {
  return (
    <ComponentDoc
      group="Organismes"
      title="Responsive Dialog"
      intro="Une décision qui bloque, écrite une fois : Dialog sur desktop, Sheet par le bas sur mobile. La forme se choisit seule au point de rupture md (768 px)."
      usage={USAGE}
      variants={{
        description:
          "Deux formes, un seul code. À gauche, la forme mobile imposée dans un écran de téléphone (390 px). À droite, la forme qui suit la fenêtre : Dialog ici, Sheet si la fenêtre fait moins de 768 px.",
        children: (
          <Preview
            code={`<ResponsiveDialog>
  <ResponsiveDialogTrigger asChild><Button variant="outline">Quitter</Button></ResponsiveDialogTrigger>
  <ResponsiveDialogContent>
    <DecorativeIcon icon={<LogOut />} />
    <ResponsiveDialogTitle>Quitter sans terminer ?</ResponsiveDialogTitle>
    <ResponsiveDialogDescription>Vos réponses sont gardées.</ResponsiveDialogDescription>
    <ResponsiveDialogFooter>
      <ResponsiveDialogClose asChild><Button variant="secondary">Continuer</Button></ResponsiveDialogClose>
      <ResponsiveDialogClose asChild><Button>Quitter</Button></ResponsiveDialogClose>
    </ResponsiveDialogFooter>
  </ResponsiveDialogContent>
</ResponsiveDialog>`}
          >
            <ResponsiveDialogPhoneDemo />
            <div className="flex flex-col items-center gap-2">
              <ResponsiveDialogDesktopDemo />
            </div>
          </Preview>
        ),
      }}
      extras={[overlayGuide]}
      states={{
        description:
          "La forme suit la largeur de la fenêtre. Ouverte pendant un redimensionnement, la surcouche reste ouverte et change de forme. Le pied s'écrit une fois, dans l'ordre du web ; sur mobile, il est remis dans l'ordre de l'app.",
        children: null,
      }}
      content={
        <>
          Titre : la question (« Quitter sans terminer ? »). Description : la conséquence, en une phrase. Boutons : le
          verbe de l&apos;action (« Quitter »), jamais « OK ».
        </>
      }
      doDont={[
        {
          do: "Écrire le pied une fois, l'action principale en dernier.",
          dont: "Inverser les boutons à la main pour le mobile : le composant le fait.",
        },
        {
          do: "Une question courte, deux boutons nommés par l'action.",
          dont: "Un formulaire long ou un sous-parcours : page dédiée ou Modal Stack.",
        },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
