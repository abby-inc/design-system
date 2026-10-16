import { ArrowLeft } from "lucide-react";
import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { ActionBar } from "@/components/ui/action-bar";
import { Button } from "@/components/ui/button";
import { SocialButton } from "@/components/ui/social-button";

const USAGE = [
  ["Pied d'étape (web)", "platform web : Précédent (Secondary) puis Continuer (Primary), alignés à droite."],
  ["Pied d'écran (app)", "platform app : boutons pleine largeur, le principal en haut, collés en bas de l'écran."],
  ["Accueil (app)", "Social Button × 2, un Button, puis un lien de connexion."],
  ["Ne pas utiliser pour", "Les actions d'une carte → pied de Card. Les actions de la page → Navigation Header."],
];

const A11Y = [
  ["Ordre", "Sur app, l'action principale vient en premier, dans l'ordre de lecture. Sur web, elle est à droite, donc atteinte en dernier avec la touche Tab."],
  ["Clavier du téléphone", "Sur app, la barre reste visible au-dessus du clavier quand il s'ouvre, et au-dessus de la barre d'accueil du téléphone."],
  ["Doigt", "Boutons d'au moins 44 px de haut sur mobile : taille md ou lg."],
];

const PROPS = [
  ["platform", "web (défaut) : côte à côte, à droite · app : pleine largeur, empilés"],
  ["sticky", "App : collée en bas pendant que le contenu défile (défaut : true)"],
  ["children", "Les boutons : Button, Social Button, lien"],
];

export default function ActionBarPage() {
  return (
    <ComponentDoc
      group="Molécules"
      title="Action Bar"
      intro="Les actions d'un écran, rangées dans l'ordre d'importance. Un seul bouton Primary par barre."
      usage={USAGE}
      variants={{
        description: "Deux plateformes, même rôle : web en fin de contenu, app collée en bas de l'écran.",
        children: (
          <Preview
            code={`<ActionBar>
  <Button variant="secondary" iconLeft={<ArrowLeft />}>Précédent</Button>
  <Button>Continuer</Button>
</ActionBar>

<ActionBar platform="app">
  <Button>Continuer</Button>
</ActionBar>`}
          >
            <div className="flex w-full flex-col gap-8">
              <ActionBar>
                <Button variant="secondary" iconLeft={<ArrowLeft />}>
                  Précédent
                </Button>
                <Button>Continuer</Button>
              </ActionBar>
              <div className="mx-auto w-full max-w-98 overflow-hidden rounded-2xl border border-border">
                <ActionBar platform="app" sticky={false}>
                  <Button>Continuer</Button>
                </ActionBar>
              </div>
            </div>
          </Preview>
        ),
      }}
      extras={[
        {
          title: "En contexte (app)",
          description: "Collée en bas : le contenu défile derrière. Faites défiler l'écran ci-dessous.",
          children: (
            <Preview>
              <div className="mx-auto h-96 w-full max-w-98 overflow-y-auto rounded-2xl border border-border">
                <div className="flex flex-col gap-3 p-4">
                  <p className="text-heading-sm">Votre activité</p>
                  {Array.from({ length: 8 }, (_, i) => (
                    <div key={i} className="h-14 rounded-xl bg-muted" />
                  ))}
                </div>
                <ActionBar platform="app" className="border-t border-border">
                  <Button>Continuer</Button>
                  <Button variant="ghost">Plus tard</Button>
                </ActionBar>
              </div>
            </Preview>
          ),
        },
        {
          title: "Accueil (app)",
          description: "Deux connexions sociales, l'inscription par e-mail, puis le lien de connexion.",
          children: (
            <Preview>
              <div className="mx-auto w-full max-w-98 overflow-hidden rounded-2xl border border-border">
                <ActionBar platform="app" sticky={false}>
                  <SocialButton provider="Apple" />
                  <SocialButton provider="Google Colors" />
                  <Button>Continuer avec un e-mail</Button>
                  <Button variant="link">J&apos;ai déjà un compte</Button>
                </ActionBar>
              </div>
            </Preview>
          ),
        },
      ]}
      content={
        <>
          Libellés en verbe d&apos;action (« Continuer », « Enregistrer »). Le retour s&apos;appelle « Précédent » sur web.
        </>
      }
      doDont={[
        { do: "Un seul Primary : Précédent en Secondary, Continuer en Primary.", dont: "Deux Primary côte à côte : plus rien ne guide le choix." },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
