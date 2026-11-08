import { redirect } from "next/navigation";

// Ancienne adresse : les clients sont désormais un onglet de Facturation.
export default function Page() {
  redirect("/nouvelle-nav/facturation?onglet=clients");
}
