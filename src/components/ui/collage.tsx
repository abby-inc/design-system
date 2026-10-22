import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { COLLAGE_WIDTH, CollageFrame } from "@/components/ui/collage-frame";
import { Picto } from "@/components/ui/picto";
import { SocialIcon } from "@/components/ui/social-icon";
import { cn } from "@/lib/utils";

// Collages de l'onboarding (maquette Figma « Redesign », page Onboarding · Web), refaits en composants (décision du
// 22/10) : texte réel, cartes en card, tout suit le thème. Chaque collage est composé à taille fixe (592 × 672,
// l'emplacement du Figma) et mis à l'échelle de son conteneur, centré, jamais rogné. Positions et tailles en px
// mesurées sur les exports du Figma : c'est un dessin, pas une mise en page qui s'adapte.
// Écarts assumés, faute d'asset : photos de personnes en avatars à initiales, logo « Plateforme agréée » découpé
// de l'export (à remplacer par le fichier officiel), étoile Trustpilot en icône Lucide.

export const COLLAGES = ["demarrez", "situation", "verification", "profil"] as const;
export type CollageName = (typeof COLLAGES)[number];

export { COLLAGE_HEIGHT, COLLAGE_WIDTH } from "@/components/ui/collage-frame";

const NBSP = " "; // espace fine insécable : « 100 % », « 8 400 € »

/** Texte lu par les lecteurs d'écran, par collage. */
const COLLAGE_ALT: Record<CollageName, string> = {
  demarrez:
    "Facturation électronique 100 % gratuite. Notes : Google 4,9 sur 5, Trustpilot 4,5 sur 5, App Store 4,7 sur 5, Google Play 4,7 sur 5. Une facture avec ses relances, et le logo Plateforme agréée de facturation électronique.",
  situation:
    "N°1. Facturation électronique 100 % gratuite. Notes : Google 4,9 sur 5, Trustpilot 4,5 sur 5, App Store 4,7 sur 5, Google Play 4,7 sur 5.",
  verification: "Des cartes de profils d'entrepreneurs, avec leur statut : EURL, SAS, auto-entrepreneur.",
  profil:
    "« J'utilise Abby depuis quelque temps et je trouve la plateforme simple, intuitive et efficace. » Mathilde Durant, auto-entrepreneur.",
};

type CollageProps = Omit<ComponentProps<"div">, "children"> & {
  name: CollageName;
  /** Texte lu par les lecteurs d'écran. Par défaut, le contenu du collage ; vide : décoratif. */
  alt?: string;
};

/**
 * Collage d'illustration : un visuel composé (titre, notes, cartes) pour le panneau illustration d'un écran
 * d'onboarding. Remplit la largeur de son conteneur au ratio 592 × 672, ou toute sa place avec size-full ;
 * le dessin se met à l'échelle sans être rogné. À poser sur le fond illustration.
 */
export function Collage({ name, alt = COLLAGE_ALT[name], ...props }: CollageProps) {
  const Art = ART[name];
  return (
    <CollageFrame data-slot="collage" alt={alt} {...props}>
      <Art />
    </CollageFrame>
  );
}

/* ---------- Pièces communes ---------- */

/** Position absolue dans le dessin, en px du Figma. */
function at(x: number, y: number, extra?: CSSProperties): CSSProperties {
  return { position: "absolute", left: x, top: y, ...extra };
}

const AVATAR_TONES = {
  highlight: "bg-highlight text-highlight-foreground",
  info: "bg-info-soft text-info-soft-foreground",
  success: "bg-success-soft text-success-soft-foreground",
  warning: "bg-warning-soft text-warning-soft-foreground",
  neutral: "bg-primary text-primary-foreground",
} as const;
type AvatarTone = keyof typeof AVATAR_TONES;

/**
 * Vignette de personne, à la place des photos du Figma (pas d'asset) : initiales sur une teinte. Le rayon et la
 * taille du texte suivent le côté.
 */
