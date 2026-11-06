import { Empty, EmptyContent, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Picto } from "@/components/ui/picto";
import { ProtoTopBar } from "../_layout/top-bar";

/** Page vide de la V1 : titre et « Bientôt disponible » (spec §8.7). */
export function ComingSoon({ title, description }: { title: string; description: string }) {
  return (
    <>
      <ProtoTopBar title={title} />
      <div className="flex flex-1 items-center justify-center p-8">
        <Empty>
          <EmptyMedia>
            <Picto name="calendar" color="creme" size="md" />
          </EmptyMedia>
          <EmptyContent>
            <EmptyTitle as="h2">Bientôt disponible</EmptyTitle>
            <EmptyDescription>{description}</EmptyDescription>
          </EmptyContent>
        </Empty>
      </div>
    </>
  );
}
