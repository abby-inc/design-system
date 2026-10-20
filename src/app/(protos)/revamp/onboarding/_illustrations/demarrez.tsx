// Illustration de l'écran 3.1 Démarrez maintenant, slot I90:5440;4156:2073 : export haute définition (WebP) de la maquette Figma « Redesign », fourni par Romain le 2026-10-19.
// Image unique plutôt que collage refait à la main : rendu identique au Figma. Centrée dans l'emplacement 592 × 672
// (CadreIllustration la met à l'échelle), elle entre en montant (ob-monte).
export function IllustrationDemarrez() {
  return (
    <div className="flex size-full items-center justify-center">
      {/* eslint-disable-next-line @next/next/no-img-element -- illustration exportée du Figma */}
      <img
        // lazy : sous 1024 px le panneau est masqué, l'image ne se charge pas.
        loading="lazy"
        src="/protos/onboarding/illustrations/demarrez.webp"
        width={592}
        height={672}
        alt="Facturation électronique 100 % gratuite. Notes : Google 4,9 sur 5, Trustpilot 4,5 sur 5, App Store 4,7 sur 5, Google Play 4,7 sur 5. Une facture avec ses relances, et le logo Plateforme agréée de facturation électronique."
        className="ob-monte max-w-none"
      />
    </div>
  );
}
