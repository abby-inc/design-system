import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AlertClosable } from "./demo";

const USAGE = [
  ["Information utile", "Soft · Info."],
  ["Réussite d'une action qui reste à l'écran", "Soft · Success."],
  ["Point d'attention", "Soft · Warning."],
  ["Erreur de page ou de bloc", "Soft · Destructive. Une erreur sur un seul champ → Hint en erreur, sous le champ."],
  ["Note discrète", "Outline (fond blanc) ou Soft · Neutral (fond gris)."],
  ["Message de marque (offre, nouveauté)", "Soft · Highlight : jamais pour une erreur ni un statut."],
  ["Ne pas utiliser pour", "Une confirmation qui disparaît seule → Toast. Une décision qui bloque → Alert Dialog."],
];

const A11Y = [
  ["Annonce", "Les lecteurs d'écran (logiciels qui lisent la page à voix haute) lisent le message dès qu'il apparaît : tout de suite pour Destructive et Warning (role=\"alert\"), sans couper la lecture en cours pour les autres (role=\"status\")."],
  ["Couleur", "Le titre dit la nature du message (« Paiement refusé ») : l'icône et la couleur ne suffisent pas seules."],
  ["Contraste", "Texte d'au moins 4,5:1 sur chaque fond, en clair comme en sombre."],
  ["Fermeture", "La croix est un bouton nommé « Fermer le message », atteignable avec Tab."],
];

const PROPS = [
  ["variant", "soft (défaut) · outline (note neutre sur fond blanc)"],
  ["tone", "info (défaut) · success · warning · destructive · highlight · neutral"],
  ["layout", "inline (défaut) · stacked (bouton sous le texte)"],
  ["title · description", "Le titre, puis quoi faire ensuite"],
  ["icon", "Icône de la tone par défaut ; une autre icône lucide-react, ou null pour aucune"],
  ["action", "Bouton facultatif : <Button variant=\"outline\" size=\"sm\">"],
  ["onClose", "Affiche la croix de fermeture et l'appelle au clic"],
];

export default function AlertPage() {
  return (
    <ComponentDoc
      group="Molécules"
      title="Alert"
      intro="Un message qui reste dans la page, près de ce qu'il concerne : information, succès, attention, erreur."
      usage={USAGE}
      variants={{
        description: "Soft dans la couleur de la tone ; Outline pour une note neutre sur fond blanc.",
        children: (
          <Preview
            code={`<Alert tone="success" title="Facture envoyée" description="Votre client l'a reçue par e-mail." />
<Alert variant="outline" title="Note" description="Les montants sont en euros HT." />`}
          >
            <div className="grid w-full gap-4 sm:grid-cols-2">
              <Alert variant="outline" title="Note" description="Les montants sont en euros HT." />
              <Alert tone="neutral" title="Note" description="Les montants sont en euros HT." />
              <Alert tone="info" title="Bon à savoir" description="Votre SIRET arrive sous 15 jours." />
              <Alert tone="success" title="Facture envoyée" description="Votre client l'a reçue par e-mail." />
              <Alert tone="warning" title="Justificatif manquant" description="Ajoutez votre pièce d'identité." />
              <Alert tone="destructive" title="Paiement refusé" description="Vérifiez votre carte puis réessayez." />
              <Alert tone="highlight" title="Nouveau" description="Le compte pro arrive dans Abby." />
            </div>
          </Preview>
        ),
      }}
      extras={[
        {
          title: "Avec un bouton",
          description: "Inline : le bouton à droite, centré en hauteur. Stacked : sous le texte, sur toute la largeur, pour un texte long ou un écran étroit.",
          children: (
            <Preview
              code={`<Alert tone="destructive" title="Paiement refusé" description="…"
  action={<Button variant="outline" size="sm">Réessayer</Button>} />
<Alert layout="stacked" … />`}
            >
              <div className="flex w-full flex-col gap-4">
                <Alert
                  tone="destructive"
                  title="Paiement refusé"
                  description="Vérifiez votre carte puis réessayez."
                  action={
                    <Button variant="outline" size="sm">
                      Réessayer
                    </Button>
                  }
                />
                <Alert
                  layout="stacked"
                  tone="warning"
                  title="Justificatif manquant"
                  description="Ajoutez votre pièce d'identité pour finaliser l'ouverture de votre compte. Sans elle, vos paiements restent bloqués."
                  action={
                    <Button variant="outline" size="sm">
                      Ajouter
                    </Button>
                  }
                  className="max-w-sm"
                />
              </div>
            </Preview>
          ),
        },
        {
          title: "Titre seul",
          children: (
            <Preview code={`<Alert tone="success" title="Modifications enregistrées" />`}>
              <Alert tone="success" title="Modifications enregistrées" className="w-full max-w-md" />
            </Preview>
          ),
        },
      ]}
      states={{
        description:
          "Reste affichée tant que la situation dure. La croix seulement si l'on peut ignorer le message. Une seule Alert par bloc : plusieurs messages → une liste dans une seule Alert.",
        children: (
          <Preview>
            <AlertClosable />
          </Preview>
        ),
      }}
      content={
        <>
          Titre : ce qui se passe, en quelques mots (« Paiement refusé »). Description : quoi faire ensuite, en une ou
          deux phrases. Bouton : un verbe d&apos;action (« Réessayer »).
        </>
      }
      doDont={[
        { do: "Une erreur en Destructive, avec ce qu'il faut faire ensuite.", dont: "Une erreur en rose : Highlight porte la marque, pas un message d'erreur." },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
