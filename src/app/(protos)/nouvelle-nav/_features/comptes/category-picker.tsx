"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeftRight,
  Banknote,
  Bike,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  ChevronRight,
  Clapperboard,
  CreditCard,
  HeartPulse,
  House,
  Landmark,
  PiggyBank,
  PlaneTakeoff,
  Receipt,
  Search,
  Shapes,
  Smile,
  Sparkles,
  Store,
  Tag,
  UserRound,
  Utensils,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { fieldTriggerClass } from "@/components/ui/menu";
import { cn } from "@/lib/utils";
import { CATEGORY_TREE, FAMILY_LABEL, findCategory, type CategoryFamily } from "../../_data/categories";

const ICONS: Record<string, React.ReactNode> = {
  "piggy-bank": <PiggyBank />,
  smile: <Smile />,
  "arrow-left-right": <ArrowLeftRight />,
  "plane-takeoff": <PlaneTakeoff />,
  receipt: <Receipt />,
  landmark: <Landmark />,
  tag: <Tag />,
  store: <Store />,
  utensils: <Utensils />,
  bike: <Bike />,
  wallet: <Wallet />,
  shapes: <Shapes />,
  "heart-pulse": <HeartPulse />,
  "credit-card": <CreditCard />,
  house: <House />,
  clapperboard: <Clapperboard />,
  banknote: <Banknote />,
};

export const categoryIcon = (name?: string) => {
  const found = findCategory(name);
  return found ? ICONS[found.group.icon] : undefined;
};

/**
 * Choix d'une catégorie, comme dans le produit actuel : recherche, bascule Professionnelles / Personnelles,
 * groupes à gauche, sous-catégories à droite. Une suggestion d'Abby est proposée en tête.
 */
