"use client";

import Link from "next/link";
import type { ReactNode } from "react";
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
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardLink, CardTitle } from "@/components/ui/card";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { missingForRealBilling } from "../../_data/selectors";
import { useDb } from "../../_data/store";
import { routes } from "../../_layout/routes";
import { ProtoPage, ProtoTopBar } from "../../_layout/top-bar";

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

export const SETTINGS: { group: string; items: { id: SettingsSection; label: string; description: string; icon: ReactNode }[] }[] = [
  {
    group: "Votre entreprise",
    items: [
      { id: "entreprise", label: "Entreprise", description: "Identité, statut, adresse, TVA", icon: <Building2 /> },
      { id: "facturation", label: "Facturation", description: "Numérotation, mentions, apparence, e-mails, relances, paiement en ligne", icon: <FileText /> },
      { id: "facturation-electronique", label: "Facturation électronique", description: "Mandat, annuaire, réception", icon: <Inbox /> },
      { id: "comptabilite", label: "Comptabilité et déclarations", description: "Régime, TVA, cotisations, URSSAF, plan comptable", icon: <Calculator /> },
      { id: "banques", label: "Banques et compte pro", description: "Banques connectées, compte pro, clôture", icon: <Landmark /> },
    ],
  },
  {
    group: "Votre compte",
    items: [
      { id: "profil", label: "Profil", description: "Nom, e-mail, téléphone", icon: <UserRound /> },
      { id: "securite", label: "Sécurité", description: "Mot de passe, double authentification, connexions", icon: <ShieldCheck /> },
      { id: "notifications", label: "Notifications", description: "Ce qui vous est envoyé, et où", icon: <Bell /> },
      { id: "abonnement", label: "Abonnement", description: "Offre, paiement, factures Abby", icon: <CreditCard /> },
      { id: "equipe", label: "Équipe et expert-comptable", description: "Collaborateurs, accès comptable", icon: <Users /> },
    ],
  },
  {
    group: "Aller plus loin",
    items: [
      { id: "integrations", label: "Intégrations et API", description: "Applications connectées, clés API, assistants IA", icon: <Plug /> },
      { id: "intelligence", label: "Abby Intelligence", description: "L’assistant qui répond et agit pour vous", icon: <Sparkles /> },
      { id: "parrainage", label: "Parrainage", description: "Invitez, gagnez des mois offerts", icon: <Gift /> },
      { id: "aide", label: "Aide et ressources", description: "Centre d’aide, chat, assistance juridique", icon: <LifeBuoy /> },
      { id: "experimental", label: "Fonctionnalités en avant-première", description: "Essayez ce qui arrive", icon: <KeyRound /> },
    ],
  },
];

/**
 * Accueil des paramètres : des cartes regroupées par thème. Chaque carte ouvre sa page, avec une flèche retour :
 * pas de deuxième menu à côté du menu principal.
 */
export function SettingsHome() {
  const db = useDb();
  const missing = missingForRealBilling(db.company).length;
  const flags: Partial<Record<SettingsSection, string>> = {
    entreprise: missing ? `${missing} à compléter` : undefined,
    "facturation-electronique": db.einvoicing.mandate !== "signed" ? "À activer" : undefined,
  };
  return (
    <>
      <ProtoTopBar title="Paramètres" />
      <ProtoPage className="gap-8">
        {SETTINGS.map((g) => (
          <section key={g.group} className="flex flex-col gap-3">
            <h2 className="text-label-md text-muted-foreground">{g.group}</h2>
            <div className="grid grid-cols-3 gap-4">
              {g.items.map((it) => (
                <Card key={it.id}>
                  <CardHeader className="gap-y-2">
                    <div className="flex items-center gap-3">
                      <DecorativeIcon icon={it.icon} tone="neutral" />
                      {flags[it.id] && (
                        <Badge variant="soft" tone="warning" size="sm" className="ml-auto">
                          {flags[it.id]}
                        </Badge>
                      )}
                    </div>
                    <CardTitle>
                      <CardLink asChild>
                        <Link href={`${routes.parametres}/${it.id}`}>{it.label}</Link>
                      </CardLink>
                    </CardTitle>
                    <CardDescription>{it.description}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </section>
        ))}
      </ProtoPage>
    </>
  );
}
