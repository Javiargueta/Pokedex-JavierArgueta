import {
  TOTAL_SPECIES,
  getAnimatedSpriteUrl,
  getOfficialArtworkUrl,
} from '../data/pokemonMeta'

const API_BASE = 'https://pokeapi.co/api/v2'

const indexCache = { list: null }
const typeCache = new Map()
const pokemonCache = new Map()
const speciesCache = new Map()
const evolutionCache = new Map()
const typeDetailCache = new Map()

function extractIdFromUrl(url) {
  const match = url.match(/\/(\d+)\/?$/)
  return match ? Number(match[1]) : null
}

function normalizePokemon(raw) {
  const stats = {}
  for (const s of raw.stats) {
    stats[s.stat.name] = s.base_stat
  }
  const totalStats = Object.values(stats).reduce((sum, v) => sum + v, 0)

  return {
    id: raw.id,
    name: raw.name,
    height: raw.height / 10, // meters
    weight: raw.weight / 10, // kg
    baseExperience: raw.base_experience || 0,
    types: raw.types.map((t) => t.type.name),
    stats,
    totalStats,
    abilities: raw.abilities.map((a) => ({
      name: a.ability.name,
      isHidden: a.is_hidden,
    })),
    artwork:
      raw.sprites?.other?.['official-artwork']?.front_default ||
      getOfficialArtworkUrl(raw.id),
    artworkShiny:
      raw.sprites?.other?.['official-artwork']?.front_shiny ||
      getOfficialArtworkUrl(raw.id, true),
    animatedSprite:
      raw.sprites?.other?.showdown?.front_default ||
      getAnimatedSpriteUrl(raw.id),
    animatedSpriteShiny:
      raw.sprites?.other?.showdown?.front_shiny ||
      getAnimatedSpriteUrl(raw.id, true),
    cry: raw.cries?.latest || raw.cries?.legacy || null,
  }
}

export async function fetchAllSpeciesIndex() {
  if (indexCache.list) return indexCache.list

  try {
    const cached = sessionStorage.getItem('pokedex_index_v1')
    if (cached) {
      const parsed = JSON.parse(cached)
      if (Array.isArray(parsed) && parsed.length > 0) {
        indexCache.list = parsed
        return parsed
      }
    }
  } catch {
    // Ignore sessionStorage errors
  }

  const res = await fetch(`${API_BASE}/pokemon?limit=${TOTAL_SPECIES}&offset=0`)
  if (!res.ok) throw new Error('No se pudo cargar el catálogo Pokémon.')
  const data = await res.json()

  const list = data.results
    .map((item) => ({
      id: extractIdFromUrl(item.url),
      name: item.name,
    }))
    .filter((item) => item.id && item.id <= TOTAL_SPECIES)

  indexCache.list = list
  try {
    sessionStorage.setItem('pokedex_index_v1', JSON.stringify(list))
  } catch {
    // Ignore quota errors
  }
  return list
}

export async function fetchIdsByType(typeId) {
  if (typeId === 'all') return null
  if (typeCache.has(typeId)) return typeCache.get(typeId)

  const res = await fetch(`${API_BASE}/type/${typeId}`)
  if (!res.ok) throw new Error(`No se pudo cargar el tipo ${typeId}.`)
  const data = await res.json()

  const idSet = new Set()
  for (const entry of data.pokemon) {
    const id = extractIdFromUrl(entry.pokemon.url)
    if (id && id <= TOTAL_SPECIES) {
      idSet.add(id)
    }
  }

  typeCache.set(typeId, idSet)
  return idSet
}

export async function fetchPokemonById(idOrName) {
  const key = String(idOrName).toLowerCase()
  if (pokemonCache.has(key)) return pokemonCache.get(key)

  const res = await fetch(`${API_BASE}/pokemon/${key}`)
  if (!res.ok) throw new Error(`Pokémon "${idOrName}" no encontrado.`)
  const raw = await res.json()
  const normalized = normalizePokemon(raw)

  pokemonCache.set(String(normalized.id), normalized)
  pokemonCache.set(normalized.name.toLowerCase(), normalized)
  return normalized
}

export async function fetchPokemonBatch(ids) {
  const results = await Promise.all(
    ids.map(async (id) => {
      try {
        return await fetchPokemonById(id)
      } catch {
        return null
      }
    }),
  )
  return results.filter(Boolean)
}

