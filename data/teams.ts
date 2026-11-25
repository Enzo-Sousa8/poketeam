import type { PokemonId } from "./pokemon";

export interface Team {
  id: string;
  name: string;
  members: PokemonId[];
}

function hasSlot(members: readonly PokemonId[], index: number): boolean {
  return Number.isInteger(index) && index >= 0 && index < members.length;
}

export function replaceMember(
  members: readonly PokemonId[], index: number, pokemon: PokemonId,
): PokemonId[] {
  return members.map((member, slot) =>
    slot === index && hasSlot(members, index) ? pokemon : member,
  );
}

export function swapTeamMembers(
  members: readonly PokemonId[], from: number, to: number,
): PokemonId[] {
  const next = [...members];
  if (hasSlot(next, from) && hasSlot(next, to)) {
    [next[from], next[to]] = [next[to], next[from]];
  }
  return next;
}