function Avatar({
  initials,
  size,
  tone,
  className,
  style,
}: {
  initials: string;
  size: number;
  tone: AvatarTone;
  className?: string;
  style?: CSSProperties;
}) {
  const shape =
    size >= 120
      ? "rounded-3xl text-display-lg"
      : size >= 88
        ? "rounded-3xl text-heading-lg"
        : size >= 64
          ? "rounded-2xl text-heading-md"
          : size >= 50
            ? "rounded-2xl text-label-xl"
            : "rounded-lg text-label-md";
  return (
    <span
      className={cn("flex shrink-0 items-center justify-center", shape, AVATAR_TONES[tone], className)}
      style={{ width: size, height: size, ...style }}
    >
      {initials}
    </span>
  );
}

const RATINGS: { label: string; score: string; icon: (size: number) => ReactNode }[] = [
  { label: "Google", score: "4,9/5", icon: (size) => <SocialIcon name="Google Colors" size={size} alt="" /> },
  {
    label: "Trustpilot",
    score: "4,5/5",
    icon: (size) => <Star aria-hidden className="fill-current text-success" style={{ width: size, height: size }} />,
  },
  { label: "App Store", score: "4,7/5", icon: (size) => <SocialIcon name="Apple" size={size} alt="" /> },
  { label: "Google Play", score: "4,7/5", icon: (size) => <SocialIcon name="Google Play" size={size} alt="" /> },
];

/** Notes des stores et avis : une pastille Badge outline par note, sur une ligne. */
function Ratings({ size, className, style }: { size: "lg" | "md"; className?: string; style?: CSSProperties }) {
  return (
    <ul className={cn("flex items-center justify-center gap-4", className)} style={style}>
      {RATINGS.map((rating) => (
        <li key={rating.label}>
          {/* lg : la pastille du Figma sous le grand titre, au texte plus grand que Badge md (label-md). */}
          <Badge
            variant="outline"
            iconLeft={rating.icon(size === "lg" ? 18 : 14)}
            className={size === "lg" ? "gap-2 px-4 text-label-md [&_svg]:size-4.5" : "gap-1.5"}
          >
            {rating.score}
          </Badge>
        </li>
      ))}
    </ul>
  );
}

/** Titre de marque des collages. */
function BrandTitle({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <p className={cn("text-center", className)} style={style}>
      Facturation électronique
      <br />
      100{NBSP}% gratuite
    </p>
  );
}

/** Badge fluo du statut juridique : la teinte des collages du Figma, lue dans le rôle illustration-fluo. */
function StatusBadge({ children, size }: { children: ReactNode; size: "sm" | "md" }) {
  return (
    <Badge size={size} className="bg-illustration-fluo text-illustration-line">
      {children}
    </Badge>
  );
}

/** Ombre des cartes posées sur le dessin (le Figma les fait flotter). La bordure de Card les détache en sombre. */
const floating = "shadow-xl";

/* ---------- 3.1 Démarrez maintenant ---------- */

const INVOICE_LINES = [
  ["Création logo", "1", `900${NBSP}€`, "20 %", `1${NBSP}080${NBSP}€`],
  ["Carte de visite", "3", `75${NBSP}€`, "20 %", `270${NBSP}€`],
  ["Refonte du site web", "1", `7${NBSP}000${NBSP}€`, "20 %", `8${NBSP}400${NBSP}€`],
];

const REMINDERS = [
  { label: "Relance N°1", done: true },
  { label: "Relance N°2", done: true },
  { label: "Facture", done: false },
];

