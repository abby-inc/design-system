import { FoundationDoc } from "@/components/docs/doc-page";
import { Comparaison } from "./comparaison";

const RULES = [
  ["Temporaire", "Page du pilote du 21/10 : à retirer une fois la migration des illustrations décidée."],
  ["Un dessin, des rôles", "Chaque tracé lit un rôle illustration-* : line, detail, light, et l'aplat du coloris."],
];

export default function IllustrationsPilotePage() {
  return (
    <FoundationDoc
      title="Illustrations en code (pilote)"
      intro="Deux pictos et une expression de la Mascotte reconstruits en code : leurs couleurs suivent le thème."
      rules={RULES}
    >
      <Comparaison />
    </FoundationDoc>
  );
}
