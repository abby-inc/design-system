"use client";

import { useParams } from "next/navigation";
import { SettingsPage } from "../../_features/parametres/settings-section";
import type { SettingsSection } from "../../_features/parametres/settings-home";

export default function Page() {
  const { section } = useParams<{ section: string }>();
  return <SettingsPage section={section as SettingsSection} />;
}
