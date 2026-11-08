"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDb } from "../../../_data/store";
import type { Beneficiary, WireType } from "../../../_data/types";
import { Chips } from "../../../_ui/chips";
import { BeneficiaryTunnel } from "./beneficiary-tunnel";
import { BeneficiariesEmpty, BeneficiariesTable, HistoryEmpty, HistoryTable, UpcomingEmpty, UpcomingTable } from "./lists";
import { WirePanel } from "./panel";
import { HISTORY_STATUSES, byName, type TransfersView } from "./shared";
import { WireTunnel } from "./wire-tunnel";

/*
 * Onglet Virements du compte pro (spec docs/sujets/nouvelle-nav/compte-pro-virements.md, desktop) :
 * « Effectuer un virement » toujours visible (barre du haut), vues Historique / À venir / Bénéficiaires en pastilles (paramètre `vue`),
 * panneaux de détail, tunnels « Nouveau virement » et « Créer un bénéficiaire ».
 * `?nouveau=1` ouvre le tunnel à l'étape 1 (bouton de la barre du haut), puis le paramètre est retiré.
 */

const TABS: { id: TransfersView; label: string }[] = [
  { id: "historique", label: "Historique" },
  { id: "a-venir", label: "À venir" },
  { id: "beneficiaires", label: "Bénéficiaires" },
];

// Le tunnel est monté à l'ouverture et démonté à la fermeture : chaque ouverture repart de zéro.
type Tunnel = { kind: "wire"; beneficiary?: Beneficiary } | { kind: "beneficiary" } | null;

export function TransfersTab() {
  const db = useDb();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const raw = params.get("vue");
  const view: TransfersView = raw === "a-venir" || raw === "beneficiaires" ? raw : "historique";
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tunnel, setTunnel] = useState<Tunnel>(null);

  const urlWith = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    Object.entries(patch).forEach(([k, v]) => (v === null ? next.delete(k) : next.set(k, v)));
    return `${pathname}${next.size ? `?${next}` : ""}`;
  };
  // Changement d'onglet : une entrée d'historique, le bouton Précédent revient à l'onglet d'avant (T-5852).
  const setView = (v: TransfersView) => {
    setSelectedId(null);
    router.push(urlWith({ vue: v === "historique" ? null : v }), { scroll: false });
  };

  // Ouverture depuis l'extérieur (?nouveau=1) : le tunnel s'ouvre pendant le rendu, le paramètre est retiré ensuite.
  const wantsNew = params.get("nouveau") === "1";
  const [handledNew, setHandledNew] = useState(false);
  if (wantsNew && !handledNew) {
    setHandledNew(true);
    setTunnel({ kind: "wire" });
  } else if (!wantsNew && handledNew) {
    setHandledNew(false);
  }
  useEffect(() => {
    if (!wantsNew) return;
    const next = new URLSearchParams(params.toString());
    next.delete("nouveau");
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  }, [wantsNew, params, pathname, router]);

  const banking = db.banking;
  const wires = banking?.wires ?? [];
  const history = wires
    .filter((w) => HISTORY_STATUSES.includes(w.status))
    .sort((a, b) => Date.parse(b.executionDate) - Date.parse(a.executionDate));
  const upcoming = wires
    .filter((w) => w.status === "UPCOMING")
    .sort((a, b) => Date.parse(a.executionDate) - Date.parse(b.executionDate) || a.id.localeCompare(b.id));
  const beneficiaries = [...(banking?.beneficiaries ?? [])].sort(byName);
  const selected = wires.find((w) => w.id === selectedId && w.status !== "CANCELED") ?? null;

  const newWire = (beneficiary?: Beneficiary) => setTunnel({ kind: "wire", beneficiary });
  const newBeneficiary = () => setTunnel({ kind: "beneficiary" });
  const wireDone = (type: WireType) => {
    setTunnel(null);
    const target: TransfersView = type === "INSTANT" || type === "STANDARD" ? "historique" : "a-venir";
    if (target !== view) setView(target);
  };
  const beneficiaryDone = () => {
    setTunnel(null);
    if (view !== "beneficiaires") setView("beneficiaires");
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Une seule rangée d'onglets dans la page (ceux du compte) : les vues Virements sont des filtres en pastilles,
          comme sur Transactions. « Effectuer un virement » vit dans la barre du haut, toujours visible : pas de doublon ici. */}
      <div className="flex min-h-9 items-center gap-4">
        <Chips legend="Afficher les virements" options={TABS.map((t) => ({ value: t.id, label: t.label }))} value={view} onChange={setView} />
        {view === "beneficiaires" && beneficiaries.length > 0 && (
          <Button variant="secondary" size="sm" iconLeft={<Plus />} className="ml-auto" onClick={newBeneficiary}>
            Nouveau bénéficiaire
          </Button>
        )}
      </div>

      {view === "historique" &&
        (history.length ? <HistoryTable wires={history} onSelect={setSelectedId} /> : <HistoryEmpty onNewWire={() => newWire()} />)}

      {view === "a-venir" &&
        (upcoming.length ? <UpcomingTable wires={upcoming} onSelect={setSelectedId} /> : <UpcomingEmpty onNewWire={() => newWire()} />)}

      {view === "beneficiaires" &&
        (beneficiaries.length ? (
          <BeneficiariesTable beneficiaries={beneficiaries} onWire={newWire} />
        ) : (
          <BeneficiariesEmpty onNewBeneficiary={newBeneficiary} />
        ))}

      <WirePanel wire={selected} onClose={() => setSelectedId(null)} />

      {tunnel?.kind === "wire" && (
        <WireTunnel initialBeneficiary={tunnel.beneficiary} onClose={() => setTunnel(null)} onDone={wireDone} />
      )}
      {tunnel?.kind === "beneficiary" && (
        <BeneficiaryTunnel onClose={() => setTunnel(null)} onCreated={beneficiaryDone} />
      )}
    </div>
  );
}
