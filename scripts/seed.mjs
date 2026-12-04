import { readFileSync } from "node:fs";
import { initializeApp, applicationDefault } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
const read = name => JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"));
const pokemon = read("../data/kanto.json");
const featured = read("./featuredTeams.json");
if (pokemon.length !== 151 || pokemon.some((p,i) => p.id !== i+1 || !p.name)) throw new Error("Catálogo inválido.");
if (!Array.isArray(featured) || new Set(featured.map(t => t.id)).size !== featured.length ||
    featured.some(t => !/^[a-zA-Z0-9_-]+$/.test(t.id) || !["popular","antiMeta"].includes(t.category) ||
      !Array.isArray(t.pokemonIds) || t.pokemonIds.length < 1 || t.pokemonIds.length > 6 ||
      new Set(t.pokemonIds).size !== t.pokemonIds.length || t.pokemonIds.some(id => !Number.isInteger(id) || id < 1 || id > 151)))
  throw new Error("Times predefinidos inválidos.");
const projectId = "poketeam-46c90";
const app = initializeApp({credential:applicationDefault(),projectId});
const db = getFirestore(app);
const records = [...pokemon.map(p => [db.collection("pokemon").doc(String(p.id)),p]),
  ...featured.map(({id,...data}) => [db.collection("featuredTeams").doc(id),data])];
for (let offset=0; offset<records.length; offset+=400) {
  const batch=db.batch();
  for (const [ref,data] of records.slice(offset,offset+400)) batch.set(ref,data);
  await batch.commit();
}
console.log(`Importados ${pokemon.length} Pokémon e ${featured.length} times. Nenhum time pessoal foi alterado.`);
