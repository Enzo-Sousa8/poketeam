import test from "node:test";
import assert from "node:assert/strict";
import { emptyDraft, toDraft, compactDraft, validMembers, replaceMember, swapTeamMembers } from "../data/teams.ts";
import { readFileSync } from "node:fs";
test("151 Pokémon com IDs únicos", () => {
  const list=JSON.parse(readFileSync(new URL("../data/kanto.json",import.meta.url)));
  assert.equal(list.length,151); assert.deepEqual(list.map(p=>p.id),Array.from({length:151},(_,i)=>i+1));
});
test("seis posições vazias e time entre um e seis", () => {
  assert.deepEqual(emptyDraft(),[null,null,null,null,null,null]); assert.throws(()=>compactDraft(emptyDraft()));
  assert.deepEqual(compactDraft([null,25,null,94,null,null]),[25,94]);
  assert.equal(validMembers([1,2,3,4,5,6]),true); assert.equal(validMembers([1,2,3,4,5,6,7]),false);
});
test("IDs válidos e sem duplicatas", () => {
  for(const v of [[0],[152],[1.2],["25"],[25,25]]) assert.equal(validMembers(v),false);
  assert.throws(()=>replaceMember(toDraft([25,94]),1,25,false));
});
test("edição somente substitui posições existentes", () => {
  const draft=toDraft([25,94]);
  assert.deepEqual(compactDraft(replaceMember(draft,1,6,true)),[25,6]);
  assert.throws(()=>replaceMember(draft,2,6,true));
});
test("gesto de troca na criação", () => assert.deepEqual(swapTeamMembers(toDraft([25,94]),0,1),[94,25,null,null,null,null]));
