// Espace des protos, à côté de la doc : pas de sidebar. Chaque proto porte sa propre barre d'outils
// (retour au design system, plateforme, thème), pour que l'écran du proto prenne toute la place.
export default function ProtosLayout({ children }: LayoutProps<"/">) {
  return <div className="flex flex-1 flex-col">{children}</div>;
}
