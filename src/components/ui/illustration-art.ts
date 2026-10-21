// Format des dessins de Picto et Mascotte (picto-art.ts, mascotte-art.ts) : le cadre du Figma et des tracés remplis,
// chacun avec un rôle à la place de sa couleur. fill : l'aplat du coloris (cyan, rose, crème, fluo), halo extérieur
// compris ; line : le trait noir (contour, pattes, ondes) ; detail : le trait noir du visage (yeux, bouche) ;
// light : les blancs ; fluo : l'accent fluo fixe (arrow, message).

export type IllustrationRole = "fill" | "line" | "detail" | "light" | "fluo";
export type IllustrationArt = { viewBox: string; paths: { d: string; role: IllustrationRole }[] };
