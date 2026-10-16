import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { SocialButton } from "@/components/ui/social-button";

const USAGE = [
  ["Utiliser pour", "Se connecter ou s'inscrire avec un compte externe (Google, Apple…)."],
  ["Placement", "Toujours au-dessus du formulaire e-mail, séparé par « ou »."],
  ["Ne pas utiliser pour", "Une action de l'application → Button."],
];

const A11Y = [
  ["Libellé", "Il dit l'action en entier : « Continuer avec Google » (c'est le texte par défaut)."],
  ["Logo", "Décoratif : le lecteur d'écran (logiciel qui lit la page à voix haute) l'ignore et ne lit que le libellé, pour ne pas dire « Google » deux fois."],
  ["Clavier", "Atteint avec Tab : un halo gris apparaît autour, Entrée ou Espace le déclenche."],
  ["Taille", "Au doigt, 44 px minimum : sur mobile, prendre md ou lg."],
];

const PROPS = [
  ["provider", "Un logo de Social Media Icon : « Google Colors », « Apple », « Facebook »…"],
  ["children", "Libellé ; par défaut « Continuer avec <fournisseur> »"],
  ["size", "xs · sm · md · lg (mêmes hauteurs que Button)"],
  ["loading", "Spinner à la place du logo, bouton inactif"],
];

export default function SocialButtonPage() {
  return (
    <ComponentDoc
      group="Atomes"
      title="Social Button"
      intro="Connexion ou inscription par un fournisseur tiers (Google, Apple…). Même forme que Button ; le logo signale le service tiers."
      usage={USAGE}
      variants={{
        description: "Une seule variante ; le logo vient de Social Media Icon, jamais recoloré ni déformé. En sombre, les logos noirs (Apple…) passent en blanc.",
        children: (
          <Preview
            code={`<SocialButton provider="Google Colors" />
<SocialButton provider="Apple" />`}
          >
            <div className="flex w-full max-w-sm flex-col gap-3">
              <SocialButton provider="Google Colors" className="w-full" />
              <SocialButton provider="Apple" className="w-full" />
              <SocialButton provider="Facebook" className="w-full" />
            </div>
          </Preview>
        ),
      }}
      sizes={{
        description: "Mêmes hauteurs que Button ; le logo suit : 12 · 16 · 18 · 20.",
        children: (
          <Preview code={`<SocialButton provider="Google Colors" size="sm" />`}>
            {(["xs", "sm", "md", "lg"] as const).map((size) => (
              <SocialButton key={size} provider="Google Colors" size={size}>
                Google · {size}
              </SocialButton>
            ))}
          </Preview>
        ),
      }}
      states={{
        description: "Survol, appui (le bouton se réduit un peu sous le doigt), halo gris au clavier (touche Tab), désactivé, chargement.",
        children: (
          <Preview code={`<SocialButton provider="Apple" loading />`}>
            <SocialButton provider="Apple" />
            <SocialButton provider="Apple" disabled />
            <SocialButton provider="Apple" loading>
              Connexion…
            </SocialButton>
          </Preview>
        ),
      }}
      content="« Continuer avec Google » : le même verbe pour la connexion et l'inscription, le nom du service en entier."
      doDont={[
        { do: "Les boutons sociaux en haut, puis « ou », puis l'e-mail.", dont: "Les mélanger au milieu du formulaire." },
        { do: "Le logo officiel tel quel.", dont: "Le recolorer, le recadrer, ou le remplacer par une icône Lucide." },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
