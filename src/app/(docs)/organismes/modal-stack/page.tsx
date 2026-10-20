import { ComponentDoc } from "@/components/docs/doc-page";
import { overlayGuide } from "@/components/docs/overlay-guide";
import { Preview } from "@/components/docs/preview";
import { ModalStackPhoneDemo } from "./phone-demo";

const USAGE = [
  ["Longue liste avec recherche (mobile)", "ModalStackBody : un champ de recherche, puis la liste (adresse, greffe, ville)."],
  ["Formulaire complet ou sous-parcours (mobile)", "ModalStackBody avec les champs, ModalStackFooter avec l'action."],
  [
    "Ne pas utiliser pour",
    "Une confirmation, une alerte ou une liste courte → Sheet. Sur desktop → Dropdown Menu (liste), Sheet latérale (contenu) ou page dédiée (sous-parcours).",
  ],
];

const A11Y = [
  ["Rôle", "role=\"dialog\" et aria-modal ; le titre de l'en-tête est annoncé à l'ouverture (aria-labelledby)."],
  ["Fermer", "La croix (« Fermer ») reste visible en haut à gauche pendant le défilement ; Échap ferme la modale la plus haute."],
  ["Focus", "À l'ouverture, sur la modale elle-même (son titre est lu) ; Tab mène à la croix. Piégé dans la modale ; rendu à l'élément d'origine à la fermeture. Avec deux modales empilées, la fermeture de la seconde rend le focus dans la première."],
  ["Zone sûre", "La modale s'arrête 12 px sous l'encoche ; le pied (ou le contenu sans pied) réserve la barre d'accueil."],
  ["Mouvement", "Monte par le bas en 300 ms, redescend en 200 ms. Avec « Réduire les animations », fondu de 150 ms sans glisser."],
];

const PROPS = [
  ["ModalStack", "open · onOpenChange · defaultOpen (Radix Dialog)"],
  ["ModalStackTrigger · ModalStackClose", "asChild sur un Button"],
  ["ModalStackContent", "title (obligatoire) · closeLabel (défaut : « Fermer ») · showOverlay (défaut : true) · container (où monter la modale, défaut : body)"],
  ["ModalStackDescription", "Phrase facultative ; sans elle, passer aria-describedby={undefined} à ModalStackContent"],
  ["ModalStackBody", "Emplacement du contenu, qui défile"],
  ["ModalStackFooter", "Action Bar app (facultative)"],
];

export default function ModalStackPage() {
  return (
    <ComponentDoc
      group="Organismes"
      title="Modal Stack"
      intro="Une modale presque plein écran du mobile, empilable : quand le contenu ne tient pas dans une Sheet."
      usage={USAGE}
      variants={{
        description: "Avec ou sans barre d'actions. Ouvrez chaque exemple : la modale s'ouvre dans l'écran de téléphone (390 px), comme sur mobile.",
        children: (
          <Preview
            code={`<ModalStack>
  <ModalStackTrigger asChild><Button variant="outline">Choisir le greffe</Button></ModalStackTrigger>
  <ModalStackContent title="Choisir votre greffe" aria-describedby={undefined}>
    <ModalStackBody>
      <Input iconLeft={<Search />} placeholder="Rechercher une ville" aria-label="Rechercher un greffe" />
      <RadioGroup name="greffe" legend="Greffe" hideLegend>…</RadioGroup>
    </ModalStackBody>
  </ModalStackContent>
</ModalStack>`}
          >
            <ModalStackPhoneDemo />
          </Preview>
        ),
      }}
      extras={[overlayGuide]}
      states={{
        description:
          "Monte par le bas et couvre presque tout l'écran ; on peut en empiler une seconde par-dessus (exemple « Avec actions », bouton « Choisir le greffe »). Le contenu défile sous l'en-tête, le pied reste en bas.",
        children: null,
      }}
      content={<>Titre de la tâche (« Choisir votre greffe »), court, centré dans l&apos;en-tête.</>}
      doDont={[
        {
          do: "Une liste longue avec recherche, presque plein écran.",
          dont: "Une simple confirmation en Modal Stack : une Sheet suffit.",
        },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
