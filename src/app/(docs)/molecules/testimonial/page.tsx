import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { Testimonial } from "@/components/ui/testimonial";

const USAGE = [
  ["Un moment de marque où l'on veut rassurer", "Écran d'offre (une tuile), illustration d'un écran de connexion."],
  ["Un témoignage à la fois", "Une seule citation par écran : plusieurs se lisent comme de la publicité."],
  ["Ne pas utiliser pour", "Une liste d'avis → Item ou Card."],
];

const A11Y = [
  ["Structure", "Une figure : la citation (blockquote) et son auteur (figcaption) restent liés pour les lecteurs d'écran (logiciels qui lisent la page à voix haute)."],
  ["Photo", "Décorative (alternative vide) : la citation porte le sens."],
  [
    "Contraste",
    "Texte blanc sur un dégradé qui va de 5 % de noir en haut à du noir plein en bas. Sur une photo claire, la citation (28 px, seuil de 3:1) ne reste lisible que dans la moitié basse du cadre : garder une citation courte, et choisir une photo plutôt sombre en haut.",
  ],
  ["Thème", "Mêmes couleurs en clair et en sombre : la photo ne change pas avec le thème."],
];

const PROPS = [
  ["quote", "La citation, sans guillemets (ajoutés par le composant)"],
  ["author", "Auteur et métier"],
  ["image", "URL de la photo de fond (facultative : sans photo, fond marine)"],
  ["imagePosition", "Point de la photo gardé visible au recadrage (object-position) : « center » par défaut, « 50% 20% » pour un visage en haut"],
  ["className", "Taille : proportions du Figma (368 × 427) par défaut. Pour changer : aspect-* ou aspect-auto min-h-*, jamais de hauteur fixe (h-*) qui couperait la citation"],
];

export default function TestimonialPage() {
  return (
    <ComponentDoc
      group="Molécules"
      title="Testimonial"
      intro="Un témoignage sur photo, pour rassurer : une citation de client en Playfair italique, son auteur, sur un dégradé qui garde le texte lisible."
      usage={USAGE}
      variants={{
        description:
          "Un seul composant ; il se redimensionne, la photo et le dégradé suivent. Sans photo, il garde son fond marine.",
        children: (
          <Preview
            code={`<Testimonial
  image="/photos/testimonial-ordinateur.jpg"
  quote="Je fais mes factures en deux minutes, entre deux clients."
  author="Hugo Petit, développeur"
/>`}
          >
            <div className="grid w-full items-end gap-6 sm:grid-cols-3">
              <Testimonial
                image="/photos/testimonial-ordinateur.jpg"
                quote="Je fais mes factures en deux minutes, entre deux clients."
                author="Hugo Petit, développeur"
              />
              <Testimonial
                className="sm:col-span-2 aspect-auto min-h-64"
                quote="Ma déclaration URSSAF se remplit toute seule. Je ne l'oublie plus."
                author="Karim Benali, plombier"
              />
            </div>
          </Preview>
        ),
      }}
      extras={[
        {
          title: "Dans un écran d'offre",
          description: "Une tuile à côté de l'offre, à la hauteur du contenu voisin.",
          children: (
            <Preview>
              <div className="w-full max-w-xs">
                <Testimonial
                  quote="Le compte pro m'a fait gagner une heure par semaine."
                  author="Léa Rousseau, coiffeuse à domicile"
                />
              </div>
            </Preview>
          ),
        },
      ]}
      states={{
        description: "Pas d'interaction : rien ne se clique. Seule la taille change, la photo se recadre pour remplir le cadre.",
        children: (
          <Preview>
            <div className="w-full max-w-60">
              <Testimonial
                image="/photos/testimonial-ordinateur.jpg"
                quote="Tout est au même endroit."
                author="Hugo Petit, développeur"
              />
            </div>
          </Preview>
        ),
      }}
      content={
        <>
          Citation courte et vraie, au présent, qui dit ce que le produit a changé pour la personne : deux lignes, trois
          au plus. Auteur avec son métier (« Camille Martin, graphiste »). Une vraie photo de la personne, pas une
          image de banque.
        </>
      }
      doDont={[
        {
          do: "Une citation courte et vraie, avec le métier de l'auteur.",
          dont: "Une citation longue et superlative (« le meilleur outil du marché ») : elle ne rassure plus.",
        },
        {
          do: "Le texte en bas, sur la partie la plus sombre du dégradé.",
          dont: "Retirer le dégradé sur une photo claire : le texte blanc devient illisible.",
        },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