function Demarrez() {
  return (
    <>
      <BrandTitle className="text-display-lg" style={at(0, 62, { width: COLLAGE_WIDTH })} />
      <Ratings size="lg" style={at(0, 186, { width: COLLAGE_WIDTH })} />

      {/* Facture : déborde du bas du dessin, comme le Figma. */}
      <Card className={floating} style={at(97, 313, { width: 395, height: 420 })}>
        <p className="absolute top-8 left-8 text-heading-md">Facture n°{NBSP}123</p>
        {/* Texte de la facture, en lignes grisées. */}
        <span className="absolute top-22 left-21 h-2 w-12 rounded-full bg-muted" />
        <span className="absolute top-26 left-21 h-2 w-24 rounded-full bg-muted" />
        <span className="absolute top-22 left-37 h-2 w-16 rounded-full bg-muted" />
        <span className="absolute top-26 left-37 h-2 w-21 rounded-full bg-muted" />
        <span className="absolute top-32 left-37 h-2 w-16 rounded-full bg-muted" />
        <span className="absolute top-35 left-37 h-2 w-16 rounded-full bg-muted" />
        <span className="absolute top-38 left-37 h-2 w-16 rounded-full bg-muted" />
        <table className="absolute top-47 left-7 w-84 text-body-xs whitespace-nowrap">
          <thead className="text-label-sm">
            <tr className="h-8 text-right *:font-semibold">
              <th className="w-36 text-left" />
              <th className="w-9 text-left">Qté</th>
              <th className="w-20 text-left">Prix Unit HT</th>
              <th className="w-10 text-left">TVA</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {INVOICE_LINES.map(([label, quantity, price, vat, total]) => (
              <tr key={label} className="h-10.5 border-t border-border">
                <td>{label}</td>
                <td>{quantity}</td>
                <td>{price}</td>
                <td>{vat}</td>
                <td className="text-right">{total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {/* Frise des relances. */}
      <Card className={floating} style={at(24, 399, { width: 157, height: 183 })}>
        <ol className="absolute top-8 left-6 flex flex-col gap-10">
          {REMINDERS.map((reminder, index) => (
            <li key={reminder.label} className="relative flex items-center gap-6">
              {index < REMINDERS.length - 1 && (
                <span
                  className={cn(
                    "absolute top-3 left-1.25 h-14 w-0.5",
                    REMINDERS[index + 1].done ? "bg-highlight" : "bg-border",
                  )}
                />
              )}
              <span className={cn("size-3 shrink-0 rounded-full", reminder.done ? "bg-foreground" : "bg-border")} />
              <span className={cn("text-label-md", !reminder.done && "text-muted-foreground")}>
                {reminder.label}
              </span>
            </li>
          ))}
        </ol>
      </Card>

      <Avatar initials="MD" size={92} tone="highlight" className={floating} style={at(455, 268)} />

      {/* Logo officiel de l'État : image, sur son fond blanc, jamais redessiné. */}
      <Card className={cn(floating, "inset-ring-0")} style={at(357, 395, { width: 203, height: 90 })}>
        {/* eslint-disable-next-line @next/next/no-img-element -- logo officiel, taille fixe */}
        <img src="/assets/label/plateforme-agreee.webp" alt="" width={203} height={90} className="size-full" />
      </Card>
    </>
  );
}

/* ---------- 3.4 Où en êtes-vous ? ---------- */

function Situation() {
  return (
    <>
      <Avatar initials="KA" size={94} tone="warning" className={floating} style={at(149, 0)} />
      <Avatar initials="HM" size={96} tone="info" className={floating} style={at(437, 90)} />
      <Avatar initials="CD" size={61} tone="highlight" className={floating} style={at(120, 178)} />
      <Avatar initials="EB" size={52} tone="info" className={floating} style={at(10, 394)} />
      <Avatar initials="LC" size={45} tone="highlight" className={floating} style={at(195, 452)} />

      {/* N°1 : display-xl agrandi (aucun style de texte n'atteint cette taille), le mot reste du texte. */}
      <p className="text-display-xl leading-none whitespace-nowrap" style={at(171, 214, { transform: "scale(3.3)", transformOrigin: "0 0" })}>
        N°1
      </p>

      <Avatar initials="MD" size={134} tone="highlight" className={floating} style={at(409, 345)} />
      <Picto name="thumbs-up" color="fluo" size={124} style={at(101, 327)} />

      <BrandTitle className="text-heading-lg" style={at(0, 524, { width: COLLAGE_WIDTH })} />
      <Ratings size="md" style={at(0, 619, { width: COLLAGE_WIDTH })} />
    </>
  );
}

/* ---------- Vérification ---------- */

const PROFILES: {
  first: string;
  last: string;
  status?: string;
  tone: AvatarTone;
  x: number;
  y: number;
  scale: number;
  fade?: "near" | "far";
}[] = [
  { first: "Julie", last: "Bernard", status: "SAS", tone: "warning", x: 324, y: -30, scale: 0.42, fade: "far" },
  { first: "Hervé", last: "Morgano", status: "EURL", tone: "info", x: -31, y: 37, scale: 0.61, fade: "near" },
  { first: "Edouard", last: "Bonville", tone: "success", x: 440, y: 96, scale: 0.62, fade: "near" },
  { first: "Laura", last: "Canerra", status: "Auto-entrepreneur", tone: "neutral", x: 190, y: 158, scale: 0.43, fade: "far" },
  { first: "Antoine", last: "Pichon", status: "SAS", tone: "warning", x: -61, y: 193, scale: 0.42, fade: "far" },
  { first: "Élodie", last: "Trichard", tone: "success", x: 386, y: 435, scale: 0.56, fade: "near" },
  { first: "Clémence", last: "Duval", status: "SAS", tone: "highlight", x: -23, y: 494, scale: 0.58, fade: "near" },
  { first: "Marc", last: "Paradino", status: "EURL", tone: "info", x: 321, y: 568, scale: 0.42, fade: "far" },
  { first: "Louise", last: "Garnier", status: "SAS", tone: "highlight", x: 136, y: 655, scale: 0.42, fade: "far" },
  { first: "Mathilde", last: "Durant", status: "Auto-entrepreneur", tone: "highlight", x: 61, y: 275, scale: 1 },
];

/** Carte de profil : photo (initiales), prénom, nom, statut. Dessinée à 469 × 123, réduite pour la profondeur. */
function ProfileCard({ profile }: { profile: (typeof PROFILES)[number] }) {
  return (
    <Card
      className={cn(
        floating,
        "flex-row items-center gap-6 rounded-3xl p-6",
        profile.fade === "near" && "opacity-70",
        profile.fade === "far" && "opacity-40",
      )}
      style={at(profile.x, profile.y, { width: 469, transform: `scale(${profile.scale})`, transformOrigin: "0 0" })}
    >
      <Avatar initials={profile.first[0] + profile.last[0]} size={74} tone={profile.tone} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-heading-lg">{profile.first}</span>
        <span className="text-heading-md text-muted-foreground">{profile.last}</span>
      </span>
      {profile.status && <StatusBadge size="md">{profile.status}</StatusBadge>}
    </Card>
  );
}

function Verification() {
  return PROFILES.map((profile) => <ProfileCard key={profile.first} profile={profile} />);
}

/* ---------- Profil (témoignage) ---------- */

function Profil() {
  // Dessin du Figma : 520 × 544, centré dans l'emplacement.
  return (
    <div style={at(36, 64, { width: 520, height: 544 })}>
      {/* Photo du Figma absente des assets : photo de témoignage du design system. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- photo décorative, taille fixe */}
      <img
        src="/photos/testimonial-ordinateur.jpg"
        alt=""
        width={398}
        height={451}
        className="rounded-3xl object-cover"
        style={at(66, 46, { width: 398, height: 451 })}
      />

      <Card className={cn(floating, "gap-5 rounded-3xl p-8")} style={at(0, 0, { width: 318 })}>
        <p className="text-heading-md">
          {/* Guillemets anglais du Figma (décision du 22/10), pas les « » de Testimonial. */}
          <span className="text-highlight-text">“</span> J’utilise Abby depuis quelque temps et je trouve la plateforme
          simple, intuitive et efficace. <span className="text-highlight-text">”</span>
        </p>
        <span className="flex gap-1">
          {Array.from({ length: 5 }, (_, index) => (
            <Star key={index} aria-hidden className="size-3.5 fill-current text-highlight" />
          ))}
        </span>
      </Card>

      <Card className={cn(floating, "flex-row items-center gap-5 rounded-3xl p-5")} style={at(167, 451, { width: 353 })}>
        <Avatar initials="MD" size={56} tone="highlight" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-heading-md">Mathilde</span>
          <span className="text-label-lg text-muted-foreground">Durant</span>
        </span>
        <StatusBadge size="sm">Auto-entrepreneur</StatusBadge>
      </Card>
    </div>
  );
}

const ART: Record<CollageName, () => ReactNode> = {
  demarrez: Demarrez,
  situation: Situation,
  verification: Verification,
  profil: Profil,
};
