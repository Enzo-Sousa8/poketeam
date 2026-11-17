// Catálogo editorial de exemplo, mantido compatível com as artes locais do app.
// "popular" e "antiMeta" são seções do protótipo, não métricas competitivas.
export const pokemon = [
  { id: "landorus", name: "Landorus" },
  { id: "incineroar", name: "Incineroar" },
  { id: "tornadus", name: "Tornadus" },
  { id: "machamp", name: "Machamp" },
  { id: "buzzwole", name: "Buzzwole" },
  { id: "rillaboom", name: "Rillaboom" },
  { id: "pikachu", name: "Pikachu" },
  { id: "golem", name: "Golem" },
  { id: "gengar", name: "Gengar" },
];

export const pokemonIds = new Set(pokemon.map(({ id }) => id));

export const catalogue = {
  popular: Array.from({ length: 3 }, (_, index) => ({
    id: `popular-${index + 1}`,
    members: Array(6).fill("pikachu"),
  })),
  antiMeta: Array.from({ length: 2 }, (_, index) => ({
    id: `anti-meta-${index + 1}`,
    members: Array(6).fill("golem"),
  })),
};
