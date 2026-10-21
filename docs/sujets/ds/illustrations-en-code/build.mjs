// Génère src/components/ui/picto-art.ts et mascotte-art.ts depuis public/illustrations/, et vérifie que
// chaque coloris a les mêmes tracés (même nombre, mêmes rôles) que la source.
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const here = new URL(".", import.meta.url).pathname;
const HEX = { cyan: "#1EB9FF", rose: "#FF98F7", creme: "#EFF0E4", fluo: "#D1FF00" };
const conv = (file, color, details = "") =>
  JSON.parse(execFileSync("node", [here + "convert.mjs", file, HEX[color], details], { encoding: "utf8" }));
const FAMILLES = {
  picto: { source: "cyan", colors: ["cyan", "rose", "creme", "fluo"], details: {
    calendar: "9,10", folder: "4,5,6", "thumbs-up": "4,5", phone: "3,4", arrow: "4,5", pin: "3,4",
    message: "3,4,5,6", bell: "3,5,6,7", mail: "4,5", chart: "2,4,5,6", signal: "7,8" } },
  mascotte: { source: "rose", colors: ["creme", "rose"], details: {
    souriant: "2,3", content: "2,3", fier: "7,9,10,11", "clin-doeil": "4,8,9", curieux: "6,7,8",
    surpris: "2,4,5,6", inquiet: "4,6,7,9,10", agace: "5,7,9,10,11,12,13,14", ko: "4,5", endormi: "1,2" } },
};
const HEAD = {
  picto: `// Tracés des 11 pictos (Figma, page Illustrations, dessins Buzzman), générés par
// docs/sujets/ds/illustrations-en-code/build.mjs depuis les SVG du coloris cyan : chaque tracé garde son d et reçoit
// un rôle à la place de sa couleur (voir illustration-art.ts). Ne pas retoucher à la main.`,
  mascotte: `// Tracés des 10 expressions de la Mascotte (Figma, page Illustrations, dessins Buzzman), générés par
// docs/sujets/ds/illustrations-en-code/build.mjs depuis les SVG du coloris rose : chaque tracé garde son d et reçoit
// un rôle à la place de sa couleur (voir illustration-art.ts). Ne pas retoucher à la main.`,
};
const [root] = process.argv.slice(2);
for (const [fam, cfg] of Object.entries(FAMILLES)) {
  const entries = [];
  for (const [name, details] of Object.entries(cfg.details)) {
    const src = conv(`${root}/public/illustrations/${fam}/${name}-${cfg.source}.svg`, cfg.source, details);
    for (const color of cfg.colors) {
      const v = conv(`${root}/public/illustrations/${fam}/${name}-${color}.svg`, color, details);
      const norm = (r) => (color === "fluo" && r === "fluo" ? "fill" : r);
      const a = src.paths.map((p) => norm(p.role)).join(), b = v.paths.map((p) => norm(p.role)).join();
      if (v.viewBox !== src.viewBox || a !== b) throw new Error(`${fam}/${name}-${color} diffère de la source`);
    }
    entries.push(`  ${JSON.stringify(name)}: ${JSON.stringify(src)},`);
  }
  const NAME = fam === "picto" ? "PICTO_ART" : "MASCOTTE_ART";
  writeFileSync(`${root}/src/components/ui/${fam}-art.ts`,
    `${HEAD[fam]}\n\nimport type { IllustrationArt } from "@/components/ui/illustration-art";\n\nexport const ${NAME} = {\n${entries.join("\n")}\n} satisfies Record<string, IllustrationArt>;\n`);
  console.log(fam, entries.length);
}
