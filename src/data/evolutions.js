export const EVOLUTION_LINES = [
  {
    family: 'bulbasaur',
    label: 'Bulbasaur Line',
    type: 'grass',
    accent: 'from-emerald-500/20 to-teal-500/20 border-emerald-400/40',
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
    stages: [
      { id: 1, name: 'Bulbasaur', stage: 'Stage 1' },
      { id: 2, name: 'Ivysaur', stage: 'Stage 2' },
      { id: 3, name: 'Venusaur', stage: 'Stage 3' },
    ],
  },
  {
    family: 'charmander',
    label: 'Charmander Line',
    type: 'fire',
    accent: 'from-orange-500/20 to-rose-500/20 border-orange-400/40',
    badge: 'bg-orange-500/20 text-orange-300 border-orange-400/30',
    stages: [
      { id: 4, name: 'Charmander', stage: 'Stage 1' },
      { id: 5, name: 'Charmeleon', stage: 'Stage 2' },
      { id: 6, name: 'Charizard', stage: 'Stage 3' },
    ],
  },
  {
    family: 'squirtle',
    label: 'Squirtle Line',
    type: 'water',
    accent: 'from-sky-500/20 to-blue-500/20 border-sky-400/40',
    badge: 'bg-sky-500/20 text-sky-300 border-sky-400/30',
    stages: [
      { id: 7, name: 'Squirtle', stage: 'Stage 1' },
      { id: 8, name: 'Wartortle', stage: 'Stage 2' },
      { id: 9, name: 'Blastoise', stage: 'Stage 3' },
    ],
  },
  {
    family: 'pichu',
    label: 'Pikachu Line',
    type: 'electric',
    accent: 'from-amber-400/20 to-yellow-500/20 border-amber-400/40',
    badge: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
    stages: [
      { id: 172, name: 'Pichu', stage: 'Stage 1' },
      { id: 25, name: 'Pikachu', stage: 'Stage 2' },
      { id: 26, name: 'Raichu', stage: 'Stage 3' },
    ],
  },
  {
    family: 'gastly',
    label: 'Gastly Line',
    type: 'ghost',
    accent: 'from-purple-500/20 to-fuchsia-500/20 border-purple-400/40',
    badge: 'bg-purple-500/20 text-purple-300 border-purple-400/30',
    stages: [
      { id: 92, name: 'Gastly', stage: 'Stage 1' },
      { id: 93, name: 'Haunter', stage: 'Stage 2' },
      { id: 94, name: 'Gengar', stage: 'Stage 3' },
    ],
  },
  {
    family: 'dratini',
    label: 'Dratini Line',
    type: 'dragon',
    accent: 'from-indigo-500/20 to-cyan-500/20 border-indigo-400/40',
    badge: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/30',
    stages: [
      { id: 147, name: 'Dratini', stage: 'Stage 1' },
      { id: 148, name: 'Dragonair', stage: 'Stage 2' },
      { id: 149, name: 'Dragonite', stage: 'Stage 3' },
    ],
  },
  {
    family: 'machop',
    label: 'Machop Line',
    type: 'fighting',
    accent: 'from-red-500/20 to-amber-600/20 border-red-400/40',
    badge: 'bg-red-500/20 text-red-300 border-red-400/30',
    stages: [
      { id: 66, name: 'Machop', stage: 'Stage 1' },
      { id: 67, name: 'Machoke', stage: 'Stage 2' },
      { id: 68, name: 'Machamp', stage: 'Stage 3' },
    ],
  },
  {
    family: 'abra',
    label: 'Abra Line',
    type: 'psychic',
    accent: 'from-pink-500/20 to-violet-500/20 border-pink-400/40',
    badge: 'bg-pink-500/20 text-pink-300 border-pink-400/30',
    stages: [
      { id: 63, name: 'Abra', stage: 'Stage 1' },
      { id: 64, name: 'Kadabra', stage: 'Stage 2' },
      { id: 65, name: 'Alakazam', stage: 'Stage 3' },
    ],
  },
];

export const getArtworkUrl = (id) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

export function buildDeck(lineCount = 4) {
  const shuffledLines = [...EVOLUTION_LINES].sort(() => Math.random() - 0.5).slice(0, lineCount);
  const cards = shuffledLines.flatMap((line) =>
    line.stages.map((mon) => ({
      id: mon.id,
      name: mon.name,
      stage: mon.stage,
      family: line.family,
      familyLabel: line.label,
      accent: line.accent,
      badge: line.badge,
      image: getArtworkUrl(mon.id),
    }))
  );
  return cards.sort(() => Math.random() - 0.5);
}
