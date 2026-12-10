export const TOTAL_SPECIES = 1025

export const TYPE_META = {
  all: {
    id: 'all',
    label: 'Todos',
    dot: '#2246c7',
    bg: '#e9effd',
    text: '#1b38a3',
    tint: 'rgba(65, 105, 225, 0.08)',
  },
  fire: {
    id: 'fire',
    label: 'Fuego',
    dot: '#e25822',
    bg: '#fef0ea',
    text: '#b63b10',
    tint: 'rgba(226, 88, 34, 0.08)',
  },
  water: {
    id: 'water',
    label: 'Agua',
    dot: '#2255c8',
    bg: '#eaf2ff',
    text: '#1b43a8',
    tint: 'rgba(34, 85, 200, 0.06)',
  },
  grass: {
    id: 'grass',
    label: 'Planta',
    dot: '#16a34a',
    bg: '#eafaf0',
    text: '#15803d',
    tint: 'rgba(22, 163, 74, 0.08)',
  },
  electric: {
    id: 'electric',
    label: 'Eléctrico',
    dot: '#eab308',
    bg: '#fef9e6',
    text: '#a16207',
    tint: 'rgba(234, 179, 8, 0.09)',
  },
  psychic: {
    id: 'psychic',
    label: 'Psíquico',
    dot: '#db2777',
    bg: '#fdf0f6',
    text: '#be185d',
    tint: 'rgba(219, 39, 119, 0.08)',
  },
  dragon: {
    id: 'dragon',
    label: 'Dragón',
    dot: '#1d3996',
    bg: '#ebf0ff',
    text: '#172e7a',
    tint: 'rgba(29, 57, 150, 0.07)',
  },
  ghost: {
    id: 'ghost',
    label: 'Fantasma',
    dot: '#6a265f',
    bg: '#f7eef5',
    text: '#571d4e',
    tint: 'rgba(106, 38, 95, 0.06)',
  },
  fairy: {
    id: 'fairy',
    label: 'Hada',
    dot: '#ec4899',
    bg: '#fdf2f8',
    text: '#be185d',
    tint: 'rgba(236, 72, 153, 0.08)',
  },
  fighting: {
    id: 'fighting',
    label: 'Lucha',
    dot: '#c2410c',
    bg: '#fff2ec',
    text: '#9a3412',
    tint: 'rgba(194, 65, 12, 0.08)',
  },
  steel: {
    id: 'steel',
    label: 'Acero',
    dot: '#475569',
    bg: '#f1f5f9',
    text: '#334155',
    tint: 'rgba(71, 85, 105, 0.09)',
  },
  ice: {
    id: 'ice',
    label: 'Hielo',
    dot: '#0891b2',
    bg: '#ecfeff',
    text: '#0e7490',
    tint: 'rgba(8, 145, 178, 0.08)',
  },
  dark: {
    id: 'dark',
    label: 'Siniestro',
    dot: '#334155',
    bg: '#eef2f6',
    text: '#1e293b',
    tint: 'rgba(51, 65, 85, 0.09)',
  },
  poison: {
    id: 'poison',
    label: 'Veneno',
    dot: '#842a6b',
    bg: '#f9eff6',
    text: '#6e2058',
    tint: 'rgba(132, 42, 107, 0.06)',
  },
  ground: {
    id: 'ground',
    label: 'Tierra',
    dot: '#b45309',
    bg: '#fef6e8',
    text: '#92400e',
    tint: 'rgba(180, 83, 9, 0.08)',
  },
  rock: {
    id: 'rock',
    label: 'Roca',
    dot: '#78716c',
    bg: '#f5f5f4',
    text: '#57534e',
    tint: 'rgba(120, 113, 108, 0.09)',
  },
  bug: {
    id: 'bug',
    label: 'Bicho',
    dot: '#65a30d',
    bg: '#f3fae8',
    text: '#4d7c0f',
    tint: 'rgba(101, 163, 13, 0.08)',
  },
  flying: {
    id: 'flying',
    label: 'Volador',
    dot: '#2874b8',
    bg: '#ecf5fc',
    text: '#1d5991',
    tint: 'rgba(40, 116, 184, 0.06)',
  },
  normal: {
    id: 'normal',
    label: 'Normal',
    dot: '#64748b',
    bg: '#f3f5f8',
    text: '#475569',
    tint: 'rgba(100, 116, 139, 0.08)',
  },
}

export const TYPE_LIST = Object.values(TYPE_META)

export const GENERATIONS = [
  { id: 'all', label: 'Todas las regiones', short: 'Nacional', min: 1, max: 1025 },
  { id: 'gen1', label: 'Kanto · Gen I', short: 'Kanto', min: 1, max: 151 },
  { id: 'gen2', label: 'Johto · Gen II', short: 'Johto', min: 152, max: 251 },
  { id: 'gen3', label: 'Hoenn · Gen III', short: 'Hoenn', min: 252, max: 386 },
  { id: 'gen4', label: 'Sinnoh · Gen IV', short: 'Sinnoh', min: 387, max: 493 },
  { id: 'gen5', label: 'Unova · Gen V', short: 'Unova', min: 494, max: 649 },
  { id: 'gen6', label: 'Kalos · Gen VI', short: 'Kalos', min: 650, max: 721 },
  { id: 'gen7', label: 'Alola · Gen VII', short: 'Alola', min: 722, max: 809 },
  { id: 'gen8', label: 'Galar · Gen VIII', short: 'Galar', min: 810, max: 905 },
  { id: 'gen9', label: 'Paldea · Gen IX', short: 'Paldea', min: 906, max: 1025 },
]

export const STAT_LABELS = {
  hp: { short: 'PS', full: 'Puntos de Salud' },
  attack: { short: 'ATQ', full: 'Ataque' },
  defense: { short: 'DEF', full: 'Defensa' },
  'special-attack': { short: 'AT.E', full: 'Ataque Especial' },
  'special-defense': { short: 'DF.E', full: 'Defensa Especial' },
  speed: { short: 'VEL', full: 'Velocidad' },
}

export const ROYAL_COMPANIONS = [
  {
    id: 448,
    name: 'Lucario',
    role: 'Guardián del Aura',
    type: 'fighting',
    sprite:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/448.gif',
    artwork:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/448.png',
  },
  {
    id: 658,
    name: 'Greninja',
    role: 'Explorador Sigiloso',
    type: 'water',
    sprite:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/658.gif',
    artwork:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/658.png',
  },
  {
    id: 393,
    name: 'Piplup',
    role: 'Asistente Real',
    type: 'water',
    sprite:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/393.gif',
    artwork:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/393.png',
  },
  {
    id: 25,
    name: 'Pikachu',
    role: 'Chispa Clásica',
    type: 'electric',
    sprite:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/25.gif',
    artwork:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png',
  },
]

export function formatDexNumber(id) {
  return `#${String(id).padStart(4, '0')}`
}

export function formatPokemonName(name) {
  if (!name) return ''
  return name
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export function getOfficialArtworkUrl(id, shiny = false) {
  if (shiny) {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/${id}.png`
  }
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`
}

export function getAnimatedSpriteUrl(id, shiny = false) {
  if (shiny) {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/shiny/${id}.gif`
  }
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/${id}.gif`
}
