import { redirect } from "next/navigation";
import { lien } from "./_lib/ecrans";

// Le parcours commence à l'inscription (specs 3.1).
export default function OnboardingProto() {
  redirect(lien("inscription"));
}