export function CategoryPicker({
  open,
  onOpenChange,
  value,
  suggestion,
  onSelect,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  value?: string;
  suggestion?: string;
  onSelect: (category: string) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        {open && (
          <Picker
            value={value}
            suggestion={suggestion}
            onSelect={(c) => {
              onSelect(c);
              onOpenChange(false);
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function Picker({ value, suggestion, onSelect }: { value?: string; suggestion?: string; onSelect: (c: string) => void }) {
  const start = findCategory(value) ?? findCategory(suggestion);
  const [family, setFamily] = useState<CategoryFamily>(start?.family ?? "pro");
  const [groupId, setGroupId] = useState(start?.group.id ?? CATEGORY_TREE[start?.family ?? "pro"][0].id);
  const [query, setQuery] = useState("");

  const groups = CATEGORY_TREE[family];
  const group = groups.find((g) => g.id === groupId) ?? groups[0];
  const q = query.trim().toLowerCase();
  const results = useMemo(
    () =>
      q
        ? (["pro", "perso"] as CategoryFamily[]).flatMap((f) =>
            CATEGORY_TREE[f].flatMap((g) =>
              g.items
                .filter((i) => i.toLowerCase().includes(q) || g.label.toLowerCase().includes(q))
                .map((i) => ({ item: i, group: g, family: f })),
            ),
          )
        : [],
    [q],
  );

  const switchFamily = (f: CategoryFamily) => {
    setFamily(f);
    setGroupId(CATEGORY_TREE[f][0].id);
  };

  return (
    <>
      <DialogTitle>Choisir une catégorie</DialogTitle>
      <DialogDescription className="sr-only">Catégories professionnelles et personnelles</DialogDescription>
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <Input
            autoFocus
            iconLeft={<Search />}
            placeholder="Rechercher une catégorie…"
            aria-label="Rechercher une catégorie"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            clearable
            onClear={() => setQuery("")}
          />
        </div>
        <div role="group" aria-label="Famille de catégories" className="flex gap-1 rounded-xl p-1 inset-ring inset-ring-border">
          <IconButton
            size="sm"
            variant={family === "pro" && !q ? "secondary" : "ghost"}
            icon={<BriefcaseBusiness />}
            aria-label={FAMILY_LABEL.pro}
            aria-pressed={family === "pro"}
            onClick={() => switchFamily("pro")}
          />
          <IconButton
            size="sm"
            variant={family === "perso" && !q ? "secondary" : "ghost"}
            icon={<UserRound />}
            aria-label={FAMILY_LABEL.perso}
            aria-pressed={family === "perso"}
            onClick={() => switchFamily("perso")}
          />
        </div>
      </div>

      <div className="grid h-105 grid-cols-[18rem_minmax(0,1fr)] overflow-hidden rounded-2xl inset-ring inset-ring-border">
        {q ? (
          <ul className="col-span-2 overflow-y-auto p-2">
            {results.length === 0 && <li className="p-4 text-body-sm text-muted-foreground">Aucune catégorie pour « {query} ».</li>}
            {results.map((r) => (
              <li key={r.item}>
                <Row selected={r.item === value} onClick={() => onSelect(r.item)}>
                  <DecorativeIcon icon={ICONS[r.group.icon]} size="sm" tone={r.family === "perso" ? "neutral" : "highlight"} />
                  <span className="flex flex-1 flex-col">
                    <span className="flex items-center gap-2 text-label-md">
                      {r.item}
                      <Tags name={r.item} suggestion={suggestion} family={r.family} />
                    </span>
                    <span className="text-body-xs text-muted-foreground">
                      {FAMILY_LABEL[r.family]} · {r.group.label}
                    </span>
                  </span>
                </Row>
              </li>
            ))}
          </ul>
        ) : (
          <>
            <div className="flex flex-col overflow-y-auto border-r border-border p-2">
              <p className="flex items-center gap-2 px-3 pt-2 pb-2 text-label-sm text-muted-foreground uppercase [&_svg]:icon-sm">
                {family === "pro" ? <BriefcaseBusiness aria-hidden /> : <UserRound aria-hidden />}
                {FAMILY_LABEL[family]}
              </p>
              {groups.map((g) => (
                <Row key={g.id} selected={g.id === group.id} onClick={() => setGroupId(g.id)} chevron>
                  <DecorativeIcon icon={ICONS[g.icon]} size="sm" tone={family === "perso" ? "neutral" : "highlight"} />
                  <span className="flex flex-1 items-center gap-2 text-label-md">
                    {g.label}
                    {suggestion && g.items.includes(suggestion) && <SuggestedTag />}
                  </span>
                </Row>
              ))}
            </div>
            <div className="flex flex-col overflow-y-auto">
              <p className="flex items-center gap-3 border-b border-border bg-surface-subtle px-4 py-3 text-label-lg text-foreground">
                {group.label}
              </p>
              <ul className="flex flex-col p-2">
                {group.items.map((i) => (
                  <li key={i}>
                    <Row selected={i === value} onClick={() => onSelect(i)}>
                      <span className="flex flex-1 items-center gap-2 text-body-md">
                        {i}
                        <Tags name={i} suggestion={suggestion} />
                      </span>
                      {i === value && <Check aria-hidden className="icon-sm" />}
                    </Row>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </>
  );
}

function Row({
  selected,
  chevron,
  onClick,
  children,
}: {
  selected?: boolean;
  chevron?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={selected || undefined}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-foreground outline-none transition-colors duration-fast",
        "focus-visible:ring-[3px] focus-visible:ring-ring",
        selected ? "bg-muted" : "hover:bg-card-hover",
      )}
    >
      {children}
      {chevron && <ChevronRight aria-hidden className="icon-sm text-muted-foreground" />}
    </button>
  );
}

/** Champ de formulaire qui ouvre le sélecteur (détail, ajout manuel). */
export function CategoryField({
  value,
  suggestion,
  onChange,
  id,
}: {
  value?: string;
  suggestion?: string;
  onChange: (c: string) => void;
  id?: string;
}) {
  const [open, setOpen] = useState(false);
  const found = findCategory(value);
  return (
    <>
      <button type="button" id={id} className={cn(fieldTriggerClass({ invalid: false }), "w-full")} onClick={() => setOpen(true)}>
        <span className="flex min-w-0 items-center gap-2">
          {found && <span className="flex shrink-0 text-muted-foreground [&_svg]:icon-md">{ICONS[found.group.icon]}</span>}
          <span className={cn("truncate", !value && "text-muted-foreground")}>{value ?? "Choisir une catégorie"}</span>
          {/* La suggestion est signalée par le bloc qui contient le champ, pas sur le champ lui-même. */}
          {value && <Tags name={value} family={found?.family} />}
        </span>
        <ChevronDown aria-hidden />
      </button>
      <CategoryPicker open={open} onOpenChange={setOpen} value={value} suggestion={suggestion} onSelect={onChange} />
    </>
  );
}

/** « Suggérée » : proposée par Abby, pas encore confirmée. */
function SuggestedTag() {
  return (
    <Badge variant="soft" tone="highlight" size="sm" iconLeft={<Sparkles aria-hidden />}>
      Suggérée
    </Badge>
  );
}

/** Tags posés à côté d'une option : suggestion d'Abby, catégorie personnelle (hors compta). */
export function Tags({ name, suggestion, family }: { name: string; suggestion?: string; family?: CategoryFamily }) {
  const perso = (family ?? findCategory(name)?.family) === "perso";
  return (
    <>
      {suggestion === name && <SuggestedTag />}
      {perso && (
        <Badge variant="outline" size="sm" iconLeft={<UserRound aria-hidden />} title="Catégorie personnelle : hors de votre compta">
          Perso
        </Badge>
      )}
    </>
  );
}
