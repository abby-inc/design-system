import Link from "next/link";
import { ArrowRight, Download, Plus } from "lucide-react";
import { PageHeader } from "@/components/docs/page-header";
import { Preview } from "@/components/docs/preview";
import { Section } from "@/components/docs/section";
import { Button } from "@/components/ui/button";

export default function ButtonPage() {
  return (
    <>
      <PageHeader eyebrow="Composants" title="Button">
        Déclenche une action. Une seule action principale (primary) par écran ; les autres en secondary,
        outline ou ghost.
      </PageHeader>

      <Section title="Variantes">
        <Preview
          code={`<Button>Créer une facture</Button>
<Button variant="secondary">Brouillon</Button>
<Button variant="outline">Annuler</Button>
<Button variant="ghost">Plus tard</Button>`}
        >
          <Button>Créer une facture</Button>
          <Button variant="secondary">Brouillon</Button>
          <Button variant="outline">Annuler</Button>
          <Button variant="ghost">Plus tard</Button>
        </Preview>
      </Section>

      <Section title="Tailles">
        <Preview code={`<Button size="sm">Petit</Button>
<Button size="md">Moyen</Button>
<Button size="lg">Grand</Button>`}>
          <Button size="sm">Petit</Button>
          <Button size="md">Moyen</Button>
          <Button size="lg">Grand</Button>
        </Preview>
      </Section>

      <Section title="Avec icône" description="Icônes lucide-react, placées avant ou après le libellé.">
        <Preview code={`<Button><Plus /> Nouveau client</Button>
<Button variant="outline">Exporter <Download /></Button>`}>
          <Button>
            <Plus /> Nouveau client
          </Button>
          <Button variant="outline">
            Exporter <Download />
          </Button>
          <Button variant="ghost">
            Voir tout <ArrowRight />
          </Button>
        </Preview>
      </Section>

      <Section title="Désactivé">
        <Preview code={`<Button disabled>Envoyer</Button>`}>
          <Button disabled>Envoyer</Button>
          <Button variant="outline" disabled>
            Annuler
          </Button>
        </Preview>
      </Section>

      <Section title="Comme lien" description="asChild applique le style du bouton à un lien.">
        <Preview code={`<Button asChild><Link href="/">Retour à l'accueil</Link></Button>`}>
          <Button asChild>
            <Link href="/">Retour à l&apos;accueil</Link>
          </Button>
        </Preview>
      </Section>
    </>
  );
}
