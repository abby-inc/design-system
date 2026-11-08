"use client";

import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { normalizeIban } from "../../../_backend/banking";
import { ApiError } from "../../../_backend/client";
import { actions, toast, useDb } from "../../../_data/store";
import { ProtoTunnel } from "../../../_ui/tunnel";
import { requestConsent } from "../consent";
import { BeneficiaryFields, fieldErrors, validateBeneficiary, type BeneficiaryErrors } from "./beneficiary-fields";

const DUPLICATE = "Ce bénéficiaire existe déjà. Cet IBAN est déjà enregistré dans vos bénéficiaires.";
const OWN_ACCOUNT = "Vous ne pouvez pas vous faire un virement vers ce compte pro";
const VOP_RISK = "Sans correction, un virement vers ce compte pourrait être impossible à récupérer";

/** Résultat de la Verification of Payee : bannière non bloquante sous le champ Nom (D-11855). */
type Vop = { suggestion?: string } | null;

/**
 * Tunnel plein écran « Créer un bénéficiaire » (§ 5, D-11854, D-11855). Validation locale, puis vérification du
 * nom (VoP) avant le consentement Swan, comme dans la spec. Avec une bannière affichée, un nouveau clic sur
 * « Continuer » passe outre ; ensuite seulement vient le consentement, puis la création.
 */
export function BeneficiaryTunnel({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const db = useDb();
  const [name, setName] = useState("");
  const [iban, setIban] = useState("");
  const [errors, setErrors] = useState<BeneficiaryErrors>({});
  const [vop, setVop] = useState<Vop>(null);
  const [sending, setSending] = useState(false);

  const submit = async () => {
    const local = validateBeneficiary(name, iban);
    const normalized = normalizeIban(iban);
    if (!local.iban && db.banking?.beneficiaries.some((b) => b.iban === normalized)) local.iban = DUPLICATE;
    if (!local.iban && normalized === normalizeIban(db.accounts.find((a) => a.type === "pro")?.iban ?? "")) local.iban = OWN_ACCOUNT;
    setErrors(local);
    if (local.name || local.iban) return;

    setSending(true);
    // 1. VoP, tant qu'aucune bannière n'est affichée : un écart de nom s'affiche avant tout consentement.
    if (vop === null) {
      try {
        await actions.banking.createBeneficiary({ name: name.trim(), iban: normalized, verifyOnly: true });
      } catch (e) {
        setSending(false);
        if (!(e instanceof ApiError)) return toast("Une erreur est survenue, veuillez réessayer", "destructive");
        if (e.code === "beneficiary.name_mismatch") {
          const s = e.data?.suggestion;
          return setVop({ suggestion: typeof s === "string" ? s : undefined });
        }
        if (e.code === "beneficiary.name_no_match" || e.code === "beneficiary.verification_unavailable") return setVop({});
        if (e.code === "validation") return setErrors(fieldErrors(e.data));
        if (e.code === "beneficiary.duplicate" || e.code === "beneficiary.is_own_account") return setErrors({ iban: e.message });
        return toast(e.message, "destructive");
      }
    }
    // 2. Consentement Swan, puis création (le nom a été vérifié ou l'utilisateur a passé outre).
    const ok = await requestConsent(`Ajouter le bénéficiaire ${name.trim()}`);
    if (!ok) {
      setSending(false);
      toast("Le bénéficiaire n'a pas pu être ajouté, veuillez recommencer", "destructive");
      return;
    }
    try {
      await actions.banking.createBeneficiary({ name: name.trim(), iban: normalized, force: true });
      toast("Le bénéficiaire a été ajouté");
      onCreated();
    } catch (e) {
      setSending(false);
      if (!(e instanceof ApiError)) return toast("Une erreur est survenue, veuillez réessayer", "destructive");
      if (e.code === "beneficiary.name_mismatch") {
        const s = e.data?.suggestion;
        return setVop({ suggestion: typeof s === "string" ? s : undefined });
      }
      if (e.code === "beneficiary.name_no_match" || e.code === "beneficiary.verification_unavailable") return setVop({});
      if (e.code === "validation") return setErrors(fieldErrors(e.data));
      if (e.code === "beneficiary.duplicate" || e.code === "beneficiary.is_own_account") return setErrors({ iban: e.message });
      toast(e.message, "destructive");
    }
  };

  const notice = vop && (
    <Alert
      tone="warning"
      layout="stacked"
      title="Le nom est légèrement différent"
      description={vop.suggestion ? `La banque indique ce titulaire : ${vop.suggestion}. ${VOP_RISK}` : VOP_RISK}
      action={
        vop.suggestion && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setName(vop.suggestion!);
              setVop(null);
            }}
          >
            {`Utiliser "${vop.suggestion}"`}
          </Button>
        )
      }
    />
  );

  return (
    <ProtoTunnel open title="Créer un bénéficiaire" onBack={onClose} onClose={onClose} locked={sending}>
      <form
        className="flex flex-col gap-6"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <BeneficiaryFields
          name={name}
          iban={iban}
          errors={errors}
          disabled={sending}
          nameNotice={notice}
          onName={(v) => {
            setName(v);
            setVop(null);
            setErrors((x) => ({ ...x, name: undefined }));
          }}
          onIban={(v) => {
            setIban(v);
            setVop(null);
            setErrors((x) => ({ ...x, iban: undefined }));
          }}
        />
        <div className="flex justify-end">
          <Button type="submit" loading={sending}>
            Continuer
          </Button>
        </div>
      </form>
    </ProtoTunnel>
  );
}
