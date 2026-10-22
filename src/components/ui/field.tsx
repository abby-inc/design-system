import {
  Children,
  cloneElement,
  isValidElement,
  useId,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from "react";
import { FieldMessage, FieldNoticeProvider } from "@/components/ui/field-notice";
import { HelpButton, Label } from "@/components/ui/label";
import { RadioGroup } from "@/components/ui/radio";
import { Slider } from "@/components/ui/slider";
import { cn, frTypo } from "@/lib/utils";

type FieldProps = Omit<ComponentProps<"div">, "children"> & {
  /** Libellé du champ, au-dessus du contrôle (ou à gauche en horizontal). Court, sans deux-points. */
  label: ReactNode;
  /** Le contrôle : Input, Select, Textarea, Input Phone, Input OTP… En mode group : les options, un RadioGroup ou un Slider. */
  children: ReactNode;
  /** Aide sous le contrôle, avant la saisie. Remplacée par error quand il y en a une. */
  hint?: ReactNode;
  /** Message d'erreur : met le libellé, le contrôle et le message en rouge ensemble. Dit comment corriger. */
  error?: ReactNode;
  /** Erreur sans message (rare : le message est porté ailleurs, sous un groupe de champs). L'aide est alors masquée. */
  invalid?: boolean;
  /** Astérisque sur le libellé, et required passé au contrôle. */
  required?: boolean;
  /** Tout le champ grisé, contrôle désactivé. */
  disabled?: boolean;
  /** Texte d'aide ouvert par l'icône (?) à droite du libellé. */
  help?: string;
  /**
   * vertical : libellé au-dessus (défaut). horizontal : libellé à gauche, sur 120 px, à partir de 640 px d'écran ;
   * en dessous, le champ repasse en vertical (pas la place pour deux colonnes).
   */
  orientation?: "vertical" | "horizontal";
  /**
   * Plusieurs contrôles sous un même libellé (cases, radios, curseur) : le champ devient un groupe nommé par son
   * libellé (role="group"). Sans group, le libellé est relié au contrôle unique par son id.
   */
  group?: boolean;
  /** id du contrôle (généré sinon) : celui que vise le libellé. */
  controlId?: string;
};

/** Props qu'un champ transmet à son contrôle : seules celles que le contrôle accepte sont posées. */
type ControlProps = {
  id?: string;
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
  "aria-describedby"?: string;
  "aria-labelledby"?: string;
  "aria-invalid"?: boolean;
};

/** Champs HTML natifs : ils acceptent id, disabled et required, mais pas invalid. */
const NATIVE_CONTROLS = ["input", "select", "textarea"];

/**
 * Un champ de formulaire complet : libellé, contrôle, aide ou erreur. Relie tout seul le libellé (for / id) et le
 * message (aria-describedby) au contrôle, et lui passe l'erreur, l'obligation et la désactivation.
 */
export function Field({
  label,
  children,
  hint,
  error,
  invalid: invalidProp = false,
  required = false,
  disabled = false,
  help,
  orientation = "vertical",
  group = false,
  controlId,
  className,
  ...props
}: FieldProps) {
  // Typographie française (frTypo) sur les textes passés en props.
  label = frTypo(label);
  const autoId = useId();
  const elements = Children.toArray(children).filter(isValidElement<ControlProps>);
  // L'id que vise le libellé : controlId, sinon celui déjà posé sur le contrôle, sinon un id généré.
  const id = controlId ?? (!group && elements.length === 1 ? elements[0].props.id : undefined) ?? `${autoId}-control`;
  const labelId = `${autoId}-label`;
  const messageId = `${autoId}-message`;
  const invalid = invalidProp || Boolean(error);
  // Pas d'aide grise sous un champ rouge : en erreur, seul le message d'erreur s'affiche.
  const message = error ?? (invalid ? undefined : hint);
  const describedBy = message ? messageId : undefined;

  // Un RadioGroup ou un Slider se nomme lui-même : le champ ne pose pas de groupe en plus (le nom serait lu deux fois).
  const selfNamed = (type: unknown) => type === RadioGroup || type === Slider;
  const groupRole = group && !elements.some((child) => selfNamed(child.type));
  const hasSlider = elements.some((child) => child.type === Slider);

  // Le contrôle reçoit l'état du champ ; ce qui est écrit sur lui garde la main.
  function wire(child: ReactElement<ControlProps>) {
    const own = child.props;
    const extra: ControlProps = {};
    const describedByAll = [own["aria-describedby"], describedBy].filter(Boolean).join(" ") || undefined;
    if (typeof child.type === "string") {
      // Élément HTML : attributs valides seulement ; disabled et required pour un champ natif.
      if (invalid) extra["aria-invalid"] = own["aria-invalid"] ?? true;
      if (NATIVE_CONTROLS.includes(child.type)) {
        if (disabled) extra.disabled = own.disabled ?? true;
        if (required && !group) extra.required = own.required ?? true;
      }
    } else {
      // Le Slider n'a pas d'état erreur : le message rouge suffit.
      if (invalid && child.type !== Slider) extra.invalid = own.invalid ?? true;
      if (disabled) extra.disabled = own.disabled ?? true;
      if (required && (!group || child.type === RadioGroup)) extra.required = own.required ?? true;
    }
    if (!group) {
      extra.id = id;
      extra["aria-describedby"] = describedByAll;
    } else if (selfNamed(child.type)) {
      extra["aria-labelledby"] = own["aria-labelledby"] ?? labelId;
      extra["aria-describedby"] = describedByAll;
    }
    return cloneElement(child, extra);
  }

  if (!group && elements.length !== 1 && process.env.NODE_ENV !== "production") {
    console.warn("Field : un seul contrôle attendu sans group (reçu %d). Ajouter group pour plusieurs options.", elements.length);
  }

  const horizontal = orientation === "horizontal";
  const dim = disabled && "opacity-disabled";

  const labelNode = group ? (
    // Nom du groupe : même style que Label ; le groupe le lit par aria-labelledby.
    <span className="inline-flex max-w-full items-center gap-1">
      <span id={labelId} className={cn("min-w-0 break-words text-label-md", invalid ? "text-destructive" : "text-foreground")}>
        {label}
        {required && <span aria-hidden> *</span>}
        {/* L'astérisque n'est pas lu : l'obligation est dite en toutes lettres (un RadioGroup l'annonce déjà). */}
        {required && groupRole && <span className="sr-only"> (obligatoire)</span>}
      </span>
      {help && <HelpButton help={help} />}
    </span>
  ) : (
    <Label id={labelId} htmlFor={id} invalid={invalid} required={required} help={help}>
      {label}
    </Label>
  );

  // Hauteur de la première ligne du contrôle, pour centrer le libellé dessus en horizontal :
  // 42 px (champ), 24 px (option), 16 px (curseur).
  const firstLine = hasSlider ? "@sm:min-h-4" : group ? "@sm:min-h-6" : "@sm:min-h-10.5";

  return (
    <div
      role={groupRole ? "group" : undefined}
      aria-labelledby={groupRole ? labelId : undefined}
      aria-describedby={groupRole ? describedBy : undefined}
      // Horizontal : la bascule suit la largeur du Field (container query, décision du 19/10), pas celle de
      // l'écran : libellé à gauche dès 384 px de place, empilé en dessous (carte étroite, Sheet, colonne).
      className={cn("min-w-0", horizontal && "@container", className)}
      {...props}
    >
      <div className={cn("flex min-w-0 flex-col gap-2", horizontal && "@sm:flex-row @sm:items-start @sm:gap-1")}>
        <div
          className={cn("flex min-w-0 break-words", horizontal && ["@sm:w-30 @sm:shrink-0 @sm:items-center", firstLine], dim)}
        >
          {labelNode}
        </div>
        <div className={cn("contents", horizontal && "@sm:flex @sm:min-w-0 @sm:flex-1 @sm:flex-col @sm:gap-2")}>
          {/* Un contrôle peut remplacer l'aide le temps d'un message (Input Phone : « Numéro trop long »). */}
          <FieldNoticeProvider>
            {group ? <div className="flex flex-col gap-2">{elements.map(wire)}</div> : elements[0] && wire(elements[0])}
            <FieldMessage id={messageId} message={message} error={Boolean(error)} invalid={invalid} className={cn(dim)} />
          </FieldNoticeProvider>
        </div>
      </div>
    </div>
  );
}
