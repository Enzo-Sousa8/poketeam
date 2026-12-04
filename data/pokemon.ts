import type { ImageSourcePropType } from "react-native";
import kanto from "./kanto.json";
import { pokemonImages } from "./pokemonImages";

export type PokemonId = number;

export interface Pokemon {
  id: PokemonId;
  name: string;
  image: ImageSourcePropType;
}

const fallback = require("../assets/images/tab-pokeball.png");

export const pokemonById: Record<number, Pokemon> = Object.fromEntries(
  kanto.map(({ id, name }) => [
    id,
    { id, name, image: pokemonImages[id] ?? fallback },
  ])
);

export function isPokemonId(value: unknown): value is PokemonId {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 151
  );
}
