import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
const folder = resolve("assets/pokemon");
const files = existsSync(folder) ? new Set(readdirSync(folder)) : new Set();
const legacy = {25:"pikachu",68:"machamp",76:"golem",94:"gengar"};
const entries = [];
const missing = [];
for (let id=1; id<=151; id++) {
  const file = String(id).padStart(3,"0")+".png";
  if (files.has(file)) entries.push(`  ${id}: require("../assets/pokemon/${file}"),`);
  else if (legacy[id]) entries.push(`  ${id}: require("../assets/images/${legacy[id]}.png"),`);
  else missing.push(id);
}
writeFileSync("data/pokemonImages.ts", 'import type { ImageSourcePropType } from "react-native";\nexport const pokemonImages: Partial<Record<number, ImageSourcePropType>> = {\n'+entries.join("\n")+"\n};\n");
console.log(`${entries.length}/151 imagens mapeadas; faltam ${missing.length}.`);
