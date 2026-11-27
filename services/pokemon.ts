import { collection, getDocsFromServer } from "firebase/firestore";
import { db } from "./firebase";
import { isPokemonId, type PokemonId } from "@/data/pokemon";
export interface PokemonRecord { id: PokemonId; name: string }
export async function listPokemon(): Promise<PokemonRecord[]> {
  const snapshot = await getDocsFromServer(collection(db, "pokemon"));
  return snapshot.docs.map(doc => {
    const { id, name } = doc.data();
    if (!isPokemonId(id) || String(id) !== doc.id || typeof name !== "string" || !name.trim())
      throw new Error("Catálogo de Pokémon inválido no Firebase.");
    return { id, name };
  }).sort((a,b) => a.id-b.id);
}
export function filterPokemon(pokemon: PokemonRecord[], query: string) {
  const normalized = query.trim().toLocaleLowerCase();
  return pokemon.filter(p => p.name.toLocaleLowerCase().includes(normalized) || String(p.id) === normalized);
}
