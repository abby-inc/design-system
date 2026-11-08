import { redirect } from "next/navigation";

// Ancienne adresse : les articles sont désormais un onglet de Facturation.
export default function Page() {
  redirect("/nouvelle-nav/facturation?onglet=articles");
}