function pickSpanishOrEnglish(entries, field = 'flavor_text') {
  const es = entries.filter((e) => e.language.name === 'es')
  const en = entries.filter((e) => e.language.name === 'en')
  const chosen = es[es.length - 1] || en[en.length - 1]
  if (!chosen) return ''
  return (chosen[field] || '').replace(/[\n\f\r]+/g, ' ').trim()
}

function flattenEvolutionChain(chainNode) {
  const stages = []
  function walk(node, depth = 0) {
    const id = extractIdFromUrl(node.species.url)
    if (!stages[depth]) stages[depth] = []
    const detail = node.evolution_details?.[0]
    let trigger = null
    if (detail?.min_level) {
      trigger = `Nv. ${detail.min_level}`
    } else if (detail?.item?.name) {
      trigger = detail.item.name.replace(/-/g, ' ')
    } else if (detail?.trigger?.name === 'trade') {
      trigger = 'Intercambio'
    } else if (detail?.min_happiness) {
      trigger = 'Amistad'
    }

    stages[depth].push({
      id,
      name: node.species.name,
      trigger,
      artwork: getOfficialArtworkUrl(id),
    })

    for (const next of node.evolves_to || []) {
      walk(next, depth + 1)
    }
  }
  walk(chainNode, 0)
  return stages
}

export async function fetchPokemonSpeciesDetails(id) {
  if (speciesCache.has(id)) return speciesCache.get(id)

  const res = await fetch(`${API_BASE}/pokemon-species/${id}`)
  if (!res.ok) throw new Error('No se pudo obtener la ficha de especie.')
  const raw = await res.json()

  const genusEs =
    raw.genera?.find((g) => g.language.name === 'es')?.genus ||
    raw.genera?.find((g) => g.language.name === 'en')?.genus ||
    ''

  const description = pickSpanishOrEnglish(
    raw.flavor_text_entries || [],
    'flavor_text',
  )

  let evolutionStages = []
  if (raw.evolution_chain?.url) {
    const chainUrl = raw.evolution_chain.url
    if (evolutionCache.has(chainUrl)) {
      evolutionStages = evolutionCache.get(chainUrl)
    } else {
      try {
        const evoRes = await fetch(chainUrl)
        if (evoRes.ok) {
          const evoRaw = await evoRes.json()
          evolutionStages = flattenEvolutionChain(evoRaw.chain)
          evolutionCache.set(chainUrl, evolutionStages)
        }
      } catch {
        evolutionStages = []
      }
    }
  }

  const result = {
    genus: genusEs,
    description:
      description ||
      'Especie registrada en la base de datos nacional de la Pokédex.',
    habitat: raw.habitat?.name || null,
    generation: raw.generation?.name?.replace('generation-', '').toUpperCase() || '',
    captureRate: raw.capture_rate,
    isLegendary: raw.is_legendary,
    isMythical: raw.is_mythical,
    evolutionStages,
  }

  speciesCache.set(id, result)
  return result
}

export async function fetchTypeEffectiveness(typeNames) {
  const multipliers = {}

  await Promise.all(
    typeNames.map(async (typeName) => {
      let data = typeDetailCache.get(typeName)
      if (!data) {
        const res = await fetch(`${API_BASE}/type/${typeName}`)
        if (!res.ok) return
        data = await res.json()
        typeDetailCache.set(typeName, data)
      }
      const rel = data.damage_relations
      for (const t of rel.double_damage_from) {
        multipliers[t.name] = (multipliers[t.name] ?? 1) * 2
      }
      for (const t of rel.half_damage_from) {
        multipliers[t.name] = (multipliers[t.name] ?? 1) * 0.5
      }
      for (const t of rel.no_damage_from) {
        multipliers[t.name] = 0
      }
    }),
  )

  const weaknesses = Object.entries(multipliers)
    .filter(([, mult]) => mult >= 2)
    .sort((a, b) => b[1] - a[1])
    .map(([name, mult]) => ({ name, mult }))

  const resistances = Object.entries(multipliers)
    .filter(([, mult]) => mult > 0 && mult < 1)
    .sort((a, b) => a[1] - b[1])
    .map(([name, mult]) => ({ name, mult }))

  const immunities = Object.entries(multipliers)
    .filter(([, mult]) => mult === 0)
    .map(([name]) => ({ name, mult: 0 }))

  return { weaknesses, resistances, immunities }
}
