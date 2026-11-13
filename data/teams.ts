import { initialMembers, type PokemonId } from "./pokemon";

export interface Team {
  id: string;
  members: PokemonId[];
}

export function createTeamSnapshot(
  id: string,
  members: readonly PokemonId[],
): Team {
  return { id, members: [...members] };
}

export function createInitialTeams(): Team[] {
  return [
    createTeamSnapshot("demo-team-1", initialMembers),
    createTeamSnapshot("demo-team-2", initialMembers),
  ];
}

export const initialTeams: Team[] = createInitialTeams();

export const popularTeams: Team[] = Array.from({ length: 3 }, (_, index) =>
  createTeamSnapshot(
    `popular-${index + 1}`,
    Array<PokemonId>(6).fill("pikachu"),
  ),
);

export const antiMetaTeams: Team[] = Array.from({ length: 2 }, (_, index) =>
  createTeamSnapshot(
    `anti-meta-${index + 1}`,
    Array<PokemonId>(6).fill("golem"),
  ),
);

export const catalogue = { popular: popularTeams, antiMeta: antiMetaTeams };

function hasSlot(members: readonly PokemonId[], index: number): boolean {
  return Number.isInteger(index) && index >= 0 && index < members.length;
}

export function replaceMember(
  members: readonly PokemonId[],
  index: number,
  pokemon: PokemonId,
): PokemonId[] {
  return members.map((member, slot) =>
    slot === index && hasSlot(members, index) ? pokemon : member,
  );
}

export function swapTeamMembers(
  members: readonly PokemonId[],
  from: number,
  to: number,
): PokemonId[] {
  const next = [...members];
  if (hasSlot(next, from) && hasSlot(next, to)) {
    [next[from], next[to]] = [next[to], next[from]];
  }
  return next;
}

export function addTeam(
  teams: readonly Team[],
  members: readonly PokemonId[],
  id: string,
): Team[] {
  return [createTeamSnapshot(id, members), ...teams];
}

export function removeTeamById(teams: readonly Team[], id: string): Team[] {
  return teams.filter((team) => team.id !== id);
}
