import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { Hint } from "@/components/ui/hint";
import { Textarea } from "@/components/ui/textarea";

const USAGE = [
  ["Utiliser pour", "Un texte libre de plusieurs lignes : message, description, commentaire."],
  ["Dans un formulaire", "Toujours avec un libellé visible au-dessus, et un message d'aide ou d'erreur dessous (Hint)."],
  ["Ne pas utiliser pour", "Une donnée courte (nom, e-mail) → Input."],
];

const A11Y = [
  ["Libellé", "Un libellé visible au-dessus du champ, relié à lui : cliquer dessus place le curseur dans le champ."],
  ["Erreur", "Un champ en erreur est annoncé comme tel aux lecteurs d'écran (logiciels qui lisent la page à voix haute), avec le message qui dit quoi corriger."],
  ["Clavier", "On arrive dans le champ avec la touche Tab : un halo gris apparaît autour (rouge en erreur) et la bordure fonce."],
  ["Limite de caractères", "S'il y en a une, un compteur visible sous le champ, lu aussi par les lecteurs d'écran."],
];

const PROPS = [
  ["invalid", "Valeur refusée : bordure rouge et halo rouge"],
  ["resizable", "true (défaut) : poignée en bas à droite pour agrandir vers le bas · false : hauteur fixe"],
  ["rows · placeholder · disabled · maxLength…", "Comme un champ HTML"],
];

export default function TextareaPage() {
  return (
    <ComponentDoc
      group="Atomes"
      title="Textarea"
      intro="Champ de saisie sur plusieurs lignes, pour un message ou une description. Même style qu'Input."
      usage={USAGE}
      variants={{
        description: "Vide (exemple en gris) ou rempli. Une seule taille, comme Input : 3 lignes au départ.",
        children: (
          <Preview
            code={`<Textarea placeholder="Décrivez votre demande en quelques lignes" aria-label="Message" />`}
          >
            <div className="grid w-full max-w-sm gap-3">
              <Textarea placeholder="Décrivez votre demande en quelques lignes" aria-label="Message" />
              <Textarea
                aria-label="Message, rempli"
                defaultValue="Bonjour, je souhaite modifier l'adresse de facturation de mon compte."
              />
            </div>
          </Preview>
        ),
      }}
      states={{
        description:
          "Survol (bordure plus foncée), focus (halo gris et bordure foncée, au clavier comme au clic), erreur avec message, désactivé. Le texte revient à la ligne ; au-delà de la hauteur, le champ défile.",
        children: (
          <Preview>
            <div className="grid w-full max-w-sm gap-3">
              <div className="grid gap-2">
                <Textarea invalid aria-label="Message, en erreur" aria-describedby="message-erreur" />
                <Hint id="message-erreur" invalid>
                  Écrivez votre message
                </Hint>
              </div>
              <Textarea disabled aria-label="Message, désactivé" placeholder="Décrivez votre demande en quelques lignes" />
              <Textarea resizable={false} aria-label="Message, hauteur fixe" placeholder="Hauteur fixe, sans poignée" />
            </div>
          </Preview>
        ),
      }}
      content="Le texte gris dans le champ vide guide (« Décrivez votre demande en quelques lignes »), sans point final ; il ne remplace jamais le libellé."
      doDont={[{ do: "Un message libre de plusieurs lignes.", dont: "Une donnée courte (nom, e-mail) : prendre Input." }]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
