// Usage : node convert.mjs <fichier.svg> <couleur d'aplat du fichier> [index des tracés noirs « detail », séparés par des virgules]
// Sortie : entrée JSON { viewBox, paths: [{ d, role }] }. Rôles : fill (couleur du coloris), line (trait noir),
// detail (trait noir intérieur : yeux, bouche), light (blanc), fluo (accent fluo fixe).
import { readFileSync } from "node:fs";
const [file, fillHex, details = ""] = process.argv.slice(2);
const svg = readFileSync(file, "utf8");
const viewBox = svg.match(/viewBox="([^"]+)"/)[1];
const detailSet = new Set(details.split(",").filter(Boolean).map(Number));
const paths = [...svg.matchAll(/<path\b([^>]*)\/>/g)].map(([, attrs], i) => {
  const d = attrs.match(/\bd="([^"]+)"/)[1];
  const fill = attrs.match(/\bfill="([^"]+)"/)[1].toUpperCase();
  if (/(fill-rule|clip|stroke|opacity|transform)/.test(attrs)) throw new Error(`attribut inattendu, tracé ${i} : ${attrs.slice(0, 80)}`);
  let role;
  if (fill === fillHex.toUpperCase()) role = "fill";
  else if (fill === "BLACK" || fill === "#000000") role = detailSet.has(i) ? "detail" : "line";
  else if (fill === "WHITE" || fill === "#FFFFFF") role = "light";
  else if (fill === "#D1FF00") role = "fluo";
  else throw new Error(`couleur inconnue ${fill}, tracé ${i}`);
  return { d, role };
});
if (/<(g|mask|clipPath|rect|circle|ellipse|defs|linearGradient)\b/.test(svg)) throw new Error("élément non géré");
process.stdout.write(JSON.stringify({ viewBox, paths }, null, 2));
