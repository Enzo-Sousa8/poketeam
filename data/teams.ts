import type { PokemonId } from "./pokemon";

export type Slot = PokemonId | null;

export interface Team {
  id: string;
  members: PokemonId[];
}

export function emptyDraft(): Slot[] {
  return Array<Slot>(6).fill(null);
}

export function toDraft(members: readonly PokemonId[]): Slot[] {
  return [...members, ...emptyDraft()].slice(0, 6);
}

export function validMembers(value: unknown): value is PokemonId[] {
  return (
    Array.isArray(value) &&
    value.length >= 1 &&
    value.length <= 6 &&
    value.every(id => typeof id === "number" && Number.isInteger(id) && id >= 1 && id <= 151) &&
    new Set(value).size === value.length
  );
}

export function compactDraft(slots: readonly Slot[]): PokemonId[] {
  const members = slots.filter((id): id is PokemonId => id !== null);
  if (!validMembers(members)) {
    throw new Error("Escolha de 1 a 6 Pokémon diferentes da primeira geração.");
  }
  return members;
}

export function replaceMember(
  slots: readonly Slot[],
  index: number,
  id: PokemonId,
  editing: boolean
): Slot[] {
  if (
    !Number.isInteger(index) || index < 0 || index >= slots.length ||
    !Number.isInteger(id) || id < 1 || id > 151
  ) {
    throw new Error("Posição ou Pokémon inválido.");
  }
  if (editing && slots[index] === null) {
    throw new Error("Na edição, apenas substitua um integrante existente.");
  }
  if (slots.some((member, i) => i !== index && member === id)) {
    throw new Error("Esse Pokémon já está no time.");
  }
  return slots.map((member, i) => (i === index ? id : member));
}

export function swapTeamMembers(slots: readonly Slot[], from: number, to: number): Slot[] {
  const next = [...slots];
  if ([from, to].every(i => Number.isInteger(i) && i >= 0 && i < next.length)) {
    [next[from], next[to]] = [next[to], next[from]];
  }
  return next;
}

export function nextDraftSlot(
  slots: readonly Slot[],
  limit: number,
  preferred: number | null
): number {
  if (
    preferred !== null &&
    preferred >= 0 &&
    preferred < limit &&
    slots[preferred] === null
  ) {
    return preferred;
  }
  return slots.findIndex((id, index) => index < limit && id === null);
}

export function insertDraftPokemon(
  slots: readonly Slot[],
  id: PokemonId,
  limit: number,
  preferred: number | null
): Slot[] {
  const index = nextDraftSlot(slots, limit, preferred);
  if (index < 0) {
    throw new Error("O time está completo. Toque duas vezes em um Pokémon para substituí-lo.");
  }
  return replaceMember(slots, index, id, false);
}
