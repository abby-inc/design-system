"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Check } from "lucide-react";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { Empty, EmptyContent, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Picto } from "@/components/ui/picto";
import { cn } from "@/lib/utils";
import { dayGroup, formatTime, formatDate } from "../../_data/format";
import { SOURCE_LABEL } from "../../_data/selectors";
import { actions, useDb } from "../../_data/store";
import { ProtoTopBar } from "../../_layout/top-bar";
import { Chips } from "../../_ui/chips";
import { EventDetail } from "./event-detail";
import { eventMeta } from "./event-meta";

const GROUPS = ["Aujourd’hui", "Cette semaine", "Plus tôt"];

export function Inbox() {
  const db = useDb();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [filter, setFilter] = useState<"all" | "todo">("todo");
  const selectedId = params.get("e");

  const events = useMemo(
    () =>
      [...db.inbox]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .filter((e) => filter === "all" || !e.done || e.id === selectedId),
    [db.inbox, filter, selectedId],
  );
  const selected = db.inbox.find((e) => e.id === selectedId);

  // Ouvrir un événement le marque comme lu.
  useEffect(() => {
    if (selected && !selected.read) actions.markRead(selected.id);
  }, [selected]);

  const select = (id: string) => router.replace(`${pathname}?e=${id}`, { scroll: false });
  const todo = db.inbox.filter((e) => !e.done).length;

  return (
    <>
      <ProtoTopBar title="Boîte de réception" subtitle={todo ? `${todo} à traiter` : "Tout est traité"} />
      <div className="flex min-h-0 flex-1">
        <div className="flex w-[26rem] shrink-0 flex-col gap-4 overflow-y-auto border-r border-border p-4">
          <Chips
            legend="Filtrer"
            options={[
              { value: "todo", label: `À faire (${todo})` },
              { value: "all", label: "Tout" },
            ]}
            value={filter}
            onChange={setFilter}
          />
          {events.length === 0 && (
            <Empty className="py-10">
              <EmptyContent>
                <EmptyTitle>Rien à faire</EmptyTitle>
                <EmptyDescription>Les nouveaux événements de vos factures et de vos comptes arrivent ici.</EmptyDescription>
              </EmptyContent>
            </Empty>
          )}
          {GROUPS.map((g) => {
            const list = events.filter((e) => dayGroup(e.createdAt) === g);
            if (!list.length) return null;
            return (
              <section key={g} className="flex flex-col gap-1">
                <h2 className="px-3 pb-1 text-label-sm text-muted-foreground">{g}</h2>
                {list.map((e) => {
                  const meta = eventMeta(db, e);
                  const active = e.id === selectedId;
                  return (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => select(e.id)}
                      aria-current={active || undefined}
                      className={cn(
                        "flex w-full items-start gap-3 rounded-xl p-3 text-left outline-none transition-colors duration-fast",
                        "focus-visible:ring-[3px] focus-visible:ring-ring",
                        active ? "bg-muted" : "hover:bg-card-hover",
                      )}
                    >
                      <DecorativeIcon icon={meta.icon} tone={e.done ? "neutral" : meta.tone} size="sm" />
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className={cn("text-body-sm", e.read ? "text-foreground" : "text-label-md text-foreground", e.done && "text-muted-foreground")}>
                          {meta.title}
                        </span>
                        <span className="text-body-xs text-muted-foreground">
                          {SOURCE_LABEL[e.source]} · {g === "Aujourd’hui" ? formatTime(e.createdAt) : formatDate(e.createdAt)}
                        </span>
                      </span>
                      {e.done ? (
                        <Check aria-label="Fait" className="mt-0.5 icon-sm text-success" />
                      ) : !e.read ? (
                        <span aria-label="Non lu" className="mt-1.5 size-2 shrink-0 rounded-full bg-highlight-text" />
                      ) : null}
                    </button>
                  );
                })}
              </section>
            );
          })}
        </div>
        <div className="min-w-0 flex-1 overflow-y-auto">
          {selected ? (
            <EventDetail key={selected.id} event={selected} />
          ) : (
            <div className="flex h-full items-center justify-center p-8">
              <Empty>
                <EmptyMedia>
                  <Picto name="bell" color="creme" size="md" />
                </EmptyMedia>
                <EmptyContent>
                  <EmptyTitle as="h2">Choisissez un événement</EmptyTitle>
                  <EmptyDescription>Son détail et l’action à faire s’affichent ici.</EmptyDescription>
                </EmptyContent>
              </Empty>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
