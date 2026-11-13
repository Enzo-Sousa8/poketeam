import type { ImageSourcePropType } from "react-native";

export type PokemonId =
  | "landorus"
  | "incineroar"
  | "tornadus"
  | "machamp"
  | "buzzwole"
  | "rillaboom"
  | "pikachu"
  | "golem"
  | "gengar";

export interface Pokemon {
  id: PokemonId;
  name: string;
  image: ImageSourcePropType;
}

// Bundled assets keep this demonstration independent of remote services.
export const pokemonById: Record<PokemonId, Pokemon> = {
  landorus: {
    id: "landorus",
    name: "Landorus",
    image: require("../assets/images/landorus.png"),
  },
  incineroar: {
    id: "incineroar",
    name: "Incineroar",
    image: require("../assets/images/incineroar.png"),
  },
  tornadus: {
    id: "tornadus",
    name: "Tornadus",
    image: require("../assets/images/tornadus.png"),
  },
  machamp: {
    id: "machamp",
    name: "Machamp",
    image: require("../assets/images/machamp.png"),
  },
  buzzwole: {
    id: "buzzwole",
    name: "Buzzwole",
    image: require("../assets/images/buzzwole.png"),
  },
  rillaboom: {
    id: "rillaboom",
    name: "Rillaboom",
    image: require("../assets/images/rillaboom.png"),
  },
  pikachu: {
    id: "pikachu",
    name: "Pikachu",
    image: require("../assets/images/pikachu.png"),
  },
  golem: {
    id: "golem",
    name: "Golem",
    image: require("../assets/images/golem.png"),
  },
  gengar: {
    id: "gengar",
    name: "Gengar",
    image: require("../assets/images/gengar.png"),
  },
};

export const initialMembers: PokemonId[] = [
  "landorus",
  "incineroar",
  "tornadus",
  "machamp",
  "buzzwole",
  "rillaboom",
];

// These same three options stay visible even when the search field is edited.
export const suggestions: PokemonId[] = ["pikachu", "golem", "gengar"];
