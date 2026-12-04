import test from "node:test";
import assert from "node:assert/strict";
import {emptyDraft,toDraft,insertDraftPokemon,nextDraftSlot} from "../data/teams.ts";
test("preenche posições sequencialmente",()=>{
  const a=insertDraftPokemon(emptyDraft(),25,6,null);
  assert.deepEqual(insertDraftPokemon(a,94,6,null),[25,94,null,null,null,null]);
});
test("prioriza posição liberada por dois toques",()=>{
  assert.deepEqual(insertDraftPokemon([25,null,94,null,null,null],6,6,3),[25,null,94,6,null,null]);
});
test("edição só preenche posições que existiam",()=>{
  const a=toDraft([25,94]);
  assert.equal(nextDraftSlot(a,2,null),-1);
  assert.throws(()=>insertDraftPokemon(a,6,2,null));
  a[1]=null;
  assert.deepEqual(insertDraftPokemon(a,6,2,1),[25,6,null,null,null,null]);
});
test("rejeita repetição e time cheio",()=>{
  assert.throws(()=>insertDraftPokemon(toDraft([25]),25,6,null));
  assert.throws(()=>insertDraftPokemon([1,2,3,4,5,6],7,6,null));
});
