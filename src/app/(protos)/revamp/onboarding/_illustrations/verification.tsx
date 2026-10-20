// Illustration de l'écran 3.2 Vérifiez votre adresse e-mail, slot I334:82234;4156:2073 : export haute définition (WebP) de la maquette Figma « Redesign », fourni par Romain le 2026-10-19.
// Image unique plutôt que collage refait à la main : rendu identique au Figma. Centrée dans l'emplacement 592 × 672
// (CadreIllustration la met à l'échelle), elle entre en montant (ob-monte).
export function IllustrationVerification() {
  return (
    <div className="flex size-full items-center justify-center">
      {/* eslint-disable-next-line @next/next/no-img-element -- illustration exportée du Figma */}
      <img
        // lazy : sous 1024 px le panneau est masqué, l'image ne se charge pas.
        loading="lazy"
        src="/protos/onboarding/illustrations/verification.webp"
        width={592}
        height={672}
        alt=""
        className="ob-monte max-w-none"
      />
    </div>
  );
}
