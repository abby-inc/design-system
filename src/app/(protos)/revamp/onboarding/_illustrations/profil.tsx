// Illustration de l'écran 3.3 Faisons connaissance, groupe 237:114659 : export haute définition (WebP) de la maquette Figma « Redesign », fourni par Romain le 2026-10-19.
// Image unique plutôt que collage refait à la main : rendu identique au Figma. Centrée dans l'emplacement 592 × 672
// (CadreIllustration la met à l'échelle), elle entre en montant (ob-monte).
export function IllustrationProfil() {
  return (
    <div className="flex size-full items-center justify-center">
      {/* eslint-disable-next-line @next/next/no-img-element -- illustration exportée du Figma */}
      <img
        // lazy : sous 1024 px le panneau est masqué, l'image ne se charge pas.
        loading="lazy"
        src="/protos/onboarding/illustrations/profil.webp"
        width={520}
        height={544}
        alt="« J’utilise Abby depuis quelque temps et je trouve la plateforme simple, intuitive et efficace. » Mathilde Durant, auto-entrepreneur."
        className="ob-monte max-w-none"
      />
    </div>
  );
}
