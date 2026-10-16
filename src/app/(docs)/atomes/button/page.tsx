import Link from "next/link";
import { ArrowRight, Download, Plus, Trash2 } from "lucide-react";
import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { Button } from "@/components/ui/button";

const USAGE = [
  ["Utiliser pour", "L'utilisateur lance une action : enregistrer, envoyer, payer, continuer."],
  ["Hiérarchie", "Primary (une seule par écran) > Secondary (alternative directe) > Outline (action annexe, ou secondaire sur fond coloré) > Ghost (action discrète : Annuler, Plus tard) > Link (aller vers une autre page)."],
  ["Destructive", "Pour supprimer ou annuler définitivement : le bouton passe en rouge."],
  ["Ne pas utiliser pour", "Une icône seule → Icon Button. Une connexion Google, Apple… → Social Button."],
];

const A11Y = [
  ["Clavier", "On atteint le bouton avec la touche Tab : un halo gris apparaît autour (rouge pour une action qui détruit), puis Entrée ou Espace le déclenche."],
  ["Lecture", "Le lecteur d'écran (logiciel qui lit la page à voix haute) annonce le libellé, puis « bouton ». Le libellé doit donc dire l'action à lui seul."],
  ["Chargement", "Pendant le chargement, le bouton ne réagit plus et le lecteur d'écran annonce qu'il est occupé."],
  ["Taille", "Au doigt, la zone à toucher doit faire 44 px de haut : sur mobile, prendre md ou lg."],
];

const PROPS = [
  ["variant", "primary · secondary · outline · ghost · link"],
  ["tone", "neutral · destructive"],
  ["size", "xs · sm · md · lg"],
  ["iconLeft / iconRight", "Une icône lucide-react"],
  ["loading", "Spinner à la place de l'icône gauche, bouton inactif"],
  ["asChild", "Rend un lien (<Link>) avec le style du bouton"],
];

const SIZES = [
  ["xs", "24 px", "label-sm", "12"],
  ["sm", "32 px", "label-sm", "16"],
  ["md", "42 px", "label-md", "18"],
  ["lg", "52 px", "label-lg", "20"],
] as const;

const VARIANTS = ["primary", "secondary", "outline", "ghost", "link"] as const;

export default function ButtonPage() {
  return (
    <ComponentDoc
      group="Atomes"
      title="Button"
      intro="Déclenche une action dans un écran ou un formulaire. Pilule, 5 variantes, 2 tones, 4 tailles, avec ou sans icône."
      usage={USAGE}
      variants={{
        description: "Neutral, puis Destructive.",
        children: (
          <Preview
            code={`<Button>Créer la facture</Button>
<Button variant="secondary">Brouillon</Button>
<Button variant="outline">Exporter</Button>
<Button variant="ghost">Plus tard</Button>
<Button variant="link">Voir le détail</Button>
<Button tone="destructive">Supprimer</Button>`}
          >
            <div className="flex flex-col gap-4">
              {(["neutral", "destructive"] as const).map((tone) => (
                <div key={tone} className="flex flex-wrap items-center gap-3">
                  {VARIANTS.map((variant) => (
                    <Button key={variant} variant={variant} tone={tone}>
                      {variant[0].toUpperCase() + variant.slice(1)}
                    </Button>
                  ))}
                </div>
              ))}
            </div>
          </Preview>
        ),
      }}
      sizes={{
        description: "Hauteur, style du libellé et taille d'icône.",
        children: (
          <Preview code={`<Button size="xs">Libellé</Button>  …  <Button size="lg">Libellé</Button>`}>
            {SIZES.map(([size, height, text, icon]) => (
              <div key={size} className="flex flex-col items-center gap-2">
                <Button size={size} iconLeft={<Plus />}>
                  Libellé
                </Button>
                <span className="text-body-xs text-muted-foreground">
                  {size} · {height} · {text} · icône {icon}
                </span>
              </div>
            ))}
          </Preview>
        ),
      }}
      extras={[
        {
          title: "Avec icône",
          description: "Facultative, à gauche ou à droite ; elle prend la taille du bouton.",
          children: (
            <Preview
              code={`<Button iconLeft={<Plus />}>Nouveau client</Button>
<Button variant="outline" iconRight={<Download />}>Exporter</Button>`}
            >
              <Button iconLeft={<Plus />}>Nouveau client</Button>
              <Button variant="outline" iconRight={<Download />}>
                Exporter
              </Button>
              <Button variant="secondary" tone="destructive" iconLeft={<Trash2 />}>
                Supprimer
              </Button>
              <Button variant="ghost" iconRight={<ArrowRight />}>
                Voir tout
              </Button>
            </Preview>
          ),
        },
        {
          title: "Comme lien",
          description: "Un bouton qui change de page est un lien avec le style du bouton.",
          children: (
            <Preview code={`<Button asChild><Link href="/">Retour à l'accueil</Link></Button>`}>
              <Button asChild>
                <Link href="/">Retour à l&apos;accueil</Link>
              </Button>
              <Button variant="link" asChild>
                <Link href="/atomes/icon-button">Voir Icon Button</Link>
              </Button>
            </Preview>
          ),
        },
      ]}
      states={{
        description:
          "Survol, appui (le bouton se réduit un peu sous le doigt, sauf Link), halo gris quand on arrive au clavier (touche Tab), désactivé, chargement.",
        children: (
          <Preview
            code={`<Button disabled>Envoyer</Button>
<Button loading>Envoi…</Button>`}
          >
            <Button>Survolez-moi</Button>
            <Button disabled>Désactivé</Button>
            <Button loading>Envoi…</Button>
            <Button variant="outline" loading>
              Chargement
            </Button>
          </Preview>
        ),
      }}
      content="Un verbe à l'infinitif qui dit l'action et son objet : « Créer la facture », « Envoyer le devis ». Court : deux ou trois mots. Pas de point final."
      doDont={[
        { do: "Une seule Primary par écran.", dont: "Deux Primary côte à côte : on ne sait plus laquelle compte." },
        { do: "« Créer la facture »", dont: "« OK », « Valider », « Cliquez ici »" },
        { do: "Destructive pour supprimer ou annuler définitivement.", dont: "Le rouge pour attirer l'attention." },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
