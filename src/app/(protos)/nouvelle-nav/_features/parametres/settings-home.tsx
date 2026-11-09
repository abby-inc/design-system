"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Building2,
  Calculator,
  CreditCard,
  FileText,
  Gift,
  Inbox,
  KeyRound,
  Landmark,
  LifeBuoy,
  Plug,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
} from "lucide-react";
import { missingForRealBilling } from "../../_data/selectors";
import { useDb } from "../../_data/store";
import { routes } from "../../_layout/routes";

export type SettingsSection =
  | "entreprise"
  | "facturation"
  | "facturation-electronique"
  | "comptabilite"
  | "banques"
  | "profil"
  | "securite"
  | "notifications"
  | "abonnement"
  | "equipe"
  | "integrations"
  | "parrainage"
  | "aide"
  | "experimental"
  | "intelligence";

/**
 * Les paramètres, rangés par famille. Quand on entre dans les paramètres, ce menu remplace le menu latéral de l'app
 * (lien « Retour à l'app » en tête) : une seule navigation à l'écran, jamais deux menus côte à côte.
 */
export const SETTINGS: { group: string; items: { id: SettingsSection; label: string; description: string; icon: ReactNode }[] }[] = [
  {
    group: "Mon compte",
    items: [
      { id: "profil", label: "Profil", description: "Nom, e-mail, téléphone", icon: <UserRound /> },
      { id: "securite", label: "Sécurité", description: "Mot de passe, double authentification, connexions", icon: <ShieldCheck /> },
      { id: "notifications", label: "Notifications", description: "Ce qui vous est envoyé, et où", icon: <Bell /> },
    ],
  },
  {
    group: "Entreprise",
    items: [
      { id: "entreprise", label: "Informations légales", description: "Identité, statut, adresse, TVA", icon: <Building2 /> },
      { id: "equipe", label: "Équipe et expert-comptable", description: "Collaborateurs, accès comptable", icon: <Users /> },
      { id: "abonnement", label: "Abonnement", description: "Offre, paiement, factures Abby", icon: <CreditCard /> },
    ],
  },
  {
    group: "Facturation",
    items: [
      { id: "facturation", label: "Documents et paiement", description: "Numérotation, mentions, apparence, e-mails, relances, paiement en ligne", icon: <FileText /> },
      { id: "facturation-electronique", label: "Facturation électronique", description: "Mandat, annuaire, réception", icon: <Inbox /> },
    ],
  },
  {
    group: "Banque et comptabilité",
    items: [
      { id: "banques", label: "Banques et compte pro", description: "Banques connectées, compte pro, clôture", icon: <Landmark /> },
      { id: "comptabilite", label: "Comptabilité et déclarations", description: "Régime, TVA, cotisations, URSSAF, plan comptable", icon: <Calculator /> },
    ],
  },
  {
    group: "Outils",
    items: [
      { id: "intelligence", label: "Abby Intelligence", description: "L’assistant qui répond et agit pour vous", icon: <Sparkles /> },
      { id: "integrations", label: "Intégrations et API", description: "Applications connectées, clés API, assistants IA", icon: <Plug /> },
      { id: "experimental", label: "Avant-première", description: "Essayez ce qui arrive", icon: <KeyRound /> },
    ],
  },
  {
    group: "Assistance",
    items: [
      { id: "aide", label: "Aide et ressources", description: "Centre d’aide, chat, assistance juridique", icon: <LifeBuoy /> },
      { id: "parrainage", label: "Parrainage", description: "Invitez, gagnez des mois offerts", icon: <Gift /> },
    ],
  },
];

export const settingsHref = (id: SettingsSection) => `${routes.parametres}/${id}`;
export const settingsItem = (id: SettingsSection) => {
  for (const g of SETTINGS) {
    const item = g.items.find((i) => i.id === id);
    if (item) return { ...item, group: g.group };
  }
  return undefined;
};

/** Ce qui attend dans une section (affiché en pastille dans le menu des paramètres). */
export function useSettingsFlags(): Partial<Record<SettingsSection, string>> {
  const db = useDb();
  const missing = missingForRealBilling(db.company).length;
  return {
    entreprise: missing ? `${missing} à compléter` : undefined,
    "facturation-electronique": db.einvoicing.mandate !== "signed" ? "À activer" : undefined,
  };
}

/** /parametres ouvre directement la première section : le menu des paramètres suffit pour s'orienter. */
export function SettingsHome() {
  const router = useRouter();
  useEffect(() => {
    router.replace(settingsHref(SETTINGS[0].items[0].id));
  }, [router]);
  return null;
}
