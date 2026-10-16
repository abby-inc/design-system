import { Send } from "lucide-react";
import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

const USAGE = [
  ["Action en cours dans un bouton", "Button loading : le Spinner remplace l'icône, le bouton garde sa taille."],
  ["Synchronisation en cours dans une ligne", "Spinner à la place de l'icône de la ligne (Item), texte en gris."],
  ["Ne pas utiliser pour", "Une progression qu'on peut mesurer → Progress. Un contenu qui arrive → Skeleton."],
];

const A11Y = [
  ["Annonce", "Le Spinner est annoncé « Chargement » aux lecteurs d'écran (logiciels qui lisent la page à voix haute) ; label change ce texte. Dans un bouton, il est décoratif : le bouton annonce déjà qu'il est occupé."],
  ["Mouvement", "Si la personne a choisi « Réduire les animations » sur son appareil, le Spinner ne tourne plus : il reste affiché, fixe."],
];

const PROPS = [
  ["size", "sm (12 px) · md (16 px, défaut) ; dans un bouton, il prend la taille des icônes du bouton"],
  ["type", "default · mirrored (tourne dans l'autre sens)"],
  ["label", "Texte lu par les lecteurs d'écran (défaut « Chargement ») · false : décoratif"],
  ["className", "Couleur : celle du texte du parent (text-muted-foreground, text-primary…)"],
];

export default function SpinnerPage() {
  return (
    <ComponentDoc
      group="Atomes"
      title="Spinner"
      intro="Indique qu'une action est en cours, sans durée connue. Prend la couleur du texte autour."
      usage={USAGE}
      variants={{
        description: "Deux sens de rotation : default et mirrored.",
        children: (
          <Preview code={`<Spinner size="md" />\n<Spinner size="md" type="mirrored" />`}>
            <Spinner size="md" />
            <Spinner size="md" type="mirrored" />
          </Preview>
        ),
      }}
      sizes={{
        description: "sm 12 px, md 16 px.",
        children: (
          <Preview code={`<Spinner size="sm" />\n<Spinner size="md" />`}>
            {(["sm", "md"] as const).map((size) => (
              <div key={size} className="flex flex-col items-center gap-2">
                <Spinner size={size} />
                <span className="text-body-xs text-muted-foreground">{size}</span>
              </div>
            ))}
          </Preview>
        ),
      }}
      extras={[
        {
          title: "En contexte",
          description: "Dans le bouton qui a lancé l'action, et dans une ligne avec un texte qui dit ce qui se passe.",
          children: (
            <Preview code={`<Button loading>Envoyer</Button>`}>
              <Button loading iconLeft={<Send />}>
                Envoyer
              </Button>
              <div className="flex items-center gap-2 text-body-sm text-muted-foreground">
                <Spinner size="md" label={false} />
                Synchronisation de vos comptes…
              </div>
            </Preview>
          ),
        },
      ]}
      states={{
        description: "Tourne tant que l'action dure ; disparaît au résultat (succès ou erreur).",
        children: (
          <Preview>
            <span className="text-primary">
              <Spinner size="md" />
            </span>
            <span className="text-muted-foreground">
              <Spinner size="md" />
            </span>
            <span className="text-destructive">
              <Spinner size="md" />
            </span>
          </Preview>
        ),
      }}
      content="Au-delà de 2 secondes d'attente, toujours un texte à côté qui dit ce qui se passe (« Envoi… »)."
      doDont={[
        { do: "Dans le bouton qui a lancé l'action : il garde sa taille.", dont: "Un Spinner seul au milieu de l'écran pour un contenu qui arrive : préférer Skeleton." },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
