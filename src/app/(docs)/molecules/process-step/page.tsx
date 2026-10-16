import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { ProcessStep, ProcessSteps } from "@/components/ui/process-step";

const USAGE = [
  ["Où en est un dossier", "Suivi étape par étape : immatriculation, ouverture du compte pro, déclaration."],
  ["Composition", "Une liste verticale (ProcessSteps) : les étapes faites, puis l'étape en cours, puis celles à venir."],
  [
    "Ne pas utiliser pour",
    "La progression d'un formulaire en plusieurs écrans : pas d'étapes affichées, le titre de l'écran suffit.",
  ],
];

const A11Y = [
  ["Liste", "ProcessSteps est une liste ordonnée (ol) : le lecteur d'écran (logiciel qui lit la page à voix haute) annonce le rang et le nombre d'étapes."],
  ["État", "Dit en texte, caché à l'écran : « Terminé », « En cours », « À venir », lu avant le titre. La couleur et la coche ne le portent pas seules."],
  ["Étape en cours", "aria-current=\"step\" sur l'étape en cours."],
  ["Pastille", "Décorative (numéro ou coche) : cachée aux lecteurs d'écran, la liste donne déjà le rang."],
];

const PROPS = [
  ["state", "done · current · upcoming (défaut)"],
  ["number", "Rang de l'étape, affiché dans la pastille (en cours, à venir) ; la coche le remplace une fois faite"],
  ["title", "L'étape côté utilisateur"],
  ["description", "Délai ou ce qu'il reste à faire (facultatif)"],
  ["ProcessSteps", "Liste ordonnée qui contient les étapes, espacées de 8 px"],
];

const STEPS = [
  { state: "done", title: "Vous choisissez votre formule", description: "Paiement sécurisé, sans engagement" },
  { state: "done", title: "Vous remplissez votre dossier", description: "Pièces justificatives envoyées" },
  { state: "current", title: "Dossier envoyé au greffe", description: "Réponse sous 5 jours ouvrés" },
  { state: "upcoming", title: "Vous recevez votre Kbis", description: "Par e-mail et dans votre espace" },
] as const;

export default function ProcessStepPage() {
  return (
    <ComponentDoc
      group="Molécules"
      title="Process Step"
      intro="Une étape d'un dossier suivi dans le temps : faite, en cours ou à venir. Les étapes forment une liste ordonnée."
      usage={USAGE}
      variants={{
        description:
          "Done (coche), Current (numéro plein, surface card), Upcoming (numéro cerclé) : dans cet ordre dans la liste. La surface card de l'étape en cours se détache d'un fond gris.",
        children: (
          <Preview
            className="bg-surface-subtle"
            code={`<ProcessSteps>
  <ProcessStep state="done" number={1} title="Vous choisissez votre formule" description="Paiement sécurisé, sans engagement" />
  <ProcessStep state="current" number={2} title="…" />
  <ProcessStep number={3} title="…" />
</ProcessSteps>`}
          >
            <ProcessSteps className="grid w-full gap-6 md:grid-cols-3">
              {[STEPS[0], STEPS[2], STEPS[3]].map((step, index) => (
                <ProcessStep key={step.state} number={index + 1} {...step} />
              ))}
            </ProcessSteps>
          </Preview>
        ),
      }}
      extras={[
        {
          title: "Suivi d'un dossier",
          description: "Une seule étape en cours, les étapes faites au-dessus. La description est facultative.",
          children: (
            <Preview className="bg-surface-subtle">
              <ProcessSteps className="w-full max-w-sm">
                {STEPS.map((step, index) => (
                  <ProcessStep key={step.title} number={index + 1} {...step} />
                ))}
                <ProcessStep number={5} title="Votre compte pro est ouvert" />
              </ProcessSteps>
            </Preview>
          ),
        },
      ]}
      states={{
        description:
          "Pas d'interaction : rien ne se clique, l'état change quand le dossier avance. La coche remplace le numéro une fois l'étape faite.",
        children: (
          <Preview className="bg-surface-subtle">
            <ProcessSteps className="w-full max-w-sm">
              {STEPS.slice(0, 3).map((step, index) => (
                <ProcessStep key={step.title} number={index + 1} {...step} />
              ))}
            </ProcessSteps>
          </Preview>
        ),
      }}
      content={
        <>
          Titre : l&apos;étape vue par l&apos;utilisateur (« Dossier envoyé au greffe »), pas le nom interne du
          traitement. Description : le délai ou ce qu&apos;il reste à faire (« Réponse sous 5 jours ouvrés »), une
          ligne.
        </>
      }
      doDont={[
        {
          do: "Une seule étape en cours, les étapes faites au-dessus.",
          dont: "Deux étapes en cours : on ne sait plus où en est le dossier.",
        },
        {
          do: "Un délai concret dans la description de l'étape en cours.",
          dont: "Une barre de progression en plus : les étapes disent déjà où l'on en est.",
        },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
