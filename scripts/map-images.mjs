import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
const folder = resolve("assets/pokemon");
if (!existsSync(folder)) {
  console.error("Pasta assets/pokemon não encontrada. Execute o comando na raiz do projeto.");
  process.exit(1);
}
const files = readdirSync(folder, { withFileTypes: true }).filter(entry => entry.isFile()).map(entry => entry.name);
const legacy = {25:"pikachu",68:"machamp",76:"golem",94:"gengar"};
const byId = new Map();
for (const file of files.sort()) {
  const match = /^(\d+)\.png$/i.exec(file);
  if (!match) continue;
  const id = Number(match[1]);
  if (id < 1 || id > 151) continue;
  if (byId.has(id)) {
    console.warn(`ID ${id}: arquivos duplicados (${byId.get(id)} e ${file}); usando ${byId.get(id)}.`);
    continue;
  }
  byId.set(id,file);
}
const entries = [];
const missing = [];
const usingLegacy = [];
for (let id=1; id<=151; id++) {
  const file = byId.get(id);
  if (file) entries.push(`  ${id}: require(${JSON.stringify("../assets/pokemon/"+file)}),`);
  else if (legacy[id] && existsSync(resolve("assets/images",legacy[id]+".png"))) {
    entries.push(`  ${id}: require("../assets/images/${legacy[id]}.png"),`);
    usingLegacy.push(id);
  } else missing.push(id);
}
writeFileSync("data/pokemonImages.ts", 'import type { ImageSourcePropType } from "react-native";\nexport const pokemonImages: Partial<Record<number, ImageSourcePropType>> = {\n'+entries.join("\n")+"\n};\n");
console.log(`${entries.length}/151 imagens mapeadas; faltam ${missing.length}.`);
if (usingLegacy.length) console.log("Sprites antigos usados para os IDs: "+usingLegacy.join(", "));
if (missing.length) console.log("IDs sem imagem: "+missing.join(", "));
