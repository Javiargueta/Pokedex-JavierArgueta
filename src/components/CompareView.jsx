import { useEffect, useState } from 'react'
import { Search, ArrowLeftRight, Sparkles } from 'lucide-react'
import {
  STAT_LABELS,
  formatDexNumber,
  formatPokemonName,
} from '../data/pokemonMeta'
import { fetchPokemonById } from '../services/pokeapi'
import { TypeBadge } from './TypeBadge'

export function CompareView({
  speciesIndex,
  initialLeftId = 448,
  initialRightId = 658,
  onSelectPokemon,
}) {
  const [leftId, setLeftId] = useState(initialLeftId)
  const [rightId, setRightId] = useState(initialRightId)
  const [leftData, setLeftData] = useState(null)
  const [rightData, setRightData] = useState(null)
  const [leftQuery, setLeftQuery] = useState('')
  const [rightQuery, setRightQuery] = useState('')

  useEffect(() => {
    setLeftId(initialLeftId)
  }, [initialLeftId])

  useEffect(() => {
    setRightId(initialRightId)
  }, [initialRightId])

  useEffect(() => {
    let active = true
    fetchPokemonById(leftId).then((data) => active && setLeftData(data))
    return () => {
      active = false
    }
  }, [leftId])

  useEffect(() => {
    let active = true
    fetchPokemonById(rightId).then((data) => active && setRightData(data))
    return () => {
      active = false
    }
  }, [rightId])

  const filterSuggestions = (query) => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return speciesIndex
      .filter(
        (item) =>
          item.name.includes(q) || String(item.id) === q.replace('#', ''),
      )
      .slice(0, 6)
  }

  const leftSuggestions = filterSuggestions(leftQuery)
  const rightSuggestions = filterSuggestions(rightQuery)

  const renderSlot = (data, query, setQuery, suggestions, onPick, side) => (
    <div className="flex flex-col rounded-2xl border border-[var(--royal-border)] bg-[var(--royal-surface)] p-5">
      {/* Search Picker */}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--royal-subtle)]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Cambiar Pokémon ${side}... (ej. charizard, 94)`}
          className="h-9 w-full rounded-xl border border-[var(--royal-border)] bg-[var(--royal-sheet)] pr-3 pl-9 text-[13px] text-[var(--royal-ink)] placeholder:text-[var(--royal-subtle)] focus:border-[var(--royal-accent)] focus:outline-none"
        />
        {suggestions.length > 0 && (
          <div className="absolute z-20 mt-1 w-full rounded-xl border border-[var(--royal-border)] bg-[var(--royal-sheet)] py-1 shadow-md">
            {suggestions.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  onPick(s.id)
                  setQuery('')
                }}
                className="flex w-full items-center justify-between px-3 py-1.5 text-left text-[13px] hover:bg-[var(--royal-surface-hover)]"
              >
                <span className="font-medium text-[var(--royal-ink)]">
                  {formatPokemonName(s.name)}
                </span>
                <span className="tabular-id text-[11.5px] text-[var(--royal-muted)]">
                  {formatDexNumber(s.id)}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Pokémon Preview */}
      {data ? (
        <div className="mt-5 flex flex-col items-center text-center">
          <span className="tabular-id text-[12px] font-medium text-[var(--royal-accent)]">
            {formatDexNumber(data.id)}
          </span>
          <button
            type="button"
            onClick={() => onSelectPokemon(data)}
            className="mt-2 flex h-32 w-32 items-center justify-center rounded-2xl bg-[var(--royal-sheet)] ring-1 ring-[var(--royal-border)] transition-transform hover:scale-105"
          >
            <img
              src={data.animatedSprite || data.artwork}
              alt={formatPokemonName(data.name)}
              onError={(e) => {
                e.currentTarget.src = data.artwork
              }}
              className="h-24 w-24 object-contain"
            />
          </button>
          <h3 className="mt-3 text-[18px] font-bold text-[var(--royal-ink)]">
            {formatPokemonName(data.name)}
          </h3>
          <div className="mt-1.5 flex gap-1.5">
            {data.types.map((t) => (
              <TypeBadge key={t} type={t} size="md" />
            ))}
          </div>
          <div className="mt-4 grid w-full grid-cols-3 divide-x divide-[var(--royal-border)] rounded-xl border border-[var(--royal-border)] bg-[var(--royal-sheet)] py-2.5 text-[12px]">
            <div>
              <div className="text-[var(--royal-muted)]">Altura</div>
              <div className="tabular-nums font-semibold text-[var(--royal-ink)]">
                {data.height.toFixed(1)} m
              </div>
            </div>
            <div>
              <div className="text-[var(--royal-muted)]">Peso</div>
              <div className="tabular-nums font-semibold text-[var(--royal-ink)]">
                {data.weight.toFixed(1)} kg
              </div>
            </div>
            <div>
              <div className="text-[var(--royal-muted)]">Total Base</div>
              <div className="tabular-nums font-semibold text-[var(--royal-accent)]">
                {data.totalStats}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-6 h-56 rounded-xl bg-[var(--royal-sheet)]" />
      )}
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--royal-border)] pb-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-[var(--royal-ink)]">
            Comparador de Especies
          </h1>
          <p className="mt-0.5 text-[13.5px] text-[var(--royal-muted)]">
            Analiza estadísticas base, atributos físicos y ventaja numérica frente a frente.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setLeftId(rightId)
            setRightId(leftId)
          }}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--royal-border)] bg-[var(--royal-surface)] px-3.5 text-[13px] font-medium text-[var(--royal-ink)] transition-colors hover:border-[var(--royal-accent)] hover:text-[var(--royal-accent)]"
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
          Intercambiar
        </button>
      </div>

      {/* Two Fighter Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {renderSlot(
          leftData,
          leftQuery,
          setLeftQuery,
          leftSuggestions,
          setLeftId,
          '1',
        )}
        {renderSlot(
          rightData,
          rightQuery,
          setRightQuery,
          rightSuggestions,
          setRightId,
          '2',
        )}
      </div>

      {/* Side-by-side Stat Matrix */}
      {leftData && rightData && (
        <div className="rounded-2xl border border-[var(--royal-border)] bg-[var(--royal-sheet)] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-[var(--royal-ink)]">
              Comparativa de Estadísticas Base
            </h2>
            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--royal-accent)]">
              <Sparkles className="h-3.5 w-3.5" />
              {leftData.totalStats === rightData.totalStats
                ? 'Empate en Total Base'
                : leftData.totalStats > rightData.totalStats
                  ? `${formatPokemonName(leftData.name)} lidera por +${leftData.totalStats - rightData.totalStats}`
                  : `${formatPokemonName(rightData.name)} lidera por +${rightData.totalStats - leftData.totalStats}`}
            </span>
          </div>

          <div className="space-y-3">
            {Object.entries(STAT_LABELS).map(([key, label]) => {
              const lVal = leftData.stats[key] ?? 0
              const rVal = rightData.stats[key] ?? 0
              const lPct = Math.min(100, Math.round((lVal / 200) * 100))
              const rPct = Math.min(100, Math.round((rVal / 200) * 100))
              return (
                <div
                  key={key}
                  className="grid grid-cols-[1fr_92px_1fr] items-center gap-3"
                >
                  <div className="flex items-center justify-end gap-2.5">
                    <span
                      className={`tabular-nums text-[13px] ${
                        lVal > rVal
                          ? 'font-bold text-[var(--royal-accent)]'
                          : 'font-medium text-[var(--royal-muted)]'
                      }`}
                    >
                      {lVal}
                    </span>
                    <div className="flex h-2 w-full max-w-[220px] justify-end overflow-hidden rounded-full bg-[var(--royal-surface)]">
                      <div
                        className="h-full rounded-full transition-[width] duration-500"
                        style={{
                          width: `${lPct}%`,
                          backgroundColor:
                            lVal >= rVal
                              ? 'var(--royal-accent)'
                              : 'var(--royal-border-strong)',
                        }}
                      />
                    </div>
                  </div>

                  <div className="text-center text-[11.5px] font-semibold text-[var(--royal-ink)]">
                    {label.short}
                  </div>

                  <div className="flex items-center gap-2.5">
                    <div className="flex h-2 w-full max-w-[220px] overflow-hidden rounded-full bg-[var(--royal-surface)]">
                      <div
                        className="h-full rounded-full transition-[width] duration-500"
                        style={{
                          width: `${rPct}%`,
                          backgroundColor:
                            rVal >= lVal
                              ? 'var(--royal-accent)'
                              : 'var(--royal-border-strong)',
                        }}
                      />
                    </div>
                    <span
                      className={`tabular-nums text-[13px] ${
                        rVal > lVal
                          ? 'font-bold text-[var(--royal-accent)]'
                          : 'font-medium text-[var(--royal-muted)]'
                      }`}
                    >
                      {rVal}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
