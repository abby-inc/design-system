import { CirclePlus, CircleHelp, Gift } from "lucide-react";
import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { Accordion } from "@/components/ui/accordion";

const USAGE = [
  ["Utiliser pour", "Masquer un détail que tout le monde n'a pas besoin de lire : FAQ, précisions, contenu d'une offre."],
  ["Point mis en avant", "Tone highlight : aide, offre."],
  ["Ne pas utiliser pour", "Un choix → Item + Radio. Un message à faire passer → Alert. Une information indispensable : elle doit rester visible."],
];

const A11Y = [
  ["Lecture", "L'en-tête est un bouton placé dans un titre (h3 par défaut), ce qui permet de parcourir une FAQ titre par titre : les lecteurs d'écran (logiciels qui lisent la page à voix haute) annoncent s'il est ouvert ou fermé, et le contenu est relié à lui."],
  ["Clavier", "Tab va sur l'en-tête ; Entrée ou Espace ouvre et ferme. Fermé, le contenu est sauté par Tab."],
  ["Focus", "Halo gris autour de l'en-tête, au clavier."],
  ["Zone de clic", "36 px de haut autour de l'en-tête de 20 px, sans rien changer à l'écran. Garder 16 px au moins entre deux Accordion."],
  ["Mouvement", "L'ouverture glisse et fond en 200 ms ; avec « Réduire les animations » sur l'appareil, le contenu apparaît en fondu, sans glisser."],
];

const PROPS = [
  ["label", "Texte de l'en-tête"],
  ["icon", "Icône lucide-react avant le libellé (facultative)"],
  ["tone", "neutral (défaut) · highlight (libellé et contenu roses)"],
  ["headingLevel", "2 · 3 (défaut) · 4 : niveau du titre qui entoure l'en-tête, selon la page"],
  ["defaultOpen", "Ouvert au départ (défaut : fermé)"],
  ["open · onOpenChange", "Ouverture pilotée par la page"],
  ["children", "Contenu montré à l'ouverture"],
];

const START = (
  <>
    <span>Dossier juridique complet</span>
    <span>Immatriculation auprès du greffe</span>
    <span>Garantie anti-rejet</span>
  </>
);

export default function AccordionPage() {
  return (
    <ComponentDoc
      group="Molécules"
      title="Accordion"
      intro="Un libellé qui ouvre un contenu secondaire. Un clic ouvre ou ferme, le chevron tourne."
      usage={USAGE}
      variants={{
        description: "Neutral ou highlight, avec ou sans icône, fermé ou ouvert.",
        children: (
          <Preview
            code={`<Accordion label="Tout de Start" icon={<CirclePlus />}>
  <span>Dossier juridique complet</span>
  …
</Accordion>
<Accordion tone="highlight" label="Tout de Start" icon={<CirclePlus />} defaultOpen>…</Accordion>`}
          >
            <div className="grid w-full max-w-2xl gap-8 sm:grid-cols-2">
              <Accordion label="Tout de Start" icon={<CirclePlus />}>
                {START}
              </Accordion>
              <Accordion label="Tout de Start" icon={<CirclePlus />} defaultOpen>
                {START}
              </Accordion>
              <Accordion tone="highlight" label="Tout de Start" icon={<CirclePlus />}>
                {START}
              </Accordion>
              <Accordion tone="highlight" label="Tout de Start" icon={<CirclePlus />} defaultOpen>
                {START}
              </Accordion>
            </div>
          </Preview>
        ),
      }}
      extras={[
        {
          title: "En contexte",
          description: "Une FAQ : plusieurs Accordion à la suite, 16 px entre eux, chacun s'ouvre seul.",
          children: (
            <Preview>
              <div className="flex w-full max-w-md flex-col gap-4">
                <Accordion label="Comment est calculé le prix ?" icon={<CircleHelp />}>
                  Le prix dépend de votre statut et des options choisies. Il est affiché TTC avant le paiement.
                </Accordion>
                <Accordion label="Puis-je changer d'offre plus tard ?" icon={<CircleHelp />}>
                  Oui, à tout moment depuis votre espace. Le changement prend effet le mois suivant.
                </Accordion>
                <Accordion tone="highlight" label="Ce qui est offert ce mois-ci" icon={<Gift />}>
                  Trois mois de facturation offerts pour toute création de société.
                </Accordion>
              </div>
            </Preview>
          ),
        },
      ]}
      states={{
        description: "Fermé par défaut. Un clic sur l'en-tête ouvre ou ferme ; le chevron tourne vers le bas. Plusieurs Accordion peuvent être ouverts en même temps.",
        children: (
          <Preview>
            <div className="w-full max-w-sm">
              <Accordion label="Sans icône">{"Le contenu s'aligne alors sur le libellé."}</Accordion>
            </div>
          </Preview>
        ),
      }}
      content="Libellé en question ou en sujet (« Comment est calculé le prix ? »)."
      doDont={[
        { do: "Un détail facultatif, replié par défaut.", dont: "Une information indispensable cachée dans un Accordion : elle doit rester visible." },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
