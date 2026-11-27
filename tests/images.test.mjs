import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
const script = fileURLToPath(new URL("../scripts/map-images.mjs", import.meta.url));
test("mapeia os 151 PNGs sem exigir zeros à esquerda", () => {
  const cwd = mkdtempSync(join(tmpdir(), "poketeam-images-"));
  try {
    mkdirSync(join(cwd,"assets","pokemon"),{recursive:true});
    mkdirSync(join(cwd,"data"));
    for (let id=1; id<=151; id++) {
      const name = id % 2 ? String(id)+".png" : String(id).padStart(3,"0")+".PNG";
      writeFileSync(join(cwd,"assets","pokemon",name),"");
    }
    const result = spawnSync(process.execPath,[script],{cwd,encoding:"utf8"});
    assert.equal(result.status,0,result.stderr);
    assert.match(result.stdout,/151\/151 imagens mapeadas; faltam 0/);
    const generated = readFileSync(join(cwd,"data","pokemonImages.ts"),"utf8");
    assert.match(generated,/1: require\("\.\.\/assets\/pokemon\/1\.png"\)/);
    assert.match(generated,/2: require\("\.\.\/assets\/pokemon\/002\.PNG"\)/);
    assert.match(generated,/151: require\("\.\.\/assets\/pokemon\/151\.png"\)/);
  } finally { rmSync(cwd,{recursive:true,force:true}); }
});
