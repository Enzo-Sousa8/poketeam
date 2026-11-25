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
  popular: [
    {
      id: "popular-1", name: "Equilíbrio clássico",
      members: ["landorus", "incineroar", "tornadus", "rillaboom", "pikachu", "gengar"],
    },
    {
      id: "popular-2", name: "Força da floresta",
      members: ["rillaboom", "buzzwole", "machamp", "incineroar", "golem", "tornadus"],
    },
    {
      id: "popular-3", name: "Circuito elétrico",
      members: ["pikachu", "landorus", "gengar", "machamp", "tornadus", "rillaboom"],
    },
  ],
  antiMeta: [
    {
      id: "anti-meta-1", name: "Ruptura rochosa",
      members: ["golem", "machamp", "buzzwole", "landorus", "incineroar", "pikachu"],
    },
    {
      id: "anti-meta-2", name: "Pressão fantasma",
      members: ["gengar", "tornadus", "incineroar", "buzzwole", "golem", "rillaboom"],
    },
  ],
};
