import { ArrowLeft, Ellipsis, Plus, Trash2 } from "lucide-react";
import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { IconButton } from "@/components/ui/icon-button";

const VARIANTS = ["primary", "secondary", "outline", "ghost"] as const;

const USAGE = [
  ["Utiliser pour", "Une action que tout le monde reconnaît à son icône : fermer, plus d'options, retour."],
  ["Ne pas utiliser pour", "Une action principale ou peu évidente → Button avec libellé."],
];

const A11Y = [
  ["Nom caché", "Pas de texte visible : on donne au bouton un nom qui dit ce qu'il fait (« Fermer », « Plus d'options »). Obligatoire dans le code, donc impossible à oublier."],
  ["Lecture", "Le lecteur d'écran (logiciel qui lit la page à voix haute) annonce ce nom : « Fermer, bouton »."],
  ["Survol", "Le même nom s'affiche en info-bulle quand la souris passe sur le bouton."],
  ["Clavier", "Atteint avec Tab : un halo gris apparaît autour, Entrée ou Espace le déclenche."],
  ["Taille", "Au doigt, 44 px minimum : sur mobile, prendre md (42) ou lg (52)."],
];

const PROPS = [
  ["aria-label", "Le nom caché (obligatoire)"],
  ["icon", "Une icône lucide-react"],
  ["variant", "primary · secondary · outline · ghost (défaut)"],
  ["tone", "neutral · destructive"],
  ["size", "xs (20) · sm (32) · md (42) · lg (52)"],
  ["loading", "Spinner à la place de l'icône, bouton inactif"],
];

export default function IconButtonPage() {
  return (
    <ComponentDoc
      group="Atomes"
      title="Icon Button"
      intro="Bouton rond qui ne porte qu'une icône (fermer, plus d'options, retour). Mêmes couleurs et mêmes états que Button."
      usage={USAGE}
      variants={{
        description: "Neutral, puis Destructive. Ghost par défaut.",
        children: (
          <Preview
            code={`<IconButton variant="primary" aria-label="Ajouter" icon={<Plus />} />
<IconButton aria-label="Fermer" icon={<X />} />
<IconButton tone="destructive" aria-label="Supprimer" icon={<Trash2 />} />`}
          >
            <div className="flex flex-col gap-4">
              {(["neutral", "destructive"] as const).map((tone) => (
                <div key={tone} className="flex flex-wrap items-center gap-3">
                  {VARIANTS.map((variant) => (
                    <IconButton
                      key={variant}
                      variant={variant}
                      tone={tone}
                      aria-label={`${variant} ${tone}`}
                      icon={tone === "destructive" ? <Trash2 /> : <Plus />}
                    />
                  ))}
                </div>
              ))}
            </div>
          </Preview>
        ),
      }}
      sizes={{
        description: "20 · 32 · 42 · 52 px, icône de 12 · 16 · 18 · 20.",
        children: (
          <Preview code={`<IconButton size="xs" aria-label="Fermer" icon={<X />} />`}>
            {(["xs", "sm", "md", "lg"] as const).map((size) => (
              <div key={size} className="flex flex-col items-center gap-2">
                <IconButton variant="outline" size={size} aria-label="Plus d'options" icon={<Ellipsis />} />
                <span className="text-body-xs text-muted-foreground">{size}</span>
              </div>
            ))}
          </Preview>
        ),
      }}
      states={{
        description: "Survol, appui (le bouton se réduit un peu sous le doigt), halo gris au clavier (touche Tab), désactivé, chargement.",
        children: (
          <Preview code={`<IconButton disabled aria-label="Retour" icon={<ArrowLeft />} />`}>
            <IconButton variant="secondary" aria-label="Retour" icon={<ArrowLeft />} />
            <IconButton variant="secondary" disabled aria-label="Retour" icon={<ArrowLeft />} />
            <IconButton variant="secondary" loading aria-label="Envoi en cours" icon={<ArrowLeft />} />
          </Preview>
        ),
      }}
      content="Le nom caché dit l'action, comme un libellé de bouton : « Fermer », « Supprimer la ligne », pas « Icône croix »."
      doDont={[
        { do: "Une croix pour fermer, trois points pour plus d'options.", dont: "Une icône inventée que personne ne reconnaît." },
        { do: "Un nom caché qui dit l'action.", dont: "Le nom de l'icône (« X », « trash »)." },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
