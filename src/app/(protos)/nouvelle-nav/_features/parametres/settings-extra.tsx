"use client";

import { useState, type ComponentType } from "react";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectItem } from "@/components/ui/select";
import { CATEGORY_TREE } from "../../_data/categories";
import { URSSAF_RATES } from "../../_data/selectors";
import { actions, useDb } from "../../_data/store";
import type { TaxProfile } from "../../_data/types";
import { Chips } from "../../_ui/chips";
import { UrssafConnect } from "../declarations/declaration-shared";
import { ACCOUNT_SECTIONS } from "./settings-account";
import { Block } from "./settings-section";

/** Comptabilité et déclarations : ce qui règle les calculs d'Abby (cotisations, TVA, chiffre d'affaires). */
function AccountingSettings() {
  const db = useDb();
  const [t, setT] = useState<TaxProfile>(db.tax);
  const [newCat, setNewCat] = useState("");
  const [connect, setConnect] = useState(false);
  const set = <K extends keyof TaxProfile>(k: K, v: TaxProfile[K]) => setT((x) => ({ ...x, [k]: v }));
  const reel = db.company?.vatRegime === "reel";

  return (
    <>
      <Block title="Régime et activité" description="Votre régime fiscal et social fixe le taux de vos cotisations.">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Régime">
            <Select value={t.regime} onValueChange={(v) => set("regime", v as TaxProfile["regime"])}>
              <SelectItem value="micro">Micro-entreprise</SelectItem>
              <SelectItem value="reel">Régime réel</SelectItem>
            </Select>
          </Field>
          <Field label="Activité principale">
            <Select value={t.activity} onValueChange={(v) => set("activity", v as TaxProfile["activity"])}>
              {(Object.keys(URSSAF_RATES) as TaxProfile["activity"][]).map((a) => (
                <SelectItem key={a} value={a}>
                  {URSSAF_RATES[a].label}
                </SelectItem>
              ))}
            </Select>
          </Field>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-label-md text-foreground">Déclaration URSSAF</p>
          <Chips
            legend="Périodicité URSSAF"
            options={[
              { value: "mensuelle", label: "Mensuelle" },
              { value: "trimestrielle", label: "Trimestrielle" },
            ]}
            value={t.urssafPeriod}
            onChange={(v) => set("urssafPeriod", v as TaxProfile["urssafPeriod"])}
          />
        </div>
        <label className="flex items-center gap-3 text-body-sm text-foreground">
          <input type="checkbox" className="size-4 accent-primary" checked={t.acre} onChange={(e) => set("acre", e.target.checked)} />
          Je bénéficie de l’ACRE (taux réduit la première année)
        </label>
        <label className="flex items-center gap-3 text-body-sm text-foreground">
          <input type="checkbox" className="size-4 accent-primary" checked={t.versementLiberatoire} onChange={(e) => set("versementLiberatoire", e.target.checked)} />
          J’ai opté pour le versement libératoire de l’impôt sur le revenu
        </label>
        <Field label="Chiffre d’affaires déclaré à partir de" hint="Les encaissements sur vos comptes, ou les factures marquées payées.">
          <Select value={t.revenueSource} onValueChange={(v) => set("revenueSource", v as TaxProfile["revenueSource"])}>
            <SelectItem value="banque">Mes comptes (encaissements)</SelectItem>
            <SelectItem value="factures">Mes factures payées</SelectItem>
          </Select>
        </Field>
        <Button className="self-start" onClick={() => actions.updateTax(t)}>
          Enregistrer
        </Button>
      </Block>

      <Block title="TVA" description={reel ? "Votre régime de TVA règle la déclaration préparée par Abby." : "Vous êtes en franchise de TVA (modifiable dans Entreprise)."}>
        {reel ? (
          <>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Périodicité">
                <Select value={t.vatPeriod} onValueChange={(v) => set("vatPeriod", v as TaxProfile["vatPeriod"])}>
                  <SelectItem value="mensuelle">Mensuelle</SelectItem>
                  <SelectItem value="trimestrielle">Trimestrielle</SelectItem>
                  <SelectItem value="annuelle">Annuelle (CA12)</SelectItem>
                </Select>
              </Field>
              <Field label="Exigibilité">
                <Select value={t.vatMethod} onValueChange={(v) => set("vatMethod", v as TaxProfile["vatMethod"])}>
                  <SelectItem value="encaissements">Sur les encaissements (services)</SelectItem>
                  <SelectItem value="debits">Sur les débits (ventes)</SelectItem>
                </Select>
              </Field>
            </div>
            <Button className="self-start" onClick={() => actions.updateTax(t)}>
              Enregistrer
            </Button>
          </>
        ) : null}
      </Block>

      <Block
        title="Compte URSSAF"
        badge={
          db.tax.urssafConnected ? (
            <Badge variant="soft" tone="success" size="sm">
              Connecté
            </Badge>
          ) : undefined
        }
        description="Pour qu’Abby prépare, déclare et paie vos cotisations. Vos déclarations arrivent dans la Boîte de réception quand elles sont prêtes."
      >
        {db.tax.urssafConnected ? (
          <div className="flex items-center gap-3">
            <p className="text-body-sm text-muted-foreground">Mandat de prélèvement {db.tax.sepaMandate ? "actif" : "non signé"}.</p>
            <Button variant="outline" size="sm" tone="destructive" onClick={() => actions.updateTax({ urssafConnected: false, sepaMandate: false }, "Compte URSSAF déconnecté")}>
              Déconnecter
            </Button>
          </div>
        ) : (
          <Button className="self-start" onClick={() => setConnect(true)}>
            Connecter mon compte URSSAF
          </Button>
        )}
      </Block>

      {connect && <UrssafConnect onClose={() => setConnect(false)} />}
      <Block title="Plan comptable" description="Les catégories proposées sur vos transactions. Ajoutez les vôtres ; Abby retient vos choix, sans règle à écrire.">
        <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-body-sm">
          {CATEGORY_TREE.pro.map((g) => (
            <div key={g.id} className="flex flex-col gap-1">
              <p className="text-label-md text-foreground">{g.label}</p>
              <p className="text-muted-foreground">{g.items.join(" · ")}</p>
            </div>
          ))}
        </div>
        {db.tax.customCategories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {db.tax.customCategories.map((c) => (
              <Badge key={c} variant="soft" size="sm">
                {c}
              </Badge>
            ))}
          </div>
        )}
        <div className="flex items-end gap-2">
          <div className="w-80">
            <Field label="Nouvelle catégorie">
              <Input value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="Sous-traitance" />
            </Field>
          </div>
          <Button
            variant="secondary"
            iconLeft={<Plus />}
            disabled={!newCat.trim()}
            onClick={async () => {
              const ok = await actions.updateTax({ customCategories: [...db.tax.customCategories, newCat.trim()] }, "Catégorie ajoutée");
              if (ok) setNewCat("");
            }}
          >
            Ajouter
          </Button>
        </div>
      </Block>
    </>
  );
}

/** Les pages de paramètres des étapes suivantes, enregistrées ici. */
export const EXTRA_SECTIONS: Record<string, ComponentType | undefined> = {
  comptabilite: AccountingSettings,
  ...ACCOUNT_SECTIONS,
};
