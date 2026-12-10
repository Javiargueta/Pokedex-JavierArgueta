import { useState } from 'react'
import {
  TYPE_META,
  formatDexNumber,
  formatPokemonName,
} from '../data/pokemonMeta'
import { PokeballMark } from './PokeballMark'
import { TypeBadge } from './TypeBadge'

export function PokemonCard({
  pokemon,
  isCaught,
  onToggleCatch,
  onSelect,
  animatedMode = false,
}) {
  const [hovered, setHovered] = useState(false)
  const primaryType = pokemon.types[0] || 'normal'
  const meta = TYPE_META[primaryType] || TYPE_META.normal

  const useAnimated = (animatedMode || hovered) && pokemon.animatedSprite
  const displayImage = useAnimated ? pokemon.animatedSprite : pokemon.artwork

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group relative flex flex-col justify-between rounded-2xl border border-[var(--royal-border)] bg-[var(--royal-sheet)] p-4 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-[var(--royal-accent-bright)]"
    >
      {/* Top Row: Dex # & Catch button */}
      <div className="flex items-center justify-between">
        <span className="tabular-id text-[13px] font-medium text-[var(--royal-muted)]">
          {formatDexNumber(pokemon.id)}
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onToggleCatch(pokemon.id)
          }}
          aria-label={
            isCaught
              ? `Liberar a ${formatPokemonName(pokemon.name)} de Mi Colección`
              : `Capturar a ${formatPokemonName(pokemon.name)} en Mi Colección`
          }
          title={isCaught ? 'En Mi Colección' : 'Añadir a Mi Colección'}
          className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
            isCaught
              ? 'bg-[var(--royal-accent-soft)] text-[var(--royal-accent)]'
              : 'text-[var(--royal-subtle)] hover:bg-[var(--royal-surface-hover)] hover:text-[var(--royal-accent)]'
          }`}
        >
          <PokeballMark caught={isCaught} size={18} />
        </button>
      </div>

      {/* Artwork Stage */}
      <button
        type="button"
        onClick={() => onSelect(pokemon)}
        className="my-2 flex w-full flex-col items-center focus:outline-none"
      >
        <div
          className="relative flex h-32 w-full items-center justify-center rounded-xl transition-colors duration-200"
          style={{
            backgroundColor: meta.tint,
          }}
        >
          <img
            src={displayImage}
            alt={formatPokemonName(pokemon.name)}
            onError={(e) => {
              if (e.currentTarget.src !== pokemon.artwork) {
                e.currentTarget.src = pokemon.artwork
              }
            }}
            className={`transition-transform duration-300 group-hover:scale-105 ${
              useAnimated
                ? 'h-24 w-24 object-contain'
                : 'h-28 w-28 object-contain'
            }`}
          />
        </div>

        {/* Name & Types */}
        <div className="mt-3 w-full text-left">
          <h3 className="truncate text-[15.5px] font-semibold tracking-tight text-[var(--royal-ink)] group-hover:text-[var(--royal-accent)]">
            {formatPokemonName(pokemon.name)}
          </h3>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {pokemon.types.map((t) => (
              <TypeBadge key={t} type={t} />
            ))}
          </div>
        </div>
      </button>

      {/* Minimalist Hairline Stat Strip */}
      <div className="mt-3 grid grid-cols-3 divide-x divide-[var(--royal-border)] border-t border-[var(--royal-border)] pt-2.5 text-center">
        <div>
          <div className="text-[11.5px] font-medium text-[var(--royal-subtle)]">
            PS
          </div>
          <div className="tabular-nums text-[13.5px] font-semibold text-[var(--royal-ink)]">
            {pokemon.stats.hp ?? 0}
          </div>
        </div>
        <div>
          <div className="text-[11.5px] font-medium text-[var(--royal-subtle)]">
            ATQ
          </div>
          <div className="tabular-nums text-[13.5px] font-semibold text-[var(--royal-ink)]">
            {pokemon.stats.attack ?? 0}
          </div>
        </div>
        <div>
          <div className="text-[11.5px] font-medium text-[var(--royal-subtle)]">
            VEL
          </div>
          <div className="tabular-nums text-[13.5px] font-semibold text-[var(--royal-ink)]">
            {pokemon.stats.speed ?? 0}
          </div>
        </div>
      </div>
    </article>
  )
}
