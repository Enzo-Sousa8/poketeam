import { collection, getDocsFromServer } from "firebase/firestore";
import { db } from "./firebase";
import type { PokemonId } from "@/data/pokemon";

export interface PokemonRecord {
  id: PokemonId;
  name: string;
}

export async function listPokemon(): 
Promise<PokemonRecord[]> {
  const resposta = 
  await getDocsFromServer(collection(db, "pokemon"));
  return resposta.docs.map(doc => 
    ({ id: Number(doc.id), name: doc.data().name as string }));
}

export function filterPokemon
(pokemon: PokemonRecord[], query: string) {
  const normalized = query.trim().toLocaleLowerCase();
  return pokemon.filter(
    p =>
      p.name.toLocaleLowerCase().includes(normalized) ||
      String(p.id) === normalized
  );
}



