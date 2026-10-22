import { Mail, Search } from "lucide-react";
import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { Hint } from "@/components/ui/hint";
import { Input } from "@/components/ui/input";

const USAGE = [
  ["Utiliser pour", "Un texte court : nom, e-mail, nombre, montant."],
  ["Dans un formulaire", "Toujours avec un libellé visible au-dessus, et un message d'aide ou d'erreur dessous (Hint)."],
  ["Ne pas utiliser pour", "Un texte long → Textarea. Un choix dans une liste → Select. Un téléphone → Input Phone. Un code reçu par SMS → Input OTP."],
];

const A11Y = [
  ["Libellé", "Un libellé visible au-dessus du champ, relié à lui : cliquer sur le libellé place le curseur dans le champ."],
  ["Placeholder", "Le texte gris dans le champ vide n'est jamais le libellé : il disparaît dès qu'on tape. Il donne seulement un exemple (« nom@exemple.fr »)."],
  ["Erreur", "Un champ en erreur est annoncé comme tel aux lecteurs d'écran (logiciels qui lisent la page à voix haute), avec le message qui dit quoi corriger."],
  ["Clavier", "On arrive dans le champ avec la touche Tab : un halo gris apparaît autour (rouge en erreur)."],
  ["Effacer", "Le bouton croix est atteignable au clavier (Tab) et s'appelle « Effacer » pour les lecteurs d'écran ; après l'effacement, le curseur revient dans le champ. Dessinée sur 26 px, la croix se touche sur 44 × 44 px : la zone invisible s'arrête au bord du texte saisi (toucher la fin du texte place le curseur, sans effacer) et s'étend vers la droite."],
  ["Mot de passe", "L'œil est un bouton atteignable au clavier, nommé « Afficher le mot de passe » puis « Masquer le mot de passe » ; le focus reste dessus après l'appui. autoComplete est conservé : le gestionnaire de mots de passe reconnaît toujours le champ."],
  ["Taille", "Une seule taille, 42 px de haut ; au doigt, la ligne entière du champ est la zone à toucher."],
];

const PROPS = [
  ["invalid", "Valeur refusée : bordure rouge et halo rouge"],
  ["iconLeft / iconRight", "Une icône lucide-react, en gris, décorative (ne se clique pas)"],
  ["clearable", "Bouton « Effacer » à droite, visible quand le champ n'est pas vide"],
  ["onClear", "Appelé après l'effacement ; obligatoire si la valeur est pilotée (value)"],
  ["revealable", "Mot de passe : saisie masquée, œil à droite pour l'afficher. Remplace type ; garder autoComplete (current-password, new-password)"],
  ["prepend / append", "Texte fixe avant ou après la saisie : « https:// », « € »"],
  ["placeholder · disabled · type…", "Comme un champ HTML"],
  ["wrapperClassName", "Classe du cadre (largeur) ; className va au champ"],
];

export default function InputPage() {
  return (
    <ComponentDoc
      group="Atomes"
      title="Input"
      intro="Champ de saisie d'une ligne : texte court, e-mail, nombre, montant. Peut porter une icône ou un texte fixe avant et après la saisie."
      usage={USAGE}
      variants={{
        description: "Vide (exemple en gris), rempli, avec icône, avec texte fixe, avec bouton Effacer.",
        children: (
          <Preview
            code={`<Input placeholder="nom@exemple.fr" />
<Input iconLeft={<Search />} placeholder="Rechercher un client" />
<Input prepend="https://" placeholder="abby.fr" />
<Input append="€" defaultValue="1 250,00" />
<Input iconLeft={<Mail />} clearable defaultValue="contact@abby.fr" />`}
          >
            <div className="grid w-full max-w-md gap-3">
              <Input placeholder="nom@exemple.fr" aria-label="E-mail" />
              <Input defaultValue="Marie Dupont" aria-label="Nom" />
              <Input iconLeft={<Search />} placeholder="Rechercher un client" aria-label="Rechercher" />
              <Input prepend="https://" placeholder="abby.fr" aria-label="Site web" />
              <Input append="€" defaultValue="1 250,00" inputMode="decimal" aria-label="Montant" />
              <Input iconLeft={<Mail />} clearable defaultValue="contact@abby.fr" aria-label="E-mail" />
            </div>
          </Preview>
        ),
      }}
      extras={[
        {
          title: "Mot de passe",
          description:
            "revealable masque la saisie et ajoute l'œil : on vérifie ce qu'on a tapé sans le retaper. autoComplete dit au navigateur s'il faut proposer le mot de passe enregistré (current-password) ou en créer un (new-password).",
          children: (
            <Preview code={`<Input revealable autoComplete="current-password" />`}>
              <div className="grid w-full max-w-md gap-3">
                <Input revealable autoComplete="current-password" placeholder="Mot de passe" aria-label="Mot de passe" />
                <Input revealable autoComplete="new-password" defaultValue="abby-2026" aria-label="Nouveau mot de passe" />
              </div>
            </Preview>
          ),
        },
        {
          title: "Avec un message",
          description: "Le message d'aide ou d'erreur se place sous le champ, avec Hint.",
          children: (
            <Preview
              code={`<Input invalid defaultValue="marie@" aria-describedby="email-erreur" />
<Hint id="email-erreur" invalid>Ajoutez le domaine : marie@exemple.fr</Hint>`}
            >
              <div className="grid w-full max-w-md gap-6">
                <div className="grid gap-2">
                  <Input placeholder="FR 76 1234…" aria-label="IBAN" aria-describedby="iban-aide" />
                  <Hint id="iban-aide">Il figure sur votre RIB, en haut à droite.</Hint>
                </div>
                <div className="grid gap-2">
                  <Input invalid defaultValue="marie@" aria-label="E-mail" aria-describedby="email-erreur" />
                  <Hint id="email-erreur" invalid>
                    Ajoutez le domaine : marie@exemple.fr
                  </Hint>
                </div>
              </div>
            </Preview>
          ),
        },
      ]}
      states={{
        description: "Survol (bordure plus foncée), halo gris quand on est dans le champ, erreur, désactivé.",
        children: (
          <Preview code={`<Input invalid />  <Input disabled />`}>
            <div className="grid w-full max-w-md gap-3">
              <Input placeholder="Par défaut" aria-label="Par défaut" />
              <Input invalid defaultValue="Valeur refusée" aria-label="En erreur" />
              <Input disabled defaultValue="Désactivé" aria-label="Désactivé" />
            </div>
          </Preview>
        ),
      }}
      content="Le libellé dit ce qu'on attend (« Adresse e-mail »). Le placeholder donne un exemple, jamais une consigne. L'erreur dit comment corriger : « Ajoutez le domaine : marie@exemple.fr », pas « Format invalide »."
      doDont={[
        { do: "Un libellé au-dessus et un exemple en gris dans le champ.", dont: "Le placeholder à la place du libellé : il disparaît dès qu'on tape." },
        { do: "« € » en texte fixe après un montant.", dont: "Demander de taper le symbole €." },
        { do: "Un message d'erreur qui dit quoi faire.", dont: "Le rouge seul, sans message." },
        { do: "revealable pour un mot de passe.", dont: "Un œil composé à la main en append : nom, focus et type à refaire." },
        { do: "clearable pour une croix qui efface.", dont: "Une croix en iconRight : elle ne fait rien quand on clique." },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
