import { ArrowDownUp, Copy, Download, Ellipsis, Pencil, Send, Trash2 } from "lucide-react";
import { ComponentDoc } from "@/components/docs/doc-page";
import { overlayGuide } from "@/components/docs/overlay-guide";
import { Preview } from "@/components/docs/preview";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";

const VILLES = ["Paris", "Lyon", "Marseille", "Toulouse", "Nice", "Nantes", "Strasbourg", "Montpellier", "Bordeaux", "Lille", "Rennes", "Reims"];

const USAGE = [
  ["Menu d'actions d'un bouton (desktop)", "DropdownMenuItem avec une icône à gauche ; l'action qui détruit en tone destructive, en dernier."],
  ["Choisir une option (tri, affichage)", "DropdownMenuRadioGroup : la ligne choisie porte la coche à droite."],
  ["Choix dans un champ de formulaire", "Select ou Combobox (même panneau, avec recherche au-delà de 10 options)."],
  [
    "Ne pas utiliser pour",
    "Mobile → Sheet avec des Item (7 options ou moins) ou Modal Stack (liste longue ou recherche). Une décision bloquante → Dialog.",
  ],
];

const A11Y = [
  ["Rôle", "role=\"menu\" et menuitem (menuitemradio pour un choix, aria-checked sur la ligne cochée) ; le déclencheur porte aria-haspopup et aria-expanded."],
  ["Clavier", "Entrée, Espace ou flèche bas ouvrent ; flèches haut et bas pour parcourir ; une lettre saute à la ligne ; Entrée choisit ; Échap ferme et rend le focus au déclencheur."],
  ["Focus", "Pas de halo sur les lignes : le fond popover-hover suit le focus de ligne en ligne. Ouvert au clavier, le déclencheur garde son halo."],
  ["Icon Button", "Un déclencheur à icône seule porte un aria-label qui dit ce que le menu contient (« Actions de la facture »)."],
];

const PROPS = [
  ["DropdownMenu", "open · onOpenChange · defaultOpen (Radix Dropdown Menu)"],
  ["DropdownMenuTrigger", "asChild sur un Button ou un Icon Button"],
  ["DropdownMenuContent", "align : start (défaut) · end pour un bouton en bout de ligne · side · sideOffset (défaut : 4). Largeur de 240 à 320 px"],
  ["DropdownMenuItem", "size : sm · md (défaut) · lg · tone : neutral (défaut) · destructive · icon · description · trailing · disabled · onSelect"],
  ["DropdownMenuRadioGroup", "value · onValueChange (contrôlé) ou defaultValue (gardé à la réouverture) · name si plusieurs groupes non contrôlés dans un même menu"],
  ["DropdownMenuRadioItem", "value · size · icon · description · disabled"],
];

export default function DropdownMenuPage() {
  return (
    <ComponentDoc
      group="Organismes"
      title="Dropdown Menu"
      intro="Une liste ancrée sous son déclencheur, sur desktop : le menu d'actions d'un bouton. Select et Combobox utilisent le même panneau."
      usage={USAGE}
      variants={{
        description: "Menu d'actions et choix d'une option. Ouvrez chaque exemple, à la souris ou au clavier.",
        children: (
          <Preview
            code={`<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <IconButton variant="secondary" aria-label="Actions de la facture" icon={<Ellipsis />} />
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem icon={<Pencil />}>Modifier</DropdownMenuItem>
    <DropdownMenuItem icon={<Copy />}>Dupliquer</DropdownMenuItem>
    <DropdownMenuItem tone="destructive" icon={<Trash2 />}>Supprimer</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`}
          >
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <IconButton variant="secondary" aria-label="Actions de la facture" icon={<Ellipsis />} />
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem icon={<Pencil />}>Modifier</DropdownMenuItem>
                <DropdownMenuItem icon={<Copy />}>Dupliquer</DropdownMenuItem>
                <DropdownMenuItem icon={<Send />} description="Par e-mail, avec le lien de paiement">
                  Envoyer au client
                </DropdownMenuItem>
                <DropdownMenuItem icon={<Download />} disabled>
                  Télécharger le PDF
                </DropdownMenuItem>
                <DropdownMenuItem tone="destructive" icon={<Trash2 />}>
                  Supprimer
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" iconLeft={<ArrowDownUp />}>
                  Trier
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuRadioGroup defaultValue="date">
                  <DropdownMenuRadioItem value="date">Date d&apos;émission</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="echeance">Date d&apos;échéance</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="montant">Montant</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="client">Client</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </Preview>
        ),
      }}
      sizes={{
        description: "Lignes de 28, 34 (défaut) et 50 px, comme Select. Une seule taille par menu.",
        children: (
          <Preview>
            {(["sm", "md", "lg"] as const).map((size) => (
              <DropdownMenu key={size}>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">Taille {size}</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem size={size} icon={<Pencil />}>
                    Modifier
                  </DropdownMenuItem>
                  <DropdownMenuItem size={size} icon={<Copy />}>
                    Dupliquer
                  </DropdownMenuItem>
                  <DropdownMenuItem size={size} tone="destructive" icon={<Trash2 />}>
                    Supprimer
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ))}
          </Preview>
        ),
      }}
      extras={[overlayGuide]}
      states={{
        description:
          "S'ouvre sous son déclencheur, aligné sur son bord gauche (align=\"end\" pour un bouton en bout de ligne), à 4 px. Se ferme au choix, au clic dehors ou avec Échap. Ligne survolée ou atteinte aux flèches : fond popover-hover (rouge pâle pour destructive). Ligne choisie : la coche seule, sans fond. Ligne désactivée : 50 % d'opacité, sautée par les flèches. Au-delà de 320 px, la liste défile.",
        children: (
          <Preview
            code={`<DropdownMenuContent align="end">
  <DropdownMenuItem icon={<Copy />} trailing={<kbd>⌘D</kbd>}>Dupliquer</DropdownMenuItem>
</DropdownMenuContent>`}
          >
            <div className="flex w-full justify-end gap-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">Liste longue</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuRadioGroup defaultValue="Paris">
                    {VILLES.map((ville) => (
                      <DropdownMenuRadioItem key={ville} value={ville}>
                        {ville}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <IconButton variant="secondary" aria-label="Actions du client" icon={<Ellipsis />} />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem icon={<Pencil />} trailing={<kbd className="font-sans">⌘E</kbd>}>
                    Modifier
                  </DropdownMenuItem>
                  <DropdownMenuItem icon={<Copy />} trailing={<kbd className="font-sans">⌘D</kbd>}>
                    Dupliquer
                  </DropdownMenuItem>
                  <DropdownMenuItem tone="destructive" icon={<Trash2 />}>
                    Supprimer
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </Preview>
        ),
      }}
      content={
        <>
          Libellés courts, sans point final, qui commencent par la valeur ou le verbe (« Commerciale », « Dupliquer »).
          Une action qui détruit vient en dernier.
        </>
      }
      doDont={[
        {
          do: "Une coche sur le choix, des libellés courts, la ligne choisie visible.",
          dont: "Des icônes sur une liste de choix, ou une action qui détruit au milieu des autres.",
        },
        {
          do: "Quelques actions courtes sous un bouton « … ».",
          dont: "Un menu sur mobile : utiliser une Sheet avec des Item.",
        },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
