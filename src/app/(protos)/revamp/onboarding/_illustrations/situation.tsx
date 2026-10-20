// Illustration de l'écran 3.4 Où en êtes-vous ?, groupe 237:114829 : export haute définition (WebP) de la maquette Figma « Redesign », fourni par Romain le 2026-10-19.
// Image unique plutôt que collage refait à la main : rendu identique au Figma. Centrée dans l'emplacement 592 × 672
// (CadreIllustration la met à l'échelle), elle entre en montant (ob-monte).
export function IllustrationSituation() {
  return (
    <div className="flex size-full items-center justify-center">
      {/* eslint-disable-next-line @next/next/no-img-element -- illustration exportée du Figma */}
      <img
        // lazy : sous 1024 px le panneau est masqué, l'image ne se charge pas.
        loading="lazy"
        src="/protos/onboarding/illustrations/situation.webp"
        width={573}
        height={672}
        alt="N°1. Facturation électronique 100 % gratuite. Notes : Google 4,9 sur 5, Trustpilot 4,5 sur 5, App Store 4,7 sur 5, Google Play 4,7 sur 5."
        className="ob-monte max-w-none"
      />
    </div>
  );
}
