import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocsFromServer,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";
import { validMembers, type Team } from "@/data/teams";
import type { PokemonId } from "@/data/pokemon";

export interface Catalogue {
  popular: Team[];
  antiMeta: Team[];
}

const teamCollection = (uid: string) =>
  collection(db, "users", uid, "teams");

function parseTeam(id: string, members: unknown): Team {
  if (!validMembers(members)) throw new Error("Time inválido no Firebase.");
  return { id, members };
}

export async function listTeams(uid: string): Promise<Team[]> {
  const snapshot = await getDocsFromServer(
    query(teamCollection(uid), orderBy("createdAt", "desc"))
  );
  return snapshot.docs.map(d => parseTeam(d.id, d.data().pokemonIds));
}

export async function createTeam(uid: string, members: PokemonId[]): Promise<Team> {
  if (!validMembers(members)) throw new Error("Time inválido.");
  const result = await addDoc(teamCollection(uid), {
    pokemonIds: members,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return { id: result.id, members };
}

export async function updateTeam(uid: string, id: string, members: PokemonId[]): Promise<Team> {
  if (!validMembers(members)) throw new Error("Time inválido.");
  const ref = doc(teamCollection(uid), id);

  await runTransaction(db, async transaction => {
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists()) throw new Error("Time não encontrado.");

    const previous = parseTeam(id, snapshot.data().pokemonIds);
    if (previous.members.length !== members.length) {
      throw new Error("Na edição, mantenha a quantidade de Pokémon.");
    }

    transaction.update(ref, { pokemonIds: members, updatedAt: serverTimestamp() });
  });

  return { id, members };
}

export async function deleteTeam(uid: string, id: string) {
  await deleteDoc(doc(teamCollection(uid), id));
}

export async function listFeaturedTeams(): Promise<Catalogue> {
  const snapshot = await getDocsFromServer(collection(db, "featuredTeams"));
  const result: Catalogue = { popular: [], antiMeta: [] };

  for (const d of snapshot.docs) {
    const data = d.data();
    if (data.category !== "popular" && data.category !== "antiMeta") {
      throw new Error("Categoria de time inválida.");
    }
    result[data.category as keyof Catalogue].push(parseTeam(d.id, data.pokemonIds));
  }

  return result;
}
